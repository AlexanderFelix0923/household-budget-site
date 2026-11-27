// Hearthside Budget — small hand-rolled SVG charts (no library, no network).
// Every chart is a pure function of its data, so the dossier's outline shows
// exactly what each one does.

const PALETTE = ['#0f766e', '#d97706', '#2563eb', '#db2777', '#65a30d', '#7c3aed', '#0891b2', '#ea580c', '#4d7c0f', '#9333ea'];

// Grouped bar chart: income vs spending for a list of months.
export function barChart(series, width = 640, height = 240) {
  const max = Math.max(...series.flatMap((s) => [s.income, s.expense]), 1);
  const pad = 28;
  const innerH = height - pad - 18;
  const groupW = (width - pad * 2) / series.length;
  const barW = Math.min(22, groupW / 3);
  const bars = series
    .map((s, i) => {
      const gx = pad + i * groupW + groupW / 2;
      const ih = Math.round((s.income / max) * innerH);
      const eh = Math.round((s.expense / max) * innerH);
      const base = height - 18;
      return `
        <rect x="${(gx - barW - 3).toFixed(1)}" y="${base - ih}" width="${barW}" height="${ih}" rx="3" fill="#0f766e"/>
        <rect x="${(gx + 3).toFixed(1)}" y="${base - eh}" width="${barW}" height="${eh}" rx="3" fill="#d97706"/>
        <text x="${gx}" y="${height - 4}" text-anchor="middle" font-size="11" fill="#57534e">${s.label}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending by month" class="chart">${bars}</svg>`;
}

// Donut chart of category shares. parts: [{label, value}]
export function donutChart(parts, size = 220) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = size / 2 - 6;
  const cx = size / 2;
  const cy = size / 2;
  const inner = r * 0.62;
  let angle = -Math.PI / 2;
  const slices = parts
    .map((p, i) => {
      const frac = p.value / total;
      const sweep = frac * Math.PI * 2;
      const a0 = angle;
      const a1 = angle + sweep;
      angle = a1;
      if (frac <= 0) return '';
      if (frac > 0.999) {
        return `<circle cx="${cx}" cy="${cy}" r="${(r + inner) / 2}" fill="none" stroke="${PALETTE[i % PALETTE.length]}" stroke-width="${r - inner}"/>`;
      }
      const large = sweep > Math.PI ? 1 : 0;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const xi1 = cx + inner * Math.cos(a1);
      const yi1 = cy + inner * Math.sin(a1);
      const xi0 = cx + inner * Math.cos(a0);
      const yi0 = cy + inner * Math.sin(a0);
      return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${PALETTE[i % PALETTE.length]}"/>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category" class="chart">${slices}</svg>`;
}

export function paletteColor(index) {
  return PALETTE[index % PALETTE.length];
}

// Horizontal progress bar used for budgets and goals.
export function progressBar(usedCents, limitCents) {
  const ratio = limitCents > 0 ? usedCents / limitCents : 0;
  const widthPct = Math.min(100, Math.round(ratio * 100));
  const tone = ratio > 1 ? 'over' : ratio >= 0.85 ? 'warn' : 'ok';
  return `<div class="progress ${tone}"><span style="width:${widthPct}%"></span></div>`;
}
