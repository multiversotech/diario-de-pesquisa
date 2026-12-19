/* Ações da página: desenhar tudo, criar, abrir e copiar. */

function renderAll() { renderChips(); renderList(); renderStats(); renderEditor() }

function create() {
    const id = uid(), now = Date.now();
    entries[id] = { id, date: ymd(new Date()), title: '', type: 'leitura', tags: [], body: '', next: '', refs: '', created: now, updated: now };
    sel = id; filter = 'todos'; q = ''; $('q').value = '';
    renderAll(); write(id); $('title')?.focus();
}
function abrirEntrada(id) { sel = id; renderList(); renderEditor(); if (innerWidth <= 820) $('ed').scrollIntoView({ block: 'start' }) }

function asText(e) {
    const t = T[e.type] || TYPES[0];
    return `# ${e.title || 'Sem título'}\n${fmt(e.date)} · ${t.n}${(e.tags || []).length ? ' · ' + e.tags.join(', ') : ''}\n\n${e.body || ''}\n${e.next ? '\n## Próximos passos\n' + e.next + '\n' : ''}${e.refs ? '\n## Referências\n' + e.refs + '\n' : ''}`;
}
