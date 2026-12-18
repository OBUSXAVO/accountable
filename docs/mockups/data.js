// Datos de ejemplo y utilidades compartidas por los tres mockups.
// Hoy: 18/12/2026.

const STAGES = [
  { id: 'new', name: 'Nuevo', color: '#06D6A0', ink: '#073B4C', prob: 10 },
  { id: 'qualified', name: 'Cualificado', color: '#FFC145', ink: '#073B4C', prob: 25 },
  { id: 'proposal', name: 'Propuesta', color: '#F78C6B', ink: '#073B4C', prob: 50 },
  { id: 'negotiation', name: 'Negociación', color: '#118AB2', ink: '#FFFFFF', prob: 75 },
  { id: 'won', name: 'Ganado', color: '#073B4C', ink: '#FFFFFF', prob: 100 },
  { id: 'lost', name: 'Perdido', color: '#8A9BA1', ink: '#FFFFFF', prob: 0 },
];

const DEALS = [
  { name: 'Portal de proveedores', org: 'Grupo Andino Logística', contact: 'Marta Ibarra', stage: 'new', value: 18000, close: '2027-02-15' },
  { name: 'Licencias anuales', org: 'Clínica Santa Fe', contact: 'Rubén Ortega', stage: 'new', value: 9500, close: '2027-01-30' },
  { name: 'Piloto de sensores', org: 'Energía Solaris', contact: 'Daniela Cruz', stage: 'new', value: 24000, close: '2026-12-10' },
  { name: 'Capacitación docente', org: 'Colegio Valle Alto', contact: 'Héctor Lara', stage: 'new', value: 4200, close: '2027-03-01' },
  { name: 'Migración de ERP', org: 'Manufacturas Roble', contact: 'Jorge Salas', stage: 'qualified', value: 65000, close: '2027-03-20' },
  { name: 'CRM para tiendas', org: 'Tiendas Aurora', contact: 'Paula Rivas', stage: 'qualified', value: 32000, close: '2026-12-05' },
  { name: 'Analítica de riesgo', org: 'Banca Cumbre', contact: 'Iván Robles', stage: 'qualified', value: 48000, close: '2027-02-28' },
  { name: 'Renovación de soporte', org: 'Hospital del Norte', contact: 'Sofía Núñez', stage: 'proposal', value: 27500, close: '2027-01-15' },
  { name: 'App de flota', org: 'TransVía', contact: 'Laura Méndez', stage: 'proposal', value: 54000, close: '2026-12-12' },
  { name: 'Integración de pagos', org: 'Finanzas Delta', contact: 'Omar Fuentes', stage: 'proposal', value: 38000, close: '2027-01-31' },
  { name: 'Plataforma e-learning', org: 'Colegio Valle Alto', contact: 'Héctor Lara', stage: 'negotiation', value: 72000, close: '2026-12-23' },
  { name: 'Contrato marco 2027', org: 'Manufacturas Roble', contact: 'Jorge Salas', stage: 'negotiation', value: 120000, close: '2027-01-10' },
  { name: 'Expansión a 12 tiendas', org: 'Tiendas Aurora', contact: 'Paula Rivas', stage: 'negotiation', value: 41000, close: '2026-12-15' },
  { name: 'Mantenimiento anual', org: 'Energía Solaris', contact: 'Daniela Cruz', stage: 'won', value: 15000, close: '2026-12-08' },
  { name: 'Licencias de rastreo', org: 'TransVía', contact: 'Laura Méndez', stage: 'won', value: 22000, close: '2026-12-17' },
  { name: 'Tablero de cartera', org: 'Banca Cumbre', contact: 'Iván Robles', stage: 'lost', value: 19000, close: '2026-12-02' },
].map((d) => ({ ...d, prob: STAGES.find((s) => s.id === d.stage).prob }));

const TODAY = '2026-12-18';
const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const WON_REVENUE = [42000, 38500, 61000, 55000, 47500, 72000, 66000, 58500, 81000, 74000, 92500, 37000];
const WON_COUNT = [3, 2, 4, 3, 3, 5, 4, 3, 5, 4, 6, 2];
const LOST_COUNT = [1, 2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1];

const FUNNEL = [
  { stage: 'new', value: 1640000, count: 92 },
  { stage: 'qualified', value: 1310000, count: 71 },
  { stage: 'proposal', value: 1050000, count: 58 },
  { stage: 'negotiation', value: 880000, count: 49 },
  { stage: 'won', value: 725500, count: 44 },
];

const FOLLOWUPS = [
  { text: 'Llamar a Laura Méndez sobre la propuesta', link: 'App de flota', date: '2026-12-12', overdue: true },
  { text: 'Enviar contrato revisado', link: 'Expansión a 12 tiendas', date: '2026-12-15', overdue: true },
  { text: 'Confirmar fecha de la demo', link: 'Daniela Cruz', date: '2026-12-16', overdue: true },
  { text: 'Revisar precios con Jorge Salas', link: 'Contrato marco 2027', date: '2026-12-19', overdue: false },
  { text: 'Seguimiento del piloto', link: 'Analítica de riesgo', date: '2026-12-22', overdue: false },
  { text: 'Llamada de cierre', link: 'Plataforma e-learning', date: '2026-12-23', overdue: false },
];

