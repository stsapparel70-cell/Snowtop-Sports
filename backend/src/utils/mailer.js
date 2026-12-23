import nodemailer from 'nodemailer';
import { formatBackendSizeSummary, parseSizeBreakdown } from './sizing.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSmtpConfig() {
  const host = String(process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = String(process.env.SMTP_USER || '').trim();
  const pass = String(process.env.SMTP_PASSWORD || process.env.SMTP_PASS || '').trim();
  const fromEmail = String(process.env.FROM_EMAIL || user).trim();
  const toEmail = String(process.env.ORDER_ALERT_EMAIL || fromEmail || user).trim();

  if (!host || !user || !pass || !toEmail) {
    return null;
  }

  return {
    host,
    port: Number.isFinite(port) && port > 0 ? port : 587,
    secure: port === 465,
    user,
    pass,
    fromEmail: fromEmail || user,
    toEmail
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

export async function verifySmtpConnection() {
  const cfg = getSmtpConfig();
  if (!cfg) {
    return { configured: false, ok: false, error: 'SMTP environment variables are incomplete.' };
  }
  const transporter = createTransporter(cfg);
  await transporter.verify();
  return { configured: true, ok: true, host: cfg.host, port: cfg.port, user: cfg.user, toEmail: cfg.toEmail };
}

/**
 * Sends a structured order notification email to the store owner's configured inbox.
 * Returns { sent: true } or { sent: false, skipped/error } without crashing checkout.
 */
export async function sendOrderAlertEmail(order = {}) {
  const cfg = getSmtpConfig();
  if (!cfg) {
    return { sent: false, skipped: true, reason: 'SMTP not configured' };
  }

  const rawBreakdown =
    typeof order.size_breakdown === 'string'
      ? (() => {
          try {
            return JSON.parse(order.size_breakdown);
          } catch {
            return {};
          }
        })()
      : order.size_breakdown;

  const { breakdown } = parseSizeBreakdown(rawBreakdown);
  const formattedSize =
    order.size_summary ||
    formatBackendSizeSummary(order.order_category || 'Men', breakdown) ||
    'Standard';

  const orderNo = order.order_number || 'NEW';
  const productTitle = order.product_title || order.sport || 'Custom Sportswear';
  const qty = Number(order.items_count || 1);

  const subject = `New Order #${orderNo} — ${productTitle} (${qty} pcs)`;

  const textLines = [
    `NEW ORDER RECEIVED - SNOWTOP SPORTS`,
    `Order Ref: #${orderNo}`,
    '',
    'PRODUCT DETAILS',
    `Product: ${productTitle}`,
    order.sport ? `Sport / Category: ${order.sport}` : null,
    order.fabric ? `Fabric: ${order.fabric}` : null,
    order.order_category ? `Fit Category: ${order.order_category}` : null,
    `Total Quantity: ${qty} pcs`,
    `Size Breakdown: ${formattedSize}`,
    '',
    'CUSTOMER & SHIPPING DETAILS',
    `Customer Name: ${order.customer_name || ''}`,
    `Phone: ${order.phone || ''}`,
    `Email: ${order.email || ''}`,
    `Delivery Address: ${order.delivery_address || ''}`,
    order.notes ? `Notes: ${order.notes}` : null
  ]
    .filter((line) => line !== null)
    .join('\n');

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;background:#ffffff;color:#111827;">
      <div style="background:#0a0a0d;color:#ffffff;padding:18px 24px;border-bottom:3px solid #e50914;">
        <p style="margin:0;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#f87171;">SNOWTOP SPORTS · NEW ORDER ALERT</p>
        <h2 style="margin:6px 0 0;font-size:20px;">Order #${escapeHtml(orderNo)}</h2>
      </div>
      <div style="padding:20px 24px;">
        <h3 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;color:#e50914;">Product &amp; Sizing</h3>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;">
          <tr><td style="padding:6px 0;color:#6b7280;width:140px;">Product</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(productTitle)}</td></tr>
          ${order.sport ? `<tr><td style="padding:6px 0;color:#6b7280;">Category</td><td style="padding:6px 0;">${escapeHtml(order.sport)}</td></tr>` : ''}
          ${order.fabric ? `<tr><td style="padding:6px 0;color:#6b7280;">Fabric</td><td style="padding:6px 0;">${escapeHtml(order.fabric)}</td></tr>` : ''}
          ${order.order_category ? `<tr><td style="padding:6px 0;color:#6b7280;">Fit Division</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(order.order_category)}</td></tr>` : ''}
          <tr><td style="padding:6px 0;color:#6b7280;">Total Quantity</td><td style="padding:6px 0;font-weight:700;color:#e50914;">${qty} pcs</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;">Size Breakdown</td><td style="padding:6px 0;font-family:monospace;">${escapeHtml(formattedSize)}</td></tr>
        </table>

        <h3 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;color:#e50914;">Customer &amp; Delivery</h3>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <tr><td style="padding:6px 0;color:#6b7280;width:140px;">Name</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(order.customer_name || '')}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;">Phone</td><td style="padding:6px 0;">${escapeHtml(order.phone || '')}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;">Email</td><td style="padding:6px 0;">${escapeHtml(order.email || '')}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;">Delivery Address</td><td style="padding:6px 0;">${escapeHtml(order.delivery_address || '')}</td></tr>
        </table>
      </div>
    </div>
  `;

  const transporter = createTransporter(cfg);
  const info = await transporter.sendMail({
    from: `"Snowtop Sports Orders" <${cfg.fromEmail}>`,
    to: cfg.toEmail,
    replyTo: order.email || undefined,
    subject,
    text: textLines,
    html
  });

  return { sent: true, messageId: info.messageId };
}
