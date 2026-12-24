import nodemailer from 'nodemailer';
import { formatBackendSizeSummary } from './sizing.js';
import { validateEmail } from './validation.js';

const MAX_ATTACHMENT_DATA_CHARS = 2.6 * 1024 * 1024;
const BRAND_FOOTER = 'Snowtop Sports • Factory Direct Custom Teamwear • snowtopsports@gmail.com • WhatsApp +92 312 0678956';

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidRecipientEmail(value) {
  return validateEmail(String(value || '').trim(), { required: true }) === '';
}

export function getSmtpConfig(env = process.env) {
  const host = String(env.SMTP_HOST || '').trim();
  const port = Number(env.SMTP_PORT || 587);
  const user = String(env.SMTP_USER || '').trim();
  const pass = String(env.SMTP_PASSWORD || env.SMTP_PASS || '').trim();
  const fromEmail = String(env.FROM_EMAIL || user).trim();
  const toEmail = String(env.ORDER_ALERT_EMAIL || fromEmail || user).trim();

  return {
    host,
    port,
    secure: port === 465,
    user,
    pass,
    fromEmail,
    toEmail,
    configured: Boolean(host && user && pass && fromEmail && toEmail)
  };
}

function createTransporter(cfg) {
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 8000
  });
}

function mimeToExt(mime) {
  const clean = String(mime || '').toLowerCase();
  if (clean.includes('png')) return 'png';
  if (clean.includes('jpeg') || clean.includes('jpg')) return 'jpg';
  if (clean.includes('webp')) return 'webp';
  if (clean.includes('svg')) return 'svg';
  if (clean.includes('pdf')) return 'pdf';
  if (clean.includes('csv')) return 'csv';
  if (clean.includes('spreadsheet') || clean.includes('excel')) return 'xlsx';
  return 'bin';
}

export function buildSafeAttachment(dataUri, fallbackBase, explicitFilename = '') {
  const raw = String(dataUri || '').trim();
  if (!raw || !raw.startsWith('data:') || raw.length > MAX_ATTACHMENT_DATA_CHARS) {
    return null;
  }

  const match = raw.match(/^data:([^;]+);base64,(.+)$/s);
  if (!match) return null;

  const contentType = match[1].trim() || 'application/octet-stream';
  const base64Data = match[2].trim();
  if (!base64Data) return null;

  const cleanName = String(explicitFilename || '').trim().replace(/[^\w.-]+/g, '_');
  const ext = mimeToExt(contentType);
  const filename = cleanName
    ? (cleanName.includes('.') ? cleanName : `${cleanName}.${ext}`)
    : `${fallbackBase}.${ext}`;

  return {
    filename,
    content: Buffer.from(base64Data, 'base64'),
    contentType
  };
}

function cleanRows(rows = []) {
  return rows.filter((row) => row && row.label && String(row.value ?? '').trim() !== '');
}

