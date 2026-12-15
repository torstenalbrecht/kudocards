[English](README.md) · **Deutsch**

# Kudo-Karten

Web-App zum Versenden von Kudo-Karten per E-Mail, mit eigenem Mailserver-Container
und Captcha-Schutz gegen Spam.

## Architektur

- **web** – Node.js/Express-App: Frontend, Captcha-Erzeugung/-Prüfung, Speicherung
  der Karten (JSON-Dateien in einem Docker-Volume) und E-Mail-Versand.
- **mailserver** – eigener Postfix-Container (`boky/postfix`), der die Mails vom
  `web`-Container entgegennimmt und zustellt.

## Starten

```bash
cp .env.example .env
# .env anpassen: eigene Domain eintragen
docker compose up -d --build
```

Die App läuft danach unter `http://localhost:3000`.

## Wichtiger Hinweis zur Zustellbarkeit

Ein selbstgehosteter Mailserver, der Mails direkt ins Internet zustellt, landet bei
vielen Empfängern (Gmail, Outlook, GMX, ...) sehr wahrscheinlich im Spam-Ordner oder
wird komplett abgelehnt – unabhängig davon, wie gut die App selbst ist. Das liegt an
drei Dingen, die dieser Container **nicht** automatisch mitbringt:

1. **Reverse-DNS** für die öffentliche IP des Mailservers (muss beim Hoster/Provider
   eingerichtet werden).
2. **SPF/DKIM/DMARC-Einträge** in der DNS-Zone der Absenderdomain.
3. **Ausgehender Port 25**, den viele Cloud-Provider und Heimnetz-Anschlüsse standardmäßig
   blockieren.

Zwei Wege, das in der Praxis zu lösen:

- **Empfehlung für Produktivbetrieb:** `RELAYHOST` in `docker-compose.yml` /
  `.env` auf einen Smart-Host setzen (z. B. SendGrid, Mailgun, Amazon SES, oder den
  SMTP-Server Ihrer Firma). Der `mailserver`-Container liefert dann nicht mehr direkt
  aus, sondern reicht die Mails an einen Anbieter weiter, der sich um
  Zustellbarkeit kümmert. Beispiel:
  ```
  RELAYHOST=[smtp.sendgrid.net]:587
  ```
  (Zugangsdaten dafür in `mail/sasl_passwd` hinterlegen – siehe Postfix/`boky`-Doku.)
- **Für Tests/Demo im eigenen Netz:** so wie konfiguriert lassen; funktioniert
  zuverlässig zwischen internen Adressen bzw. wenn der Empfänger-Mailserver
  großzügig filtert.

## Captcha

Bei jedem Kartenversand muss ein Text-Captcha gelöst werden (serverseitig erzeugt
mit `svg-captcha`, keine externen Dienste, kein Tracking). Jedes Captcha ist:
- nur einmal verwendbar (wird nach Prüfung sofort gelöscht),
- automatisch nach `CAPTCHA_TTL_MINUTES` (Standard 10 Minuten) ungültig.

Das reicht gegen einfache automatisierte Spam-Bots. Gegen gezielte/bezahlte
Spam-Dienste (Captcha-Solving-Farmen) hilft nur ein Dienst wie hCaptcha/Turnstile,
was aber einen externen Anbieter voraussetzt – bewusst nicht verwendet, um alles
selbst zu hosten.

## Vorlagen

Die acht Kudo-Karten-Vorlagen (`web/templates.js`) orientieren sich im Layout an
Ihrer Management-3.0-Vorlage: farbiger Kopfbalken mit Titel, weißer Kartenkörper mit
Textzeilen und einem passenden Icon. Die Icons sind eigenständig gezeichnete,
einfache Flat-Grafiken (Sterne, Herzen, Blumenstrauß, Medaille, Pokal, Ballons,
Daumen hoch, Person mit Daumen hoch) und keine Kopie der Originalgrafiken.

## Daten

Karten werden pro Empfänger als JSON-Datei unter `/app/data` im Docker-Volume
`kudo-data` gespeichert – kein echtes Login, der Empfängername dient als einfacher
Schlüssel (wie zuvor in der Browser-Version). Für echten Zugriffsschutz wäre ein
Zugangscode oder eine echte Anmeldung pro Person nötig.

## Weiterentwicklung

- Zugriffscode statt Klartext-Name für "Meine Karten".
- Rate-Limiting pro IP/E-Mail-Adresse zusätzlich zum Captcha.
- SQLite statt JSON-Dateien für größere Nutzerzahlen.
