// Together Counter — dihitung dari relationship_start di site_settings
export function initCounter() {
  const startStr = window.__settings?.relationship_start;
  const start = startStr ? new Date(startStr + 'T00:00:00') : null;

  const els = {
    years: document.getElementById('cYears'),
    months: document.getElementById('cMonths'),
    days: document.getElementById('cDays'),
    hours: document.getElementById('cHours'),
    minutes: document.getElementById('cMinutes'),
    seconds: document.getElementById('cSeconds'),
  };

  if (!start || isNaN(start)) {
    Object.values(els).forEach(el => el.textContent = '—');
    return;
  }

  const pad = n => String(n).padStart(2, '0');

  function tick() {
    const now = new Date();
    let y = now.getFullYear() - start.getFullYear();
    let m = now.getMonth() - start.getMonth();
    let d = now.getDate() - start.getDate();
    let h = now.getHours() - start.getHours();
    let mi = now.getMinutes() - start.getMinutes();
    let s = now.getSeconds() - start.getSeconds();

    if (s < 0) { s += 60; mi--; }
    if (mi < 0) { mi += 60; h--; }
    if (h < 0) { h += 24; d--; }
    if (d < 0) {
      m--;
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      d += prevMonth.getDate();
    }
    if (m < 0) { m += 12; y--; }

    els.years.textContent = y;
    els.months.textContent = pad(m);
    els.days.textContent = pad(d);
    els.hours.textContent = pad(h);
    els.minutes.textContent = pad(mi);
    els.seconds.textContent = pad(s);
  }

  tick();
  setInterval(tick, 1000);
}
