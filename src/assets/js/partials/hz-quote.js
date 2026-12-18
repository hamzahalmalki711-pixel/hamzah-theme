/** WhatsApp quote helpers shared by the product card and hz.js (no side effects). */
export function hzWhatsappUrl(text) {
  const cfg = window.hz || {};
  const number = String(cfg.whatsapp || '966535759400').replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function hzQuoteUrl(productName) {
  const cfg = window.hz || {};
  const prefix = cfg.quoteText || 'السلام عليكم، أبي تسعيرة لخدمة:';
  return hzWhatsappUrl(`${prefix} ${productName}`.trim());
}

/** A service sold "on request": type service with no price. */
export function hzIsQuoteProduct(product) {
  if (!product) return false;
  const price = Number(product.price?.amount ?? product.price ?? 0);
  return product.type === 'service' && !(price > 0);
}

