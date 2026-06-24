# Concorrência no Vestibular UEPG (2016–2025)

Análise descritiva da concorrência no vestibular da **Universidade Estadual de Ponta Grossa (UEPG)**, com gráfico interativo, tabela de dados filtrável e respostas a questões de análise. Construído em **HTML + CSS + JavaScript puro**, sem necessidade de build ou servidor — basta abrir o `index.html` no navegador.

## Equipe

- 11 — Guilherme Godoy
- 01 — Antonio Wesley
- 24 — Pedro Nathan
- 27 — Natasha Alexandra

## Estrutura de arquivos

```
.
├── index.html      # Estrutura da página (cabeçalho, gráfico, tabela, Q&A)
├── style.css       # Estilos visuais (cores, layout, responsividade)
├── script.js       # Lógica do gráfico, da tabela e dos filtros
├── database.js     # Base de dados (array `database`) — única fonte de dados
└── README.md        # Este arquivo
```

> ⚠️ Os três arquivos `database.js`, `style.css` e `script.js` precisam estar na **mesma pasta** que o `index.html` para o projeto funcionar, pois são carregados via `<script>`/`<link>` com caminho relativo.

## Como executar

1. Baixe todos os arquivos para a mesma pasta.
2. Abra o `index.html` diretamente no navegador (duplo clique) — ou sirva a pasta com qualquer servidor estático (ex.: extensão *Live Server* do VS Code).
3. Não há dependências para instalar; Bootstrap e Chart.js são carregados via CDN (é necessário estar conectado à internet).

## Cursos analisados

- Odontologia
- Educação Física – Bacharelado
- Engenharia de Software
- Zootecnia

> Os cursos de Enfermagem e Turismo foram removidos da base de dados e de todas as análises a pedido do grupo.

## Fonte dos dados

`database.js` reúne, para cada curso e ano (2016 a 2025), os seguintes dados de base:

| Campo | Descrição |
|---|---|
| `ano` | Ano do processo seletivo |
| `instituicao` | Instituição (UEPG) |
| `curso` | Nome do curso |
| `candidatos` | Total de candidatos inscritos |
| `vagas` | Total de vagas oferecidas |
| `candidatosPorVaga` | Razão candidatos/vaga (concorrência geral) |
| `notaMinima` | Nota mínima de corte do processo seletivo |
| `salarioMedio` | Salário médio de referência da profissão (CAGED/MTE e Catho) |

Esses valores têm como referência declarada o CPS/UEPG (candidatos, vagas, notas) e CAGED/MTE e Catho (salário médio).

### Estimativa por cota (Lei 12.711/2012)

Como a base original não trazia o detalhamento de vagas e candidatos por modalidade de cota, cada registro também recebeu uma **estimativa** calculada a partir dos totais de `vagas` e `candidatos`, distribuída nas seguintes categorias:

- **Universal** (ampla concorrência)
- **Escola Pública**
- **Negros**
- **Negros em Escola Pública**
- **PCD** (Pessoas com Deficiência)

Para cada categoria existem os campos `vagas<Categoria>`, `candidatos<Categoria>` e `cpv<Categoria>` (candidatos por vaga já calculado para aquela cota). Essa distribuição segue, de forma aproximada, o modelo de reserva de vagas da Lei 12.711/2012, mas **não corresponde a números oficiais divulgados pela UEPG** — é uma simulação para fins didáticos, deixada documentada no topo do próprio `database.js`.

## Funcionalidades

### 1. Gráfico de linha — Candidatos por Vaga por Cota

- Uma linha para cada categoria de cota (Universal, Escola Pública, Negros, Negros em Escola Pública, PCD).
- Eixo X: anos (controlado pelos seletores **Ano inicial** / **Ano final**).
- Eixo Y: candidatos por vaga dentro de cada cota.
- Filtro de **Curso**: ao selecionar um curso, mostra apenas os dados dele; deixando em branco, soma candidatos e vagas de todos os cursos antes de calcular a razão (evita média de médias).

### 2. Tabela de dados

- Lista todos os registros (ano, curso, candidatos, vagas, candidatos/vaga, nota mínima, salário médio).
- Filtros independentes por **Ano** e por **Curso**, com botão para limpar os filtros.
- Cores diferentes por curso para facilitar a leitura visual.

### 3. Análise descritiva (Q&A)

Seção com 6 perguntas e respostas interpretando os dados (curso mais/menos concorrido, evolução de Odontologia, impacto da pandemia, relação entre nota mínima/salário e concorrência).

## Tecnologias utilizadas

- [Bootstrap 5.3](https://getbootstrap.com/) — layout e componentes de formulário
- [Chart.js 4.4](https://www.chartjs.org/) — gráfico de linha interativo
- Google Fonts (Inter) — tipografia
- JavaScript puro (sem frameworks) para manipulação do DOM e lógica de filtros

## Como atualizar os dados

Basta editar o array `database` em `database.js`. Como `script.js` deriva dinamicamente as listas de cursos e anos (`CURSOS`, `ANOS`) a partir do próprio banco, **não é necessário alterar nada em `script.js` ou `index.html`** ao adicionar um novo ano, curso ou registro — só é preciso manter os mesmos nomes de campo em cada objeto.
