export function parseCSV(text) {
  const source = String(text ?? '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const pushField = () => { row.push(field); field = ''; };
  const pushRow = () => { pushField(); if (row.some(value => value !== '')) rows.push(row); row = []; };
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '"') {
      if (quoted && source[i + 1] === '"') { field += '"'; i += 1; }
      else quoted = !quoted;
    } else if (ch === ',' && !quoted) {
      pushField();
    } else if (ch === '\n' && !quoted) {
      pushRow();
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length) pushRow();
  if (!rows.length) return [];
  const headers = rows.shift();
  return rows.map(values => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])));
}

export function number(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function formatNumber(value, digits = 2) {
  const n = number(value);
  return n.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

export function formatPower(value) {
  const n = number(value);
  if (n === 0) return '0 W';
  if (Math.abs(n) < 0.001) return `${n.toExponential(2)} W`;
  return `${formatNumber(n, Math.abs(n) < 10 ? 3 : 2)} W`;
}

export function statusLabel(status) {
  return String(status ?? '').replaceAll('-', ' ').replaceAll('_', ' ');
}

export function statusTone(status) {
  if (['shortlist', 'retained-shortlist', 'proposal', 'retained-proposal', 'bench-test'].includes(status)) return 'teal';
  if (['reference', 'reference-baseline', 'retained-reference', 'hold', 'controls'].includes(status)) return 'sienna';
  if (['reject', 'rejected-reference', 'rejected-non-wind-input', 'archived-near-duplicate'].includes(status)) return 'red';
  return 'neutral';
}

export function safeUrl(value) {
  try {
    const url = new URL(String(value ?? ''));
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}
