// Sends an e-mail to the responsible authority when an issue is sent ("sent" status).
// Uses Gmail through Nodemailer. The login lives in server/.env (see .env.example).
// If .env is missing, the app keeps working and simply skips the e-mail.

import nodemailer from 'nodemailer';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { rootCertificates } from 'node:tls';
import { getAuthority } from './authorities.js';

const { MAIL_USER, MAIL_APP_PASSWORD, MAIL_TO, APP_URL = 'http://localhost:5173' } = process.env;

const LOGO_PATH = fileURLToPath(new URL('./assets/logo.png', import.meta.url));

const CATEGORY_LABELS = {
  roads: 'Ceste i trotoari',
  lighting: 'Javna rasvjeta',
  waste: 'Otpad i smeće',
  water: 'Voda i kanalizacija',
  parks: 'Parkovi i zelenilo',
  safety: 'Saobraćaj i sigurnost',
  other: 'Ostalo',
};

const SEVERITY_LABELS = {
  low: 'Niska',
  medium: 'Srednja',
  high: 'Visoka',
  critical: 'Kritična – neposredna opasnost',
};

/** Escapes text so user input cannot break the HTML of the e-mail. */
function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatDate(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}. u ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** One row of the details table. */
function row(label, value) {
  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #e8e1d3;color:#6b645a;font-size:13px;width:150px;vertical-align:top">${label}</td>
      <td style="padding:10px 0;border-bottom:1px solid #e8e1d3;color:#151311;font-size:15px;font-weight:600">${value}</td>
    </tr>`;
}

export function buildEmail(issue) {
  const authority = getAuthority(issue.neighborhood, issue.category);
  const link = `${APP_URL}/issues/${issue.id}`;
  const subject = `[Komšolook] HITNO: ${issue.title} – ${issue.address}, ${issue.neighborhood}`;
  const isCritical = issue.severity === 'critical';

  const html = `
  <div style="margin:0;padding:24px 12px;background:#f3efe6;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#fffdf7;border:1px solid #e1d9c8;border-radius:18px;overflow:hidden">
      <tr>
        <td style="padding:20px 28px;background:#151311">
          <img src="cid:komsolook-logo" width="36" height="36" alt="" style="vertical-align:middle;border:0">
          <span style="vertical-align:middle;color:#fffdf7;font-size:22px;font-weight:bold;font-family:Georgia,serif;margin-left:8px">Komšo<i style="color:#ff4a36">look</i></span>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 28px;background:#e0301e;color:#ffffff;font-size:14px;font-weight:bold;letter-spacing:.5px">
          &#9888; HITNA PRIJAVA GRAĐANA – ${issue.supporters.length} komšija traži reakciju
        </td>
      </tr>
      <tr>
        <td style="padding:28px">
          <p style="margin:0 0 6px;color:#6b645a;font-size:14px">Za: <strong style="color:#151311">${escapeHtml(authority)}</strong></p>
          <h1 style="margin:0 0 16px;color:#151311;font-family:Georgia,serif;font-size:26px;line-height:1.2">${escapeHtml(issue.title)}</h1>
          <p style="margin:0 0 20px;color:#3d3832;font-size:15px;line-height:1.6">${escapeHtml(issue.description)}</p>
          ${issue.photo ? '<img src="cid:issue-photo" alt="Fotografija problema" style="display:block;width:100%;max-width:544px;border-radius:12px;margin:0 0 20px">' : ''}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row('Lokacija', `${escapeHtml(issue.address)}, ${escapeHtml(issue.neighborhood)}`)}
            ${row('Kategorija', CATEGORY_LABELS[issue.category])}
            ${row('Hitnost', `<span style="color:${isCritical ? '#e0301e' : '#151311'}">${SEVERITY_LABELS[issue.severity]}</span>`)}
            ${row('Podrška komšija', `${issue.supporters.length} &#9995;`)}
            ${row('Prijavio/la', escapeHtml(issue.author))}
            ${row('Prijavljeno', formatDate(issue.createdAt))}
          </table>
          <p style="margin:26px 0 0">
            <a href="${link}" style="display:inline-block;background:#e0301e;color:#ffffff;text-decoration:none;font-weight:bold;padding:13px 26px;border-radius:999px">Otvori prijavu &rarr;</a>
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;background:#f3efe6;color:#6b645a;font-size:12px;line-height:1.5">
          Ova poruka je automatski poslana jer je prijava dostigla dovoljan broj podrški na platformi Komšolook.
          Molimo vas da status prijave ažurirate kada počnete s radom.
        </td>
      </tr>
    </table>
  </div>`;

  const text = [
    `HITNA PRIJAVA GRAĐANA – ${issue.supporters.length} komšija traži reakciju`,
    `Za: ${authority}`,
    '',
    issue.title,
    issue.description,
    '',
    `Lokacija: ${issue.address}, ${issue.neighborhood}`,
    `Kategorija: ${CATEGORY_LABELS[issue.category]}`,
    `Hitnost: ${SEVERITY_LABELS[issue.severity]}`,
    `Prijavio/la: ${issue.author}`,
    `Prijavljeno: ${formatDate(issue.createdAt)}`,
    '',
    `Otvori prijavu: ${link}`,
  ].join('\n');

  const attachments = [{ filename: 'logo.png', path: LOGO_PATH, cid: 'komsolook-logo' }];
  if (issue.photo) attachments.push({ filename: 'fotografija.jpg', path: issue.photo, cid: 'issue-photo' });

  return { subject, html, text, attachments };
}

// Antivirus mail scanning (e.g. Avast Mail Shield) re-signs Gmail's TLS certificate with its own
// root CA, which Node does not know. If server/certs/avast-root.pem exists (machine-specific,
// git-ignored), trust it IN ADDITION to Node's normal roots. Certificate checks stay fully on.
const EXTRA_CA_PATH = fileURLToPath(new URL('../certs/avast-root.pem', import.meta.url));
const tlsOptions = existsSync(EXTRA_CA_PATH)
  ? { ca: [...rootCertificates, readFileSync(EXTRA_CA_PATH, 'utf8')] }
  : undefined;

const transporter =
  MAIL_USER && MAIL_APP_PASSWORD
    ? nodemailer.createTransport({
        // Port 587 + STARTTLS: works behind antivirus mail scanning, where port 465 gets cut off.
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        requireTLS: true,
        auth: { user: MAIL_USER, pass: MAIL_APP_PASSWORD },
        ...(tlsOptions && { tls: tlsOptions }),
      })
    : null;

/** Sends the "urgent" e-mail. Never throws – a failed e-mail must not break the app. */
export async function sendIssueToAuthority(issue) {
  if (!transporter) {
    console.log('✉  E-mail skipped (no MAIL_USER / MAIL_APP_PASSWORD in server/.env)');
    return;
  }
  try {
    const email = buildEmail(issue);
    await transporter.sendMail({
      from: `"Komšolook" <${MAIL_USER}>`,
      to: MAIL_TO || MAIL_USER,
      priority: 'high', // marks the e-mail as important (X-Priority: 1, Importance: high)
      ...email,
    });
    console.log(`✉  E-mail sent for "${issue.title}"`);
  } catch (error) {
    console.error('✉  E-mail could not be sent:', error.message);
  }
}
