// Registros bibliográficos, montados a partir de dados/registros-bibliograficos.json.
const { atualizadoEm, situacao, entrada, bases, funil, decisoes, prioridades } = window.DIARIO.registros;

$("#atualizado").textContent = `Atualizado em ${dataLonga(atualizadoEm)}.`;
$("#situacao").textContent = situacao;
$("#entrada-link").href = linkEntrada(entrada);

const somar = (lista) => lista.reduce((soma, i) => soma + i.n, 0);
const porcento = (n, total) => `${((n / total) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

const achados = somar(bases);
$("#total-bases").textContent = `${numero(achados)} registros`;
$("#bases").innerHTML = bases
  .map((b) => `<li><span>${escapar(b.nome)}</span><b>${numero(b.n)}</b><div class="medida" aria-hidden="true"><i style="width:${(b.n / achados) * 100}%"></i></div>${porcento(b.n, achados)} do total</li>`)
  .join("");

// Entre uma etapa e outra, o que saiu.
const saidas = (f) =>
  f.saem ? `<p class="saem">${f.saem.map((s) => `<span><b>−${numero(s.n)}</b> ${escapar(s.nome)}</span>`).join("")}</p>` : "";
const maior = Math.max(...funil.map((f) => f.n));
$("#funil").innerHTML = funil
  .map((f) => `<li><span>${escapar(f.nome)}</span><div><div class="barra" style="width:${(f.n / maior) * 100}%"></div></div><b>${numero(f.n)}</b>${saidas(f)}</li>`)
  .join("");

const triados = somar(decisoes);
$("#composicao").innerHTML = `<h2>Decisão nos ${numero(triados)} registros triados</h2>
  <div class="faixa" aria-hidden="true">${decisoes
    .map((d) => `<i class="${d.cor}" style="flex:${d.n} 0 0" title="${escapar(d.nome)}: ${numero(d.n)}"></i>`)
    .join("")}</div>
  <ul class="decisoes">${decisoes
    .map((d) => `<li class="${d.cor} tom-${{ sim: "menta", talvez: "ambar", nao: "lilas" }[d.cor]}"><span>${escapar(d.nome)}</span><b>${numero(d.n)}</b>${porcento(d.n, triados)}</li>`)
    .join("")}</ul>`;

// Da leitura mais urgente para a menos urgente.
$("#prioridades").innerHTML = `<div class="bloco-topo"><h2>Prioridade de leitura</h2><span class="contagem">${numero(somar(prioridades))} artigos</span></div>
  <ul class="decisoes prioridades">${prioridades
    .map((p, i) => `<li class="${["tom-vermelho", "tom-laranja", "tom-amarelo"][i] || "tom-menta"}"><span>${escapar(p.nome)}</span><b>${numero(p.n)}</b>${i ? "" : "Leitura integral primeiro"}</li>`)
    .join("")}</ul>`;