const ACTIVITY = [
  { type: 'stage', text: 'Movido de Propuesta a Negociación', link: 'Expansión a 12 tiendas', when: 'hace 2 h' },
  { type: 'call', text: 'Llamada con Jorge Salas: pide 5 % de descuento por volumen', link: 'Contrato marco 2027', when: 'hace 4 h' },
  { type: 'stage', text: 'Movido de Negociación a Ganado', link: 'Licencias de rastreo', when: 'ayer' },
  { type: 'email', text: 'Propuesta enviada a Sofía Núñez', link: 'Renovación de soporte', when: 'ayer' },
  { type: 'note', text: 'Iván Robles cambia de área en enero; nuevo contacto pendiente', link: 'Banca Cumbre', when: 'hace 2 días' },
  { type: 'call', text: 'Primera llamada con Marta Ibarra', link: 'Portal de proveedores', when: 'hace 3 días' },
];

// ---- utilidades ----
const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: 'always' });
const money = (v) => 'US$ ' + nf.format(v);
const moneyShort = (v) =>
  v >= 1e6 ? 'US$ ' + (v / 1e6).toFixed(2).replace('.', ',').replace(/0$/, '') + ' M'
  : v >= 1e3 ? 'US$ ' + Math.round(v / 1e3) + ' k' : money(v);
const dmy = (iso) => iso.split('-').reverse().join('/');
const stageOf = (id) => STAGES.find((s) => s.id === id);
const expected = (d) => (d.value * d.prob) / 100;
const isOpen = (d) => d.stage !== 'won' && d.stage !== 'lost';
const isLate = (d) => isOpen(d) && d.close < TODAY;
const openDeals = DEALS.filter(isOpen);
const OPEN_VALUE = openDeals.reduce((a, d) => a + d.value, 0);
const OPEN_EXPECTED = openDeals.reduce((a, d) => a + expected(d), 0);
const WIN_RATE = Math.round((WON_COUNT.reduce((a, b) => a + b) / (WON_COUNT.reduce((a, b) => a + b) + LOST_COUNT.reduce((a, b) => a + b))) * 100);
const byStage = (id) => DEALS.filter((d) => d.stage === id);

// Iconos de línea sencillos (24x24, trazo).
const ICON = {
  dashboard: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 7h6V4h-6z"/>',
  orgs: '<path d="M4 20V6l8-3 8 3v14M9 20v-5h6v5M8 9h1M15 9h1M8 12h1M15 12h1"/>',
  contacts: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',
  deals: '<path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16"/>',
  pipeline: '<path d="M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v5h-4z"/>',
  call: '<path d="M6 4h3l2 5-2 1a11 11 0 0 0 5 5l1-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 2-2z"/>',
  email: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
  note: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6"/>',
  stage: '<path d="M5 12h12M13 7l5 5-5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
};
const icon = (name, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

// Gráfico de líneas genérico. Devuelve SVG.
function lineChart({ values, w, h, color, area = true, pad = { t: 16, r: 16, b: 28, l: 70 }, labels = MONTHS, gridColor = '#E3EAEC', textColor = '#5B7883', yFmt = moneyShort }) {
  const max = Math.ceil(Math.max(...values) / 25000) * 25000;
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const x = (i) => pad.l + (iw * i) / (values.length - 1);
  const y = (v) => pad.t + ih - (ih * v) / max;
  const pts = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  let g = '';
  for (let k = 0; k <= 4; k++) {
    const v = (max * k) / 4;
    g += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="${gridColor}"/>`;
    g += `<text x="${pad.l - 10}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="${textColor}" font-family="JetBrains Mono">${yFmt(v)}</text>`;
  }
  labels.forEach((m, i) => (g += `<text x="${x(i)}" y="${h - 8}" text-anchor="middle" font-size="11" fill="${textColor}">${m}</text>`));
  const areaPath = area ? `<polygon points="${pad.l},${pad.t + ih} ${pts} ${x(values.length - 1)},${pad.t + ih}" fill="${color}" opacity="0.14"/>` : '';
  const dots = values.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${i === values.length - 1 ? 5 : 3}" fill="#fff" stroke="${color}" stroke-width="2.5"/>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img">${g}${areaPath}<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>${dots}</svg>`;
}

// Barras agrupadas ganados / perdidos.
function barChart({ a, b, w, h, colorA, colorB, pad = { t: 12, r: 8, b: 28, l: 28 }, textColor = '#5B7883', gridColor = '#E3EAEC' }) {
  const max = Math.max(...a, ...b) + 1;
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const slot = iw / a.length, bw = Math.min(12, slot / 3);
  const y = (v) => pad.t + ih - (ih * v) / max;
  let s = '';
  for (let k = 0; k <= max; k += 2) {
    s += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y(k)}" y2="${y(k)}" stroke="${gridColor}"/><text x="${pad.l - 8}" y="${y(k) + 4}" text-anchor="end" font-size="11" fill="${textColor}" font-family="JetBrains Mono">${k}</text>`;
  }
  a.forEach((v, i) => {
    const cx = pad.l + slot * i + slot / 2;
    s += `<rect x="${cx - bw - 1}" y="${y(v)}" width="${bw}" height="${pad.t + ih - y(v)}" rx="3" fill="${colorA}"/>`;
    s += `<rect x="${cx + 1}" y="${y(b[i])}" width="${bw}" height="${pad.t + ih - y(b[i])}" rx="3" fill="${colorB}"/>`;
    s += `<text x="${cx}" y="${h - 8}" text-anchor="middle" font-size="11" fill="${textColor}">${MONTHS[i]}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img">${s}</svg>`;
}
