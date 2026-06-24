/* ════════════════════════════════════════════════════════════════════
   script.js — Vestibular UEPG · Concorrência por Curso
   Todos os dados lidos diretamente do array `database` (database.js).
   Nenhum dado hardcoded aqui — basta atualizar o database.js.
════════════════════════════════════════════════════════════════════ */
"use strict";

/* ── COR POR CURSO ─────────────────────────────────────────────── */
const COR_CURSO = {
  "Odontologia":                  "#e11d48",
  "Educação Física - Bacharelado":"#d97706",
  "Engenharia de Software":       "#16a34a",
  "Zootecnia":                    "#7c3aed",
};

function corCurso(nome) {
  return COR_CURSO[nome] || "#6c757d";
}

/* ── LISTAS DERIVADAS DO DATABASE ─────────────────────────────── */
const ANOS   = [...new Set(database.map(r => r.ano))].sort((a,b)=>a-b);
const CURSOS = [...new Set(database.map(r => r.curso))].sort();

/* ── COTAS: cor, rótulo e campos de candidatos/vagas por categoria ──── */
const COTAS = {
  universal:           { label: "Universal",                cor: "#16a34a", candKey: "candidatosUniversal",           vagasKey: "vagasUniversal" },
  escolaPublica:       { label: "Escola Pública",            cor: "#2563eb", candKey: "candidatosEscolaPublica",       vagasKey: "vagasEscolaPublica" },
  negros:              { label: "Negros",                   cor: "#d97706", candKey: "candidatosNegros",              vagasKey: "vagasNegros" },
  negrosEscolaPublica: { label: "Negros em Escola Pública",  cor: "#9333ea", candKey: "candidatosNegrosEscolaPublica", vagasKey: "vagasNegrosEscolaPublica" },
  pcd:                 { label: "PCD",                       cor: "#db2777", candKey: "candidatosPCD",                 vagasKey: "vagasPCD" },
};
const CHAVES_COTA = Object.keys(COTAS);

/* ════════════════════════════════════════════════════════════════════
   GRÁFICO
   Eixo X = anos (filtrados pelo seletor de ano inicial/final)
   Uma linha por categoria de cota (Universal, Escola Pública, Negros,
   Negros em Escola Pública, PCD)
   Eixo Y = candidatos por vaga DENTRO de cada cota
   Curso filtrado = cota daquele curso; sem filtro = soma de todos os
   cursos (candidatos da cota / vagas da cota, somados antes da divisão)
════════════════════════════════════════════════════════════════════ */
let chartInstance = null;

