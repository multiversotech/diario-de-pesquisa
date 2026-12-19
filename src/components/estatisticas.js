/* Números do topo e mapa de calor. */

function renderStats() {
    const days = {}; Object.values(entries).forEach(e => days[e.date] = (days[e.date] || 0) + 1);
    const now = new Date(); now.setHours(0, 0, 0, 0);
    let d = new Date(now), streak = 0;
    if (!days[ymd(d)]) d.setDate(d.getDate() - 1);
    while (days[ymd(d)]) { streak++; d.setDate(d.getDate() - 1) }
    const wk = new Date(now); wk.setDate(wk.getDate() - ((wk.getDay() + 6) % 7));
    const week = Object.values(entries).filter(e => parse(e.date) >= wk).length;
    $('sStreak').textContent = streak; $('sWeek').textContent = week; $('sAll').textContent = Object.keys(entries).length;
    const start = new Date(now); start.setDate(start.getDate() - (25 * 7) - ((start.getDay() + 6) % 7));
    let h = ''; const c = new Date(start);
    while (c <= now) { const k = ymd(c), n = days[k] || 0; h += `<i data-n="${Math.min(n, 4)}" title="${esc(fmt(k))}: ${n} entrada${n === 1 ? '' : 's'}"${k === ymd(now) ? ' class="today"' : ''}></i>`; c.setDate(c.getDate() + 1) }
    $('heat').innerHTML = h;
    $('hFrom').textContent = start.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
}
