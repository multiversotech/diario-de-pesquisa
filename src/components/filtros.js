/* Botões de filtro por tipo. */

function renderChips() {
    const all = [{ k: 'todos', n: 'Todas' }, ...TYPES];
    $('chips').innerHTML = all.map(t => `<button data-f="${t.k}" aria-pressed="${filter === t.k}">${t.k !== 'todos' ? `<span class="dot" style="background:${t.c};margin-right:6px"></span>` : ''}${t.n}</button>`).join('');
}
