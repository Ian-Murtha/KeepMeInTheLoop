import type Decimal from 'break_infinity.js';

const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];

export function fmt(value: Decimal | number): string {
  const n = typeof value === 'number' ? value : value.toNumber();
  if (n < 1000) return n < 100 && n % 1 !== 0 ? n.toFixed(1) : Math.floor(n).toString();
  const tier = Math.floor(Math.log10(n) / 3 + 1e-9);
  if (tier < SUFFIXES.length) {
    const scaled = n / Math.pow(1000, tier);
    const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
    const factor = Math.pow(10, digits);
    // Round down, so a price never looks affordable before it is.
    return (Math.floor(scaled * factor + 1e-6) / factor).toFixed(digits) + SUFFIXES[tier];
  }
  return typeof value === 'number' ? value.toExponential(2) : `${value.mantissa.toFixed(2)}e${value.exponent}`;
}

export function fmtTime(seconds: number): string {
  const t = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = t % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}
