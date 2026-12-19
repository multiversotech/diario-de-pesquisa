/* Lista de entradas, com busca e filtro aplicados. */

function sorted() { return Object.values(entries).sort((a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0)) }
function visible() {
    const s = q.trim().toLowerCase();
    return sorted().filter(e => (filter === 'todos' || e.type === filter) && (!s || [e.title, e.body, e.next, e.refs, (e.tags || []).join(' ')].join(' ').toLowerCase().includes(s)));
}

function renderList() {
    const v = visible();
    $('list').innerHTML = v.length ? v.map(e => {
        const t = T[e.type] || TYPES[0]; return `<li tabindex="0" data-id="${esc(e.id)}" aria-current="${e.id === sel}">
  <span class="d"><span class="dot" style="background:${t.c}"></span>${esc(fmt(e.date))} · ${t.n}</span>
  <span class="t">${esc(e.title || 'Sem título')}</span>
  <span class="x">${esc((e.body || '').slice(0, 160))}</span></li>`
    }).join('')
        : `<li class="empty" style="cursor:default">${Object.keys(entries).length ? 'Nada encontrado com esse filtro.' : 'Ainda não há entradas.'}</li>`;
}
