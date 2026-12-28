const express = require('express');
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const nodemailer = require('nodemailer');
const svgCaptcha = require('svg-captcha');
const { randomUUID } = require('crypto');
const { TEMPLATES, ICONS } = require('./templates');

// No CSRF token needed: there is no login and no cookie, and every card needs a solved captcha.
// nosemgrep: express-check-csurf-middleware-usage
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const PORT = process.env.PORT || 3000;
const CAPTCHA_TTL_MS = (parseInt(process.env.CAPTCHA_TTL_MINUTES, 10) || 10) * 60 * 1000;

// ---- Captcha: in-memory store, id -> { text, expiresAt } ----
const captchaStore = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [id, entry] of captchaStore) {
    if (entry.expiresAt < now) captchaStore.delete(id);
  }
}, 60 * 1000).unref();

app.get('/api/captcha', (req, res) => {
  const captcha = svgCaptcha.create({
    size: 5,
    noise: 3,
    color: true,
    background: '#F6F4EF',
    ignoreChars: '0oO1ilI'
  });
  const id = randomUUID();
  captchaStore.set(id, { text: captcha.text.toLowerCase(), expiresAt: Date.now() + CAPTCHA_TTL_MS });
  res.json({ id, svg: captcha.data });
});

function verifyCaptcha(id, answer) {
  if (!id || !answer) return false;
  const entry = captchaStore.get(id);
  if (!entry) return false;
  captchaStore.delete(id); // one-time use
  if (entry.expiresAt < Date.now()) return false;
  return entry.text === String(answer).trim().toLowerCase();
}

// ---- Templates ----
app.get('/api/templates', (req, res) => {
  res.json({
    templates: TEMPLATES,
    icons: ICONS
  });
});

// ---- Mail transport (points at the mailserver container) ----
const SMTP_HOST = process.env.SMTP_HOST || 'mailserver';
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT, 10) || 25,
  secure: false,
  // Our own container has a self-signed certificate and is only reachable in the Docker network.
  // Every other mail server has to show a valid certificate.
  tls: { rejectUnauthorized: SMTP_HOST !== 'mailserver' }
});

const MAIL_FROM = process.env.MAIL_FROM || 'kudo-karten@example.com';

// Only letters, digits and hyphens stay: no slashes or dots, so a name can't leave DATA_DIR
function slug(name) {
  return name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-äöüß]/gi, '');
}

