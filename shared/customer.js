/** Shared by checkout and the server so accepted delivery details cannot diverge. */
export function normalizePhone(value) {
  if (typeof value !== 'string') return '';
  let phone = value.trim()
    .replace(/[০-৯]/g, digit => String(digit.charCodeAt(0) - 0x09e6))
    .replace(/[\s().\-\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '');
  if (phone.startsWith('+880')) phone = '0' + phone.slice(4);
  else if (phone.startsWith('00880')) phone = '0' + phone.slice(5);
  else if (phone.startsWith('880')) phone = '0' + phone.slice(3);
  else if (/^1[3-9]\d{8}$/.test(phone)) phone = '0' + phone;
  return phone;
}
const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
export function validateDelivery(input, { requireEmail = false } = {}) {
  const c = input && typeof input === 'object' ? input : {};
  const value = {
    name: text(c.name, 80).replace(/\s+/g, ' '),
    phone: normalizePhone(c.phone),
    email: text(c.email, 150).toLowerCase(),
    address: text(c.address, 300),
    city: text(c.city, 80),
    zone: c.zone === 'dhaka' ? 'dhaka' : 'outside',
    notes: text(c.notes, 400),
  };
  const errors = {};
  if (!/\p{L}/u.test(value.name)) errors.name = 'Enter your name. A single name is fine.';
  if (!/^01[3-9]\d{8}$/.test(value.phone)) errors.phone = 'Enter a Bangladesh mobile number, e.g. 01712345678. +880 and Bengali digits are accepted.';
  if (requireEmail && !value.email) errors.email = 'Enter an email address for the card payment receipt.';
  else if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) errors.email = 'Enter a valid email address, or leave this field empty.';
  if (value.address.length < 5) errors.address = 'Enter your full delivery address, including house, road or area.';
  if (!value.city) errors.city = 'Enter your city or district.';
  return { value, errors };
}
