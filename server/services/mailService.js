import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { escapeHtml } from '../utils/helpers.js';

let transporter;
const configured = () => Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    });
  }
  return transporter;
}

export async function sendContactNotification(contact) {
  if (!configured()) {
    console.warn('SMTP is not configured: contact message was stored but no email was sent.');
    return false;
  }
  const { name, email, message } = contact;
  await getTransporter().sendMail({
    from: env.smtp.from,
    to: env.smtp.receiver,
    replyTo: `"${name.replace(/["\r\n]/g, '')}" <${email}>`,
    subject: `New portfolio message from ${name.replace(/[\r\n]/g, ' ')}`,
    text: `From: ${name} <${email}>\n\n${message}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px">
      <h2 style="margin:0 0 12px">New portfolio message</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}<br/><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p style="white-space:pre-wrap;border-left:3px solid #8b7cff;padding-left:12px">${escapeHtml(message)}</p>
    </div>`,
  });
  return true;
}

export async function sendNewsletter({ subject, body, subscribers }) {
  if (!configured()) throw new Error('SMTP is not configured on the server');
  const api = env.clientUrls[0];
  let sent = 0;
  for (const sub of subscribers) {
    const unsubscribe = `${api}/api/subscribers/unsubscribe/${sub.token}`;
    // eslint-disable-next-line no-await-in-loop
    await getTransporter().sendMail({
      from: env.smtp.from,
      to: sub.email,
      subject,
      text: `${body}\n\nUnsubscribe: ${unsubscribe}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px"><div style="white-space:pre-wrap">${escapeHtml(body)}</div>
        <p style="color:#888;font-size:12px;margin-top:24px"><a href="${unsubscribe}">Unsubscribe</a></p></div>`,
    });
    sent += 1;
  }
  return sent;
}