// One plain address; no lists, comments or display names that a mail program could read differently
function isValidEmail(v) {
  return typeof v === 'string' && v.length <= 254 && /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/.test(v);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function buildCardHtml(tpl, from, msg, tags) {
  const icon = tpl.icon ? ICONS[tpl.icon] : '';
  const badge = tpl.badge ? `
    <tr><td style="background:${tpl.color};padding:18px 24px;border-radius:14px 14px 0 0;">
      <span style="font-family:Arial,sans-serif;font-weight:bold;font-size:20px;color:#fff;letter-spacing:0.5px;">
        ${escapeHtml(tpl.badge)}
      </span>
    </td></tr>` : '';
  return `
  <table cellpadding="0" cellspacing="0" style="width:100%;max-width:480px;border:1px solid #D8D3C6;border-radius:14px;overflow:hidden;font-family:Arial,sans-serif;">
    ${badge}
    <tr><td style="background:#ffffff;padding:24px;border-radius:0 0 14px 14px;">      <table cellpadding="0" cellspacing="0" style="width:100%;">
        <tr>
          <td style="vertical-align:top;padding-right:16px;">
            <div style="font-size:12px;color:#9D988A;margin-bottom:8px;">Von ${escapeHtml(from)}</div>
            <div style="font-size:15px;line-height:1.5;color:#1B2333;">${escapeHtml(msg)}</div>
            ${tags && tags.length ? `<div style="margin-top:10px;font-size:11px;color:#3D4F66;">${tags.map(escapeHtml).join(' · ')}</div>` : ''}
          </td>
          <td style="width:80px;vertical-align:top;">${icon}</td>
        </tr>
      </table>
    </td></tr>
  </table>`;
}

// ---- Send a kudo card ----
app.post('/api/send', async (req, res) => {
  const { from, to, toEmail, msg, tags, templateId, captchaId, captchaAnswer } = req.body || {};

  if (!verifyCaptcha(captchaId, captchaAnswer)) {
    return res.status(400).json({ error: 'captcha_invalid', message: 'Captcha wurde nicht korrekt gelöst. Bitte erneut versuchen.' });
  }
  if (!from || !to || !msg) {
    return res.status(400).json({ error: 'missing_fields', message: 'Name, Empfänger und Nachricht sind erforderlich.' });
  }
  if (!isValidEmail(toEmail)) {
    return res.status(400).json({ error: 'invalid_email', message: 'Bitte eine gültige E-Mail-Adresse angeben.' });
  }

  const tpl = TEMPLATES.find(t => t.id === templateId) || TEMPLATES.find(t => t.blank);
  const safeTags = Array.isArray(tags) ? tags.filter(t => typeof t === 'string').slice(0, 8) : [];

  const card = {
    from: String(from).slice(0, 120),
    to: String(to).slice(0, 120),
    msg: String(msg).slice(0, 2000),
    tags: safeTags,
    templateId: tpl.id,
    ts: new Date().toISOString()
  };

  // 1) Persist for in-app "My cards" („Meine Karten“)
  try {
    // nosemgrep: express-path-join-resolve-traversal, path-join-resolve-traversal -- slug() removes / and .
    const file = path.join(DATA_DIR, `${slug(card.to)}.json`);
    let existing = [];
    try {
      existing = JSON.parse(await fsp.readFile(file, 'utf8'));
    } catch (e) { existing = []; }
    existing.push(card);
    await fsp.writeFile(file, JSON.stringify(existing, null, 2), 'utf8');
  } catch (e) {
    console.error('Saving failed:', e);
    return res.status(500).json({ error: 'storage_failed', message: 'Karte konnte nicht gespeichert werden.' });
  }

  // 2) Send the email via the mailserver container
  try {
    const html = buildCardHtml(tpl, card.from, card.msg, card.tags);
    const subject = 'Kudo-Karte von ' + card.from + (tpl.badge ? ' – ' + tpl.badge : '');
    await transporter.sendMail({
      from: MAIL_FROM,
      to: toEmail,
      subject,
      text: `${card.from} hat dir eine Kudo-Karte geschickt:\n\n"${card.msg}"\n\nÖffne die Kudo-Karten-Seite und gib deinen Namen ("${card.to}") ein, um die vollständige Karte zu sehen.`,
      html: `<div>${html}<p style="font-family:Arial,sans-serif;font-size:12px;color:#666;margin-top:16px;">
        Öffne die Kudo-Karten-Seite und gib deinen Namen ("${escapeHtml(card.to)}") ein, um alle deine Karten zu sehen.
      </p></div>`
    });
  } catch (e) {
    console.error('Sending the mail failed:', e);
    // The card is already saved; sending the mail reports errors separately.
    return res.status(502).json({ error: 'mail_failed', message: 'Karte wurde gespeichert, aber die E-Mail konnte nicht versendet werden.' });
  }

  res.json({ ok: true });
});

// ---- Retrieve cards for a recipient ----
app.get('/api/cards', async (req, res) => {
  const name = (req.query.name || '').toString().trim();
  if (!name) return res.status(400).json({ error: 'missing_name' });
  // nosemgrep: express-path-join-resolve-traversal, path-join-resolve-traversal -- slug() removes / and .
  const file = path.join(DATA_DIR, `${slug(name)}.json`);
  try {
    const raw = await fsp.readFile(file, 'utf8');
    const cards = JSON.parse(raw).sort((a, b) => new Date(b.ts) - new Date(a.ts));
    res.json({ cards });
  } catch (e) {
    res.json({ cards: [] });
  }
});

app.listen(PORT, () => {
  console.log(`Kudo cards running on port ${PORT}`);
});
