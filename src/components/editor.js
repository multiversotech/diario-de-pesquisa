/* Editor da entrada e tela de boas-vindas. */

function renderEditor() {
    const e = entries[sel];
    if (!e) {
        $('ed').innerHTML = `<div class="hello">
   <svg viewBox="0 0 240 170" aria-hidden="true">
    <ellipse cx="124" cy="160" rx="96" ry="8" fill="currentColor" opacity=".08"/>
    <rect x="34" y="22" width="166" height="128" rx="10" fill="#12305a"/>
    <rect x="44" y="18" width="150" height="126" rx="6" fill="#fff" stroke="#dfe4ee"/>
    <line x1="119" y1="18" x2="119" y2="144" stroke="#c9d3e6" stroke-width="2"/>
    ${[40, 56, 72, 88, 104, 120].map(y => `<line x1="56" y1="${y}" x2="108" y2="${y}" stroke="#d6deec"/><line x1="130" y1="${y}" x2="182" y2="${y}" stroke="#d6deec"/>`).join('')}
    <path d="M58 52q10-8 20 0t20 0" fill="none" stroke="#e0115f" stroke-width="3" stroke-linecap="round"/>
    <circle cx="150" cy="70" r="14" fill="none" stroke="#3b6fd1" stroke-width="3"/><path d="M160 80l12 12" stroke="#3b6fd1" stroke-width="4" stroke-linecap="round"/>
    <rect x="186" y="34" width="10" height="30" fill="#e0115f"/><path d="M186 64h10l-5-6z" fill="#fff"/>
    <g transform="rotate(35 196 110)"><rect x="190" y="70" width="12" height="70" rx="2" fill="#f0b429"/><path d="M190 140h12l-6 12z" fill="#f5d9a8"/><path d="M194 148h4l-2 4z" fill="#14213a"/><rect x="190" y="70" width="12" height="8" fill="#e0115f"/></g>
   </svg>
   <h2>${Object.keys(entries).length ? 'Escolha uma entrada' : 'Comece seu diário'}</h2>
   <p>${Object.keys(entries).length ? 'Abra uma entrada da lista ou crie a de hoje.' : 'Anote o que fez hoje na pesquisa: uma leitura, um teste, uma ideia solta. Uma linha já conta.'}</p>
   <button class="pri" id="new2">Escrever a entrada de hoje</button></div>`;
        return;
    }
    $('ed').innerHTML = `
  <label for="title" style="position:absolute;left:-9999px">Título</label>
  <input id="title" placeholder="O que aconteceu hoje?" value="${esc(e.title)}">
  <div class="row">
   <div><label for="date">Data</label><input id="date" type="date" value="${esc(e.date)}"></div>
   <div><label for="type">Tipo</label><select id="type">${TYPES.map(t => `<option value="${t.k}"${t.k === e.type ? ' selected' : ''}>${t.n}</option>`).join('')}</select></div>
  </div>
  <label for="tags">Etiquetas (separe por vírgula)</label>
  <input id="tags" placeholder="capítulo 2, revisão, entrevista" value="${esc((e.tags || []).join(', '))}">
  <label for="body">Anotações</label>
  <textarea id="body" placeholder="O que fiz, o que observei, o que me surpreendeu…">${esc(e.body)}</textarea>
  <label for="next">Próximos passos</label>
  <textarea id="next" rows="3" placeholder="O que fazer amanhã">${esc(e.next)}</textarea>
  <label for="refs">Referências e links</label>
  <textarea id="refs" rows="2" placeholder="Autor (ano). Título. DOI ou link">${esc(e.refs)}</textarea>
  <div class="bar"><span id="status" aria-live="polite"></span>
   <span class="r"><button id="copy">Copiar como texto</button><button id="del">Excluir</button></span></div>`;
}

function mostrarStatus(s) { const el = $('status'); if (el) el.textContent = s }
