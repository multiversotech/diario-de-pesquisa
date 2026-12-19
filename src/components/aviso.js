/* Aviso temporário, com opção de desfazer. */

function toast(msg, undo) {
    document.querySelector('.toast')?.remove(); clearTimeout(toastT);
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span></span>${undo ? '<button>Desfazer</button>' : ''}`; t.firstChild.textContent = msg;
    if (undo) t.querySelector('button').onclick = () => { undo(); t.remove() };
    document.body.append(t); toastT = setTimeout(() => t.remove(), 6000);
}
