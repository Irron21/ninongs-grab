const php = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 });
const php2 = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtPhp = (v: number, cents = false) => (cents ? php2 : php).format(v);
export const fmtNum = (v: number, digits = 1) => v.toLocaleString('en-PH', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const fmtPct = (v: number, digits = 1, signed = false) => `${signed && v > 0 ? '+' : ''}${fmtNum(v, digits)}%`;
export const fmtLiters = (v: number, digits = 2) => `${fmtNum(v, digits)} L`;
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
