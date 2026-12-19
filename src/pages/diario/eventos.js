/* Cliques, teclado, digitação e exportação. */

document.addEventListener('click', ev => {
    const b = ev.target.closest('button,li[data-id]'); if (!b) return;
    if (b.id === 'new' || b.id === 'new2') return create();
    if (b.dataset.f) { filter = b.dataset.f; renderChips(); renderList(); return }
    if (b.dataset.id) return abrirEntrada(b.dataset.id);
    if (b.id === 'del' && sel) {
        const e = entries[sel]; lastDel = e; delete entries[sel]; const id = sel; sel = null; renderAll(); write(id);
        toast('Entrada excluída', () => { entries[lastDel.id] = lastDel; sel = lastDel.id; renderAll(); write(lastDel.id) });
    }
    if (b.id === 'copy' && sel) {
        navigator.clipboard.writeText(asText(entries[sel])).then(() => toast('Copiado'), () => toast('Não foi possível copiar'));
    }
});
document.addEventListener('keydown', ev => { const li = ev.target.closest?.('li[data-id]'); if (li && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); abrirEntrada(li.dataset.id) } });
$('q').addEventListener('input', ev => { q = ev.target.value; renderList() });
$('ed').addEventListener('input', ev => {
    const e = entries[sel]; if (!e) return; const el = ev.target, f = el.id;
    if (f === 'tags') e.tags = el.value.split(',').map(s => s.trim()).filter(Boolean);
    else if (['title', 'date', 'type', 'body', 'next', 'refs'].includes(f)) { if (f === 'date' && !el.value) return; e[f] = el.value }
    else return;
    e.updated = Date.now(); mostrarStatus('Editando…');
    renderList(); if (f === 'date') renderStats();
    queue(e.id);
});
addEventListener('claude:export', ev => ev.detail.setRows('#list', sorted().map(e => ({ 'Data': e.date, 'Tipo': (T[e.type] || TYPES[0]).n, 'Título': e.title, 'Etiquetas': (e.tags || []).join(', '), 'Anotações': e.body, 'Próximos passos': e.next, 'Referências': e.refs }))));
