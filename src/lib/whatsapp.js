import { getGroupedSizeBreakdown } from './sizing';

export const ORDER_WHATSAPP_LOCAL = '03120678956';

/**
 * Normalizes a local or international phone string into clean wa.me digits.
 * Converts 11-digit Pakistani mobile numbers (03xxxxxxxxx) to 923xxxxxxxxx.
 */
export function normalizeWhatsAppNumber(raw = ORDER_WHATSAPP_LOCAL) {
  let digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) {
    digits = ORDER_WHATSAPP_LOCAL.replace(/[^\d]/g, '');
  }
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = `92${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Formats a confirmed product order into a clean, readable WhatsApp message.
 */
export function buildOrderWhatsAppMessage(order = {}) {
  const groups = getGroupedSizeBreakdown(
    order.orderCategory || order.order_category,
    order.sizeBreakdown || order.size_breakdown
  );
  const categoryLine = [order.sport, order.subcategory].filter(Boolean).join(' · ');

  const lines = [
    '*NEW ORDER - SNOWTOP SPORTS*',
    order.refCode ? `Order Ref: *#${order.refCode}*` : null,
    '',
    '*Product Details*',
    `• Product: ${order.title || order.product_title || 'Custom Uniform'}`,
    categoryLine ? `• Category: ${categoryLine}` : null,
    order.fabric ? `• Fabric: ${order.fabric}` : null,
    order.orderCategory ? `• Fit Category: ${order.orderCategory}` : null,
    `• Total Quantity: ${order.qty || order.items_count || 1} pcs`
  ];

  if (groups.length === 1) {
    lines.push('• Size Breakdown:');
    for (const [sz, count] of groups[0].entries) {
      lines.push(`  - ${sz}: ${count} pcs`);
    }
  } else if (groups.length > 1) {
    lines.push('• Size Breakdown:');
    for (const grp of groups) {
      lines.push(`  *${grp.category}* (${grp.total} pcs):`);
      for (const [sz, count] of grp.entries) {
        lines.push(`    - ${sz}: ${count} pcs`);
      }
    }
  } else if (order.size || order.size_summary) {
    lines.push(`• Size: ${order.size || order.size_summary}`);
  }

  lines.push(
    '',
    '*Customer & Shipping Details*',
    `• Name: ${order.fullName || order.customer_name || ''}`,
    `• Phone: ${order.phone || ''}`,
    `• Email: ${order.email || ''}`,
    `• Delivery Address: ${order.address || order.delivery_address || ''}`
  );

  return lines.filter((line) => line !== null).join('\n');
}

export function buildOrderWhatsAppUrl(order = {}, rawNumber = ORDER_WHATSAPP_LOCAL) {
  const waDigits = normalizeWhatsAppNumber(rawNumber);
  const message = buildOrderWhatsAppMessage(order);
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;
}

export function buildCartWhatsAppUrl(cartItems = [], rawNumber = ORDER_WHATSAPP_LOCAL) {
  const waDigits = normalizeWhatsAppNumber(rawNumber);
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return `https://wa.me/${waDigits}`;
  }

  const totalUnits = cartItems.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  const lines = ['*TEAM ORDER SUMMARY - SNOWTOP SPORTS*', ''];

  cartItems.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. *${item.title || 'Custom Uniform'}*${item.refCode ? ` (#${item.refCode})` : ''}`,
      `   Qty: ${item.qty || 1} pcs · ${[item.size, item.fabric].filter(Boolean).join(' · ')}`
    );
  });

  lines.push('', `*Total Units:* ${totalUnits} pcs`);
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Navigates to WhatsApp in a new tab when allowed, falling back to direct navigation
 * so mobile browsers and strict popup blockers never silently drop the redirect.
 */
export function openWhatsAppUrl(url) {
  if (typeof window === 'undefined' || !url) return;
  try {
    const win = window.open(url, '_blank');
    if (win) {
      win.opener = null;
      return;
    }
  } catch {
    // Fall through to direct navigation
  }
  window.location.assign(url);
}