function renderBrandedEmailHtml({ kicker, title, intro, badgeText, rows, notesLabel, notesText, footerNote }) {
  const safeRows = cleanRows(rows);
  const rowsHtml = safeRows
    .map(
      ({ label, value }) => `
        <tr>
          <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:600;width:36%;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:500;vertical-align:top;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('');

  const safeNotes = String(notesText || '').trim();
  const notesHtml = safeNotes
    ? `<div style="margin:18px 0 0;padding:12px 14px;background:#f1f5f9;border-left:3px solid #0097dc;border-radius:6px;">
         <div style="font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#0369a1;margin-bottom:4px;">${escapeHtml(notesLabel || 'Additional Notes')}</div>
         <div style="font-size:13px;line-height:1.5;color:#0f172a;white-space:pre-line;">${escapeHtml(safeNotes)}</div>
       </div>`
    : '';

  const badgeHtml = badgeText
    ? `<span style="display:inline-block;margin-top:10px;padding:4px 10px;border-radius:999px;background:rgba(0,151,220,0.18);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;font-size:11px;font-weight:700;letter-spacing:0.8px;">${escapeHtml(badgeText)}</span>`
    : '';

  return `
    <div style="margin:0;padding:24px 12px;background:#f1f5f9;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#0f172a;">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;overflow:hidden;">
        <div style="background:#060d1c;padding:22px 24px;border-bottom:3px solid #0097dc;">
          <div style="font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#38bdf8;">${escapeHtml(kicker)}</div>
          <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;font-weight:800;color:#ffffff;">${escapeHtml(title)}</h1>
          ${badgeHtml}
        </div>
        <div style="padding:22px 24px;">
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(intro)}</p>
          <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
            <tbody>${rowsHtml}</tbody>
          </table>
          ${notesHtml}
          <p style="margin:20px 0 0;padding-top:14px;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.5;color:#64748b;">
            ${escapeHtml(footerNote || BRAND_FOOTER)}
          </p>
        </div>
      </div>
    </div>
  `.trim();
}

function renderPlainTextEmail({ kicker, title, intro, badgeText, rows, notesLabel, notesText, footerNote }) {
  const safeRows = cleanRows(rows).map(({ label, value }) => `${label}: ${value}`);
  const safeNotes = String(notesText || '').trim();
  const blocks = [
    kicker,
    title,
    badgeText ? `Reference: ${badgeText}` : '',
    '',
    intro,
    '',
    ...safeRows
  ];
  if (safeNotes) {
    blocks.push('', `${notesLabel || 'Additional Notes'}:`, safeNotes);
  }
  blocks.push('', footerNote || BRAND_FOOTER);
  return blocks.filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '')).join('\n');
}

function buildEmailMessage({ cfg, to, replyTo, subject, template, attachments }) {
  const message = {
    from: `Snowtop Sports <${cfg.fromEmail}>`,
    to,
    subject,
    text: renderPlainTextEmail(template),
    html: renderBrandedEmailHtml(template)
  };
  if (isValidRecipientEmail(replyTo)) {
    message.replyTo = String(replyTo).trim();
  }
  if (Array.isArray(attachments) && attachments.length > 0) {
    message.attachments = attachments;
  }
  return message;
}

function formatDateLine(dateVal) {
  try {
    return new Date(dateVal || Date.now()).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return '';
  }
}

export function buildOrderEmailPayloads(order = {}, cfg = getSmtpConfig()) {
  const ref = String(order.order_number || `ORD-${order.id || 'NEW'}`).trim();
  const customerName = String(order.customer_name || 'Customer').trim();
  const customerEmail = String(order.email || '').trim();
  const phone = String(order.phone || '').trim();
  const teamName = String(order.team_name || '').trim();
  const sport = String(order.sport || '').trim();
  const productTitle = String(order.product_title || order.product_name || 'Custom Sportswear').trim();
  const fabric = String(order.fabric || '').trim();
  const orderCategory = String(order.order_category || 'Men').trim();
  const qty = Number(order.items_count ?? order.quantity ?? 1) || 1;
  const address = String(order.delivery_address || order.shipping_address || '').trim();
  const sizeText =
    formatBackendSizeSummary(orderCategory, order.size_breakdown) ||
    String(order.size_summary || '').trim() ||
    `${qty} pcs`;

  const sharedRows = [
    { label: 'Order Number', value: ref },
    { label: 'Customer', value: customerName },
    { label: 'Email', value: customerEmail },
    { label: 'Phone / WhatsApp', value: phone },
    { label: 'Team / Organization', value: teamName },
    { label: 'Sport / Category', value: sport },
    { label: 'Product', value: productTitle },
    { label: 'Fabric', value: fabric },
    { label: 'Sizing Division', value: orderCategory },
    { label: 'Quantity', value: `${qty} pcs` },
    { label: 'Size Breakdown', value: sizeText },
    { label: 'Delivery Address', value: address },
    { label: 'Status', value: String(order.status || 'Order Received').trim() },
    { label: 'Submitted At', value: formatDateLine(order.created_at) }
  ];

  const admin = cfg.toEmail
    ? buildEmailMessage({
        cfg,
        to: cfg.toEmail,
        replyTo: customerEmail,
        subject: `New Order ${ref} — ${productTitle} (${qty} pcs)`,
        template: {
          kicker: 'SNOWTOP SPORTS • NEW SHOP ORDER',
          title: `New Order Alert: ${ref}`,
          badgeText: `${ref} • ${qty} pcs`,
          intro: `${customerName} submitted a new factory order for ${productTitle}. Review the sizing details below or reply directly to reach the customer.`,
          rows: sharedRows,
          notesLabel: 'Order Notes',
          notesText: order.notes
        }
      })
    : null;

  const customer = isValidRecipientEmail(customerEmail)
    ? buildEmailMessage({
        cfg,
        to: customerEmail,
        replyTo: cfg.toEmail || cfg.fromEmail,
        subject: `Order Confirmation ${ref} — Snowtop Sports`,
        template: {
          kicker: 'SNOWTOP SPORTS • ORDER CONFIRMATION',
          title: `Thank you for your order, ${customerName}!`,
          badgeText: `Order Reference: ${ref}`,
          intro: `We have received your order ${ref} for ${productTitle} (${qty} pcs). Our production team is reviewing your sizing specifications and will follow up shortly via email or WhatsApp with artwork verification and production lead times.`,
          rows: sharedRows,
          notesLabel: 'Your Submitted Notes',
          notesText: order.notes
        }
      })
    : null;

  return { admin, customer };
}

export function buildArtworkEmailPayloads(art = {}, cfg = getSmtpConfig()) {
  const ref = String(art.request_number || `ART-${art.id || 'NEW'}`).trim();
  const customerName = String(art.customer_name || 'Customer').trim();
  const contactInfo = String(art.contact_info || '').trim();
  const productName = String(art.product_name || 'Custom Uniform').trim();
  const orderCategory = String(art.order_category || 'Men').trim();
  const qty = Number(art.qty ?? art.quantity ?? 20) || 20;
  const sizeText = formatBackendSizeSummary(orderCategory, art.size_breakdown);

  const frontFile = String(art.logo_filename || (art.logo_data ? 'Front design uploaded' : '')).trim();
  const backFile = String(art.back_logo_filename || (art.back_logo_data ? 'Back design uploaded' : '')).trim();
  const chartFile = String(art.size_chart_filename || (art.size_chart_data ? 'Custom size chart uploaded' : '')).trim();

  const attachments = [
    buildSafeAttachment(art.logo_data, `${ref}-front`, art.logo_filename),
    buildSafeAttachment(art.back_logo_data, `${ref}-back`, art.back_logo_filename),
    buildSafeAttachment(art.size_chart_data, `${ref}-size-chart`, art.size_chart_filename)
  ].filter(Boolean);

  const sharedRows = [
    { label: 'Inquiry Reference', value: ref },
    { label: 'Customer', value: customerName },
    { label: 'Contact (Email / WhatsApp)', value: contactInfo },
    { label: 'Product Name', value: productName },
    { label: 'Team Name', value: String(art.team_name || '').trim() },
    { label: 'Sizing Division', value: orderCategory },
    { label: 'Estimated Quantity', value: `${qty} pcs` },
    { label: 'Size Breakdown', value: sizeText },
    { label: 'Front Design File', value: frontFile },
    { label: 'Back Design File', value: backFile },
    { label: 'Custom Size Chart', value: chartFile },
    { label: 'Status', value: String(art.status || 'Designer Assigned').trim() },
    { label: 'Submitted At', value: formatDateLine(art.created_at) }
  ];

  const customerIsEmail = isValidRecipientEmail(contactInfo);

  const admin = cfg.toEmail
    ? buildEmailMessage({
        cfg,
        to: cfg.toEmail,
        replyTo: customerIsEmail ? contactInfo : '',
        subject: `New 3D Customizer Inquiry ${ref} — ${productName} (${qty} pcs)`,
        attachments,
        template: {
          kicker: 'SNOWTOP SPORTS • 3D CUSTOMIZER INQUIRY',
          title: `New Custom Design Request: ${ref}`,
          badgeText: `${ref} • ${qty} pcs`,
          intro: `${customerName} submitted a custom uniform mockup request via the 3D Customizer Studio.${attachments.length ? ` ${attachments.length} uploaded file(s) are attached to this email.` : ''}`,
          rows: sharedRows,
          notesLabel: 'Design Instructions',
          notesText: art.notes
        }
      })
    : null;

  const customer = customerIsEmail
    ? buildEmailMessage({
        cfg,
        to: contactInfo,
        replyTo: cfg.toEmail || cfg.fromEmail,
        subject: `3D Customizer Inquiry Received (${ref}) — Snowtop Sports`,
        template: {
          kicker: 'SNOWTOP SPORTS • CUSTOM DESIGN CONFIRMATION',
          title: `Design Request Received, ${customerName}!`,
          badgeText: `Request Reference: ${ref}`,
          intro: `Thank you for submitting your custom ${productName} inquiry (${ref}) in the Snowtop Sports Customizer Studio. Our artwork specialists are preparing your free 3D proof and factory quote based on your uploaded specifications.`,
          rows: sharedRows,
          notesLabel: 'Your Design Notes',
          notesText: art.notes
        }
      })
    : null;

  return { admin, customer };
}

export function buildContactEmailPayloads(inquiry = {}, cfg = getSmtpConfig()) {
  const ref = inquiry.id ? `INQ-${inquiry.id}` : 'INQ-NEW';
  const name = String(inquiry.name || 'Customer').trim();
  const email = String(inquiry.email || '').trim();
  const phone = String(inquiry.phone || '').trim();
  const sport = String(inquiry.sport || '').trim();
  const qty = Number(inquiry.qty || 0) > 0 ? `${Math.floor(Number(inquiry.qty))} pcs` : '';
  const subjectLine = String(inquiry.subject || 'Team Inquiry').trim();
  const message = String(inquiry.message || '').trim();

  const sharedRows = [
    { label: 'Inquiry Reference', value: ref },
    { label: 'Name', value: name },
    { label: 'Email', value: email },
    { label: 'Phone / WhatsApp', value: phone },
    { label: 'Sport / Category', value: sport },
    { label: 'Estimated Quantity', value: qty },
    { label: 'Subject', value: subjectLine },
    { label: 'Submitted At', value: formatDateLine(inquiry.created_at) }
  ];

  const admin = cfg.toEmail
    ? buildEmailMessage({
        cfg,
        to: cfg.toEmail,
        replyTo: email,
        subject: `New Contact Inquiry (${ref}): ${subjectLine} — ${name}`,
        template: {
          kicker: 'SNOWTOP SPORTS • CONTACT FORM INQUIRY',
          title: `New Message from ${name}`,
          badgeText: ref,
          intro: `${name} submitted a contact inquiry via the website. Reply directly to respond to ${email || name}.`,
          rows: sharedRows,
          notesLabel: 'Message Details',
          notesText: message
        }
      })
    : null;

  const customer = isValidRecipientEmail(email)
    ? buildEmailMessage({
        cfg,
        to: email,
        replyTo: cfg.toEmail || cfg.fromEmail,
        subject: `We Received Your Message (${ref}) — Snowtop Sports`,
        template: {
          kicker: 'SNOWTOP SPORTS • INQUIRY CONFIRMATION',
          title: `Thanks for contacting Snowtop Sports, ${name}!`,
          badgeText: `Inquiry Reference: ${ref}`,
          intro: `We have received your message regarding "${subjectLine}". Our teamwear support staff will review your request and respond shortly.`,
          rows: sharedRows,
          notesLabel: 'Your Message Copy',
          notesText: message
        }
      })
    : null;

  return { admin, customer };
}

async function dispatchEmailPair(payloads, contextLabel) {
  const cfg = getSmtpConfig();
  if (!cfg.configured) {
    return { configured: false, adminSent: false, customerSent: false, attempted: 0, sent: 0 };
  }

  const jobs = [
    payloads?.admin ? { role: 'admin', message: payloads.admin } : null,
    payloads?.customer ? { role: 'customer', message: payloads.customer } : null
  ].filter(Boolean);

  if (jobs.length === 0) {
    return { configured: true, adminSent: false, customerSent: false, attempted: 0, sent: 0 };
  }

  const transporter = createTransporter(cfg);
  try {
    const settled = await Promise.allSettled(jobs.map((job) => transporter.sendMail(job.message)));
    const result = {
      configured: true,
      adminSent: false,
      customerSent: false,
      attempted: jobs.length,
      sent: 0,
      errors: []
    };

    settled.forEach((outcome, index) => {
      const { role, message } = jobs[index];
      if (outcome.status === 'fulfilled') {
        result.sent += 1;
        if (role === 'admin') result.adminSent = true;
        if (role === 'customer') result.customerSent = true;
      } else {
        const msg = outcome.reason?.message || 'Unknown SMTP failure';
        result.errors.push(`${role}: ${msg}`);
        console.warn(`[mailer] ${contextLabel} (${role} -> ${message.to}) failed: ${msg}`);
      }
    });

    return result;
  } finally {
    if (typeof transporter.close === 'function') {
      transporter.close();
    }
  }
}

export async function verifySmtpConnection() {
  const cfg = getSmtpConfig();
  if (!cfg.configured) {
    return { configured: false, error: 'SMTP credentials not set' };
  }
  const transporter = createTransporter(cfg);
  try {
    await transporter.verify();
    return { configured: true, ok: true };
  } catch (err) {
    return { configured: true, ok: false, error: err?.message || 'SMTP connection failed' };
  } finally {
    if (typeof transporter.close === 'function') {
      transporter.close();
    }
  }
}

export async function sendOrderEmails(order = {}) {
  const cfg = getSmtpConfig();
  return dispatchEmailPair(buildOrderEmailPayloads(order, cfg), `order:${order.order_number || order.id || 'new'}`);
}

export const sendOrderAlertEmail = sendOrderEmails;

export async function sendArtworkEmails(art = {}) {
  const cfg = getSmtpConfig();
  return dispatchEmailPair(buildArtworkEmailPayloads(art, cfg), `artwork:${art.request_number || art.id || 'new'}`);
}

export async function sendContactEmails(inquiry = {}) {
  const cfg = getSmtpConfig();
  return dispatchEmailPair(buildContactEmailPayloads(inquiry, cfg), `contact:${inquiry.id || 'new'}`);
}
