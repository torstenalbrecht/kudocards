let TEMPLATES = [];
let ICONS = {};
let selectedTemplateId = null;
let currentCaptchaId = null;
const selected = new Set();

function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

async function loadTemplates(){
  const res = await fetch('/api/templates');
  const data = await res.json();
  TEMPLATES = data.templates;
  ICONS = data.icons;
  renderTemplates();
}

function currentTemplate(){
  return TEMPLATES.find(t => t.id === selectedTemplateId) || TEMPLATES.find(t => t.blank);
}

function renderTemplates(){
  const gallery = document.getElementById('templateGallery');
  gallery.innerHTML = TEMPLATES.map(t => {
    if (t.blank){
      return `<div class="kudo-card kudo-blank${t.id === selectedTemplateId ? ' selected' : ''}" data-id="${t.id}">Leere Vorlage<br>frei formulieren</div>`;
    }
    return `
      <div class="kudo-card${t.id === selectedTemplateId ? ' selected' : ''}" data-id="${t.id}">
        <div class="kudo-banner" style="background:${t.color};">${escapeHtml(t.badge)}</div>
        <div class="kudo-body">
          <div class="kudo-lines"><div class="line"></div><div class="line"></div><div class="line"></div></div>
          <div class="kudo-icon">${ICONS[t.icon] || ''}</div>
        </div>
      </div>`;
  }).join('');

  gallery.querySelectorAll('.kudo-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      selectedTemplateId = id;
      const t = TEMPLATES.find(x => x.id === id);
      document.getElementById('msg').value = t.text || '';
      selected.clear();
      document.querySelectorAll('.value-chip').forEach(c => c.classList.remove('selected'));
      (t.tags || []).forEach(tag => {
        selected.add(tag);
        const chip = Array.from(document.querySelectorAll('.value-chip')).find(c => c.dataset.v === tag);
        if (chip) chip.classList.add('selected');
      });
      renderTemplates();
      updatePreview();
    });
  });
}

function kudoCardLgHTML(t, from, msg, tags, dateStr){
  const color = t.color || '#B9B3A2';
  const banner = t.badge ? `<div class="kudo-banner" style="background:${color};">${escapeHtml(t.badge)}</div>` : '';
  const icon = t.icon && ICONS[t.icon] ? `<div class="kudo-icon">${ICONS[t.icon]}</div>` : '';
  return `
    <div class="kudo-card kudo-card-lg${t.blank ? ' kudo-blank' : ''}">
      ${banner}
      <div class="kudo-body">
        <div class="kudo-lines">
          <div class="kudo-from">Von ${escapeHtml(from)}</div>
          <p class="kudo-msg">${escapeHtml(msg) || '<span style="color:var(--slate)">Ihre Nachricht erscheint hier.</span>'}</p>
          ${tags && tags.length ? `<div class="kudo-tags">${tags.map(tg => `<span class="kudo-tag">${escapeHtml(tg)}</span>`).join('')}</div>` : ''}
          ${dateStr ? `<div class="kudo-date">${dateStr}</div>` : ''}
        </div>
        ${icon}
      </div>
    </div>`;
}

function updatePreview(){
  const wrap = document.getElementById('cardPreviewWrap');
  const preview = document.getElementById('cardPreview');
  const msg = document.getElementById('msg').value.trim();
  const from = document.getElementById('fromName').value.trim() || 'Ihr Name';
  if (!msg && !selectedTemplateId){ wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  preview.innerHTML = kudoCardLgHTML(currentTemplate(), from, msg, Array.from(selected), 'heute');
}

document.querySelectorAll('.value-chip').forEach(c => c.addEventListener('click', () => {
  const v = c.dataset.v;
  if (selected.has(v)) { selected.delete(v); c.classList.remove('selected'); }
  else { selected.add(v); c.classList.add('selected'); }
  updatePreview();
}));

document.getElementById('msg').addEventListener('input', updatePreview);
document.getElementById('fromName').addEventListener('input', updatePreview);

async function loadCaptcha(){
  const res = await fetch('/api/captcha');
  const data = await res.json();
  currentCaptchaId = data.id;
  document.getElementById('captchaImg').innerHTML = data.svg;
  document.getElementById('captchaInput').value = '';
}
document.getElementById('captchaRefresh').addEventListener('click', loadCaptcha);

const sendBtn = document.getElementById('sendBtn');
const sendStatus = document.getElementById('sendStatus');

function isValidEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

sendBtn.addEventListener('click', async () => {
  const from = document.getElementById('fromName').value.trim();
  const to = document.getElementById('toName').value.trim();
  const toEmail = document.getElementById('toEmail').value.trim();
  const msg = document.getElementById('msg').value.trim();
  const captchaAnswer = document.getElementById('captchaInput').value.trim();

  sendStatus.className = 'status';
  if (!from || !to || !msg){
    sendStatus.textContent = 'Bitte Name, Empfänger und Nachricht ausfüllen.';
    sendStatus.classList.add('err'); return;
  }
  if (!toEmail || !isValidEmail(toEmail)){
    sendStatus.textContent = 'Bitte eine gültige E-Mail-Adresse angeben.';
    sendStatus.classList.add('err'); return;
  }
  if (!captchaAnswer){
    sendStatus.textContent = 'Bitte das Captcha ausfüllen.';
    sendStatus.classList.add('err'); return;
  }

  sendBtn.disabled = true;
  sendBtn.textContent = 'Wird gesendet …';

  try{
    const res = await fetch('/api/send', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        from, to, toEmail, msg,
        tags: Array.from(selected),
        templateId: currentTemplate().id,
        captchaId: currentCaptchaId,
        captchaAnswer
      })
    });
    const data = await res.json();

    if (res.ok && data.ok){
      sendStatus.textContent = 'Karte gesendet und an ' + toEmail + ' gemailt.';
      sendStatus.classList.add('ok');
      document.getElementById('fromName').value = '';
      document.getElementById('toName').value = '';
      document.getElementById('toEmail').value = '';
      document.getElementById('msg').value = '';
      selected.clear();
      document.querySelectorAll('.value-chip').forEach(c => c.classList.remove('selected'));
      selectedTemplateId = null;
      renderTemplates();
      updatePreview();
    } else {
      sendStatus.textContent = data.message || 'Die Karte konnte nicht gesendet werden.';
      sendStatus.classList.add('err');
    }
  } catch(e){
    sendStatus.textContent = 'Verbindung zum Server fehlgeschlagen.';
    sendStatus.classList.add('err');
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Karte per E-Mail senden';
    loadCaptcha();
  }
});

loadTemplates();
loadCaptcha();
