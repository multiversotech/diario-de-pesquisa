/* Gravação das entradas: conta Claude ou localStorage. */

const LS = 'diario-pesquisa-v1';
function lsLoad() { try { return JSON.parse(localStorage.getItem(LS) || '{}') } catch { return {} } }
function lsSave() { try { localStorage.setItem(LS, JSON.stringify(entries)) } catch { } }

async function write(id) {
    dirty[id] = 1;
    if (mode === 'local') { lsSave(); mostrarStatus('Salvo neste navegador'); return }
    if (!col) return;
    if (busy[id]) { again[id] = 1; return }
    busy[id] = 1; mostrarStatus('Salvando…');
    try {
        const e = entries[id];
        if (e) await col.doc(id).set(e); else await col.doc(id).delete();
        mostrarStatus('Salvo'); if (!again[id]) delete dirty[id];
    } catch (err) { mostrarStatus('Não foi possível salvar. Tente de novo em instantes.') }
    busy[id] = 0;
    if (again[id]) { again[id] = 0; write(id) }
}
function queue(id, ms = 700) { dirty[id] = 1; clearTimeout(timers[id]); timers[id] = setTimeout(() => write(id), ms) }
