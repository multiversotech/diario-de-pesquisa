/* Recuperação de rascunho e inicialização. Deve ser o último script. */

/* ---------- reload safety ---------- */
let draft = null;
hot?.snapshot(() => ({ sel, draft: sel && entries[sel] ? entries[sel] : null }));
function applyDraft() {
    if (!draft) return; const cur = entries[draft.id];
    if (!cur || (draft.updated || 0) > (cur.updated || 0)) { entries[draft.id] = draft; write(draft.id) }
    draft = null;
}

/* ---------- boot ---------- */
function start(d) {
    if (d?.sel) sel = d.sel; draft = d?.draft || null;
    renderAll();
    const giveUp = setTimeout(() => { if (mode === 'loading') local('Não consegui falar com o servidor; por enquanto as entradas ficam só neste navegador.') }, 10000);
    (async () => {
        try {
            const [dbx, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
            const id = dbx && user ? await user.id() : null;
            if (!dbx || !id) { clearTimeout(giveUp); return local('Abra pelo claude.ai com sua conta para guardar o diário na nuvem; por enquanto as entradas ficam só neste navegador.') }
            if (mode === 'local') return;
            db = dbx; col = db.collection('data/users/' + id + '/entries');
            col.onSnapshot(snap => {
                clearTimeout(giveUp);
                const first = mode === 'loading'; mode = 'cloud';
                const fresh = {}; snap.docs.forEach(s => { const v = s.data(); if (v && v.id && v.date) fresh[v.id] = { ...v } });
                const focused = document.activeElement?.closest?.('#ed');
                if (sel && entries[sel] && focused) fresh[sel] = entries[sel];
                for (const k in dirty) { if (entries[k]) fresh[k] = entries[k]; else delete fresh[k] }
                entries = fresh;
                if (first) { applyDraft(); if (sel && !entries[sel]) sel = null }
                renderChips(); renderList(); renderStats();
                if (first || !focused) renderEditor();
                $('foot').textContent = 'Seu diário fica salvo na sua conta Claude e é privado: só você o vê.';
            }, () => { clearTimeout(giveUp); if (mode === 'loading') local('Não consegui carregar da nuvem; por enquanto as entradas ficam só neste navegador.') });
        } catch { clearTimeout(giveUp); local('Não consegui carregar da nuvem; por enquanto as entradas ficam só neste navegador.') }
    })();
}
function local(msg) {
    if (mode !== 'loading') return;
    mode = 'local'; entries = lsLoad(); applyDraft(); if (sel && !entries[sel]) sel = null;
    renderAll(); $('foot').textContent = msg;
}
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
