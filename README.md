**English** · [Deutsch](README.de.md)

# Kudo cards

Web app for sending kudo cards by email, with its own mail server container
and captcha protection against spam.

## Architecture

- **web**: Node.js/Express app: frontend, captcha generation/verification, storage
  of the cards (JSON files in a Docker volume) and sending emails.
- **mailserver**: a dedicated Postfix container (`boky/postfix`) that accepts mail from
  the `web` container and delivers it.

## Running

```bash
cp .env.example .env
# edit .env: enter your own domain
docker compose up -d --build
```

The app then runs at `http://localhost:3000`.

## Important note on deliverability

A self-hosted mail server that delivers directly to the internet will very likely end up
in the spam folder of many recipients (Gmail, Outlook, GMX, ...) or be rejected outright,
no matter how good the app itself is. That comes down to three things this container
does **not** provide automatically:

1. **Reverse DNS** for the mail server's public IP (must be set up with the hosting
   provider/ISP).
2. **SPF/DKIM/DMARC records** in the DNS zone of the sender domain.
3. **Outbound port 25**, which many cloud providers and home connections block
   by default.

Two ways to solve this in practice:

- **Recommended for production:** set `RELAYHOST` in `docker-compose.yml` /
  `.env` to a smart host (e.g. SendGrid, Mailgun, Amazon SES, or your
  company's SMTP server). The `mailserver` container then no longer delivers directly,
  but hands the mail to a provider that takes care of deliverability. Example:
  ```
  RELAYHOST=[smtp.sendgrid.net]:587
  ```
  (Store the credentials for it in `mail/sasl_passwd`, see the Postfix/`boky` docs.)
- **For tests/demos on your own network:** leave it as configured; it works
  reliably between internal addresses or when the recipient's mail server
  filters leniently.

## Captcha

Every card sent requires solving a text captcha (generated server-side
with `svg-captcha`, no external services, no tracking). Each captcha is:
- single use (deleted immediately after checking),
- automatically invalid after `CAPTCHA_TTL_MINUTES` (default 10 minutes).

That's enough against simple automated spam bots. Against targeted/paid
spam services (captcha-solving farms) only a service like hCaptcha/Turnstile helps,
which requires an external provider; deliberately not used, to keep everything
self-hosted.

## Templates

The eight kudo card templates (`web/templates.js`) follow the layout of
the Management 3.0 template: a coloured header bar with the title, a white card body with
text lines and a matching icon. The icons are independently drawn,
simple flat graphics (stars, hearts, bouquet, medal, trophy, balloons,
thumbs up, person with thumbs up) and not copies of the original artwork.

## Data

Cards are stored per recipient as a JSON file under `/app/data` in the Docker volume
`kudo-data`. There is no real login; the recipient's name serves as a simple
key (as in the earlier browser version). Real access protection would need an
access code or a proper login per person.

## Roadmap

- Access code instead of a plain-text name for "My cards".
- Rate limiting per IP/email address in addition to the captcha.
- SQLite instead of JSON files for larger numbers of users.