function buildChart(cursoFiltro, anoIni, anoFim) {
  const ctx = document.getElementById("lineChart").getContext("2d");

  // Anos no intervalo selecionado
  const anosVisiveis = ANOS.filter(a => a >= anoIni && a <= anoFim);

  // Registros considerados (curso específico ou todos, somados por ano)
  const registrosDoAno = ano => database.filter(r =>
    r.ano === ano && (!cursoFiltro || r.curso === cursoFiltro)
  );

  const datasets = CHAVES_COTA.map(chaveCota => {
    const { label, cor, candKey, vagasKey } = COTAS[chaveCota];
    const data = anosVisiveis.map(ano => {
      const regs = registrosDoAno(ano);
      if (!regs.length) return null;
      const totalCand  = regs.reduce((s, r) => s + r[candKey], 0);
      const totalVagas = regs.reduce((s, r) => s + r[vagasKey], 0);
      return totalVagas > 0 ? +(totalCand / totalVagas).toFixed(2) : 0;
    });
    return {
      label,
      data,
      borderColor: cor,
      backgroundColor: cor + "18",
      pointBackgroundColor: cor,
      pointBorderColor: "#fff",
      pointBorderWidth: 1.5,
      pointRadius: 5,
      pointHoverRadius: 8,
      borderWidth: 2.5,
      tension: 0.3,
      fill: false,
      spanGaps: false,
    };
  });

  if (chartInstance) chartInstance.destroy();

  const titulo = cursoFiltro
    ? `Candidatos por Vaga por Cota — ${cursoFiltro} (${anoIni}–${anoFim})`
    : `Candidatos por Vaga por Cota — Todos os Cursos (${anoIni}–${anoFim})`;

  chartInstance = new Chart(ctx, {
    type: "line",
    data: { labels: anosVisiveis, datasets },
    options: {
      responsive: true,
      interaction: { mode: "index", intersect: false },
      plugins: {
        title: {
          display: true,
          text: titulo,
          color: "#212529",
          font: { family: "'Inter', sans-serif", size: 14, weight: "700" },
          padding: { bottom: 18 },
        },
        legend: {
          display: true,
          position: "bottom",
          labels: {
            color: "#444",
            font: { family: "'Inter', sans-serif", size: 12 },
            boxWidth: 14,
            padding: 16,
          },
        },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y} cand./vaga`,
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Ano",
            color: "#6c757d",
            font: { size: 12, weight: "600" },
          },
          ticks: { color: "#6c757d" },
          grid:  { color: "#e9ecef" },
        },
        y: {
          title: {
            display: true,
            text: "Candidatos por Vaga",
            color: "#6c757d",
            font: { size: 12, weight: "600" },
          },
          ticks: { color: "#6c757d" },
          grid:  { color: "#e9ecef" },
          beginAtZero: true,
        },
      },
    },
  });
}

function initChart() {
  const selCurso  = document.getElementById("grafCurso");
  const selInicio = document.getElementById("grafAnoInicio");
  const selFim    = document.getElementById("grafAnoFim");

  // Preencher <select> de cursos dinamicamente a partir do database
  CURSOS.forEach(c => {
    const opt = document.createElement("option");
    opt.value = opt.textContent = c;
    selCurso.appendChild(opt);
  });

  // Preencher <select> de anos dinamicamente
  [selInicio, selFim].forEach((sel, idx) => {
    ANOS.forEach(a => {
      const opt = document.createElement("option");
      opt.value = opt.textContent = a;
      if (idx === 0 && a === ANOS[0])       opt.selected = true;
      if (idx === 1 && a === ANOS[ANOS.length-1]) opt.selected = true;
      sel.appendChild(opt);
    });
  });

  function atualizar() {
    let ini = parseInt(selInicio.value);
    let fim = parseInt(selFim.value);
    if (ini > fim) { fim = ini; selFim.value = ini; }
    buildChart(selCurso.value, ini, fim);
  }

  selCurso.addEventListener("change", atualizar);
  selInicio.addEventListener("change", atualizar);
  selFim.addEventListener("change", atualizar);

  atualizar(); // carga inicial
}

/* ════════════════════════════════════════════════════════════════════
   TABELA
   Campos: ano | curso | candidatos | vagas | candidatosPorVaga |
           notaMinima | salarioMedio
   Filtros: ano + curso
════════════════════════════════════════════════════════════════════ */
function brl(v) {
  return v.toLocaleString("pt-BR", {
    style: "currency", currency: "BRL", maximumFractionDigits: 2,
  });
}

function renderTabela(dados) {
  const tbody = document.getElementById("tbody");
  if (!dados.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-muted py-4">
          Nenhum registro encontrado para os filtros selecionados.
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = dados.map(r => {
    const cor = corCurso(r.curso);
    return `
    <tr>
      <td class="fw-semibold">${r.ano}</td>
      <td>
        <span class="badge-curso"
          style="background:${cor}18;color:${cor};border:1px solid ${cor}44">
          ${r.curso}
        </span>
      </td>
      <td class="text-end">${r.candidatos.toLocaleString("pt-BR")}</td>
      <td class="text-end">${r.vagas}</td>
      <td class="text-end"><strong>${r.candidatosPorVaga.toFixed(2)}</strong></td>
      <td class="text-end">${r.notaMinima.toLocaleString("pt-BR")}</td>
      <td class="text-end">${brl(r.salarioMedio)}</td>
    </tr>`;
  }).join("");
}

function initTabela() {
  const selAno   = document.getElementById("filtroAno");
  const selCurso = document.getElementById("filtroCurso");
  const btnLimp  = document.getElementById("btnLimpar");

  // Preencher filtros com valores do database
  ANOS.forEach(a => {
    const opt = document.createElement("option");
    opt.value = opt.textContent = a;
    selAno.appendChild(opt);
  });

  CURSOS.forEach(c => {
    const opt = document.createElement("option");
    opt.value = opt.textContent = c;
    selCurso.appendChild(opt);
  });

  function aplicar() {
    const ano   = selAno.value   ? parseInt(selAno.value) : null;
    const curso = selCurso.value || null;
    const filtrado = database.filter(r =>
      (!ano   || r.ano   === ano)  &&
      (!curso || r.curso === curso)
    );
    // Ordenar por ano asc, depois curso
    filtrado.sort((a,b) => a.ano - b.ano || a.curso.localeCompare(b.curso));
    renderTabela(filtrado);
  }

  selAno.addEventListener("change", aplicar);
  selCurso.addEventListener("change", aplicar);
  btnLimp.addEventListener("click", () => {
    selAno.value = selCurso.value = "";
    aplicar();
  });

  aplicar(); // carga inicial — mostra todos
}

/* ── INIT ── */
document.addEventListener("DOMContentLoaded", () => {
  initChart();
  initTabela();
});
