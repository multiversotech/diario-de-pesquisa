# 1. Metadados dos registros de pesquisa

Com o objetivo de assegurar a padronização, a organização, a rastreabilidade e a recuperação das informações produzidas ao longo da pesquisa, será adotado um conjunto de metadados associado aos registros das atividades desenvolvidas.

Essa estrutura permitirá identificar a autoria e a responsabilidade pelos registros, classificar as atividades, acompanhar seu estado de desenvolvimento, vincular evidências e marcos da pesquisa e facilitar a recuperação das informações.

### 1.1. Estrutura dos metadados

| Metadado | Campo | Tipo | Preenchimento |
|---|---|---|---|
| Identificador | `id` | Texto | Obrigatório |
| Data | `date` | Data | Obrigatório |
| Autoria | `author` | Texto | Obrigatório |
| Revisado por | `reviewed_by` | Lista | Condicional |
| Categorias | `categories` | Lista controlada | Obrigatório |
| Status | `status` | Valor controlado | Obrigatório |
| Evidências | `evidence` | Lista | Condicional |
| Tags | `tags` | Lista livre | Opcional |
| Marcos da pesquisa | `milestones` | Lista controlada | Condicional |

### 1.2. Identificação e responsabilidade

| Campo | Descrição |
|---|---|
| `id` | Identificador único e permanente do registro. |
| `date` | Data de referência do registro, no formato ISO 8601 (`AAAA-MM-DD`). |
| `author` | Identificação da pessoa responsável pela autoria do registro. |
| `reviewed_by` | Identificação das pessoas que efetivamente realizaram a revisão científica, metodológica ou técnica do registro, quando aplicável. |

Os identificadores deverão ser únicos e permanentes, permitindo a referência inequívoca aos registros produzidos durante a pesquisa.

O campo `reviewed_by` deverá permanecer vazio enquanto o registro não tiver sido revisado.

#### Convenção de identificadores

Os identificadores deverão seguir uma convenção única,
independentemente da natureza, categoria ou formato do
registro ou artefato produzido durante a pesquisa.

Formato:

`<TIPO>-<AAAA-MM-DD>-<SEQUENCIAL>`

Exemplos:

- `PIC-2026-12-14-001`
- `PIC-2026-12-14-002`
- `PIC-2026-12-14-003`
  
| Componente | Descrição |
|---|---|
| `PIC` | Prefixo de identificação do projeto de iniciação científica. |
| `AAAA-MM-DD` | Data de criação do registro ou artefato. |
| `NNN` | Número sequencial de três dígitos, único no projeto para a data de criação. |

Os identificadores deverão ser:

- Únicos em todo o repositório;
- Permanentes após sua atribuição;
- Independentes do nome e da localização do arquivo;
- Independentes das categorias e dos status associados;
- Preservados em revisões, atualizações e reorganizações;
- Não reutilizáveis, mesmo após a exclusão ou descarte
  de um registro ou artefato.

A alteração da natureza, do conteúdo, da classificação
ou da localização de um artefato não deverá implicar
a alteração de seu identificador.

### 1.3. Classificação das atividades

Para facilitar a identificação, a organização e a recuperação das informações, as atividades poderão ser classificadas conforme as seguintes categorias:

| Categoria | Descrição |
|---|---|
| `SCIENTIFIC` | Estruturação científica, perguntas de pesquisa, hipóteses e objetivos. |
| `LITERATURE` | Revisão bibliográfica e fundamentação teórica. |
| `METHODOLOGY` | Definição e revisão dos procedimentos metodológicos. |
| `ARCHITECTURE` | Definição e evolução da arquitetura proposta. |
| `DATA` | Aquisição, inspeção, tratamento e análise dos dados. |
| `FEATURES` | Engenharia e seleção de características. |
| `UEBA` | Modelagem comportamental de usuários e entidades. |
| `ML` | Implementação, treinamento e avaliação dos modelos. |
| `RISK` | Integração de detectores e agregação temporal de risco. |
| `ALERTING` | Detecção precoce, priorização e agrupamento de alertas. |
| `XAI` | Inteligência artificial explicável. |
| `EXPERIMENT` | Planejamento e execução de experimentos. |
| `EVALUATION` | Avaliação experimental e análise estatística. |
| `ENGINEERING` | Desenvolvimento, testes e infraestrutura computacional. |
| `DOCUMENTATION` | Produção e manutenção da documentação. |
| `MANAGEMENT` | Planejamento, cronograma e acompanhamento da pesquisa. |
| `WRITING` | Produção de relatórios e artigos científicos. |

Um registro ou atividade poderá possuir múltiplas categorias, conforme a natureza e o contexto das informações registradas.

As categorias constituem um vocabulário controlado, podendo ser revisadas ou ampliadas conforme a evolução da pesquisa.

### 1.4. Classificação do status das atividades

Para acompanhar o estado de desenvolvimento das atividades, serão utilizados os seguintes status:

| Status | Descrição |
|---|---|
| `PLANNED` | Atividade planejada. |
| `IN_PROGRESS` | Atividade em desenvolvimento. |
| `COMPLETED` | Atividade concluída. |
| `BLOCKED` | Atividade impedida por uma dependência ou limitação. |
| `UNDER_REVIEW` | Atividade ou resultado em revisão. |
| `DEFERRED` | Atividade adiada. |
| `DISCARDED` | Atividade ou abordagem descartada. |

O status deverá representar a situação da atividade na data do registro.

As alterações de status deverão ser documentadas de forma a preservar o histórico de desenvolvimento das atividades, evitando a sobrescrita de informações históricas.

### 1.5. Classificação das evidências

As evidências correspondem aos artefatos científicos, metodológicos, técnicos ou documentais que sustentam as atividades, decisões e resultados registrados durante a pesquisa.

| Tipo | Descrição |
|---|---|
| `DOCUMENT` | Documento científico, metodológico ou técnico. |
| `CODE` | Código-fonte desenvolvido. |
| `COMMIT` | Registro de alteração no controle de versão. |
| `NOTEBOOK` | Notebook de análise ou experimentação. |
| `DATASET` | Base de dados ou subconjunto utilizado. |
| `CONFIG` | Configuração ou parametrização experimental. |
| `MODEL` | Modelo treinado ou artefato de aprendizado de máquina. |
| `METRIC` | Métrica ou resultado quantitativo. |
| `FIGURE` | Gráfico, diagrama ou representação visual. |
| `TABLE` | Tabela de resultados ou análise. |
| `LOG` | Registro de execução computacional. |
| `REFERENCE` | Referência bibliográfica. |
| `REPORT` | Relatório científico ou técnico. |

Um registro ou atividade poderá possuir múltiplas evidências associadas.

As evidências poderão ser referenciadas por meio de:

- Caminhos relativos ao repositório;
- Identificadores de documentos ou artefatos;
- Hashes de commits;
- Referências bibliográficas;
- DOI (Digital Object Identifier);
- Links para recursos externos.

Sempre que possível, as referências deverão permitir a localização e a identificação inequívoca das evidências produzidas ou utilizadas.

### 1.6. Tags

As tags correspondem a palavras-chave complementares utilizadas para facilitar a identificação, a busca e a recuperação de informações específicas.

Diferentemente das categorias, as tags não estarão restritas a um vocabulário controlado e poderão ser adicionadas conforme a evolução da pesquisa.

#### Padronização das tags

- Utilizar letras minúsculas;
- Utilizar hífen para separar palavras (`kebab-case`);
- Evitar duplicidade de termos e sinônimos desnecessários;
- Priorizar termos específicos e representativos do conteúdo;
- Manter consistência terminológica entre os registros.

#### Exemplos de tags

| Categoria | Exemplos de tags |
|---|---|
| `SCIENTIFIC` | `research-design`, `research-question`, `hypothesis` |
| `LITERATURE` | `literature-review`, `state-of-the-art` |
| `METHODOLOGY` | `experimental-protocol`, `sliding-window`, `rolling-window` |
| `ARCHITECTURE` | `early-fusion`, `pipeline`, `risk-engine` |
| `DATA` | `lanl`, `cert-r4-2`, `preprocessing` |
| `FEATURES` | `feature-engineering`, `feature-selection` |
| `UEBA` | `behavioral-profile`, `peer-group`, `behavioral-anomaly` |
| `ML` | `isolation-forest`, `lstm-autoencoder`, `lof`, `xgboost` |
| `RISK` | `risk-trajectory`, `score-normalization`, `temporal-aggregation` |
| `ALERTING` | `early-detection`, `alert-prioritization`, `alert-budget` |
| `XAI` | `shap`, `local-explanation`, `explainability` |
| `EXPERIMENT` | `baseline`, `ablation`, `sensitivity-analysis` |
| `EVALUATION` | `lead-time`, `precision`, `recall`, `generalization` |
| `ENGINEERING` | `git`, `testing`, `infrastructure` |
| `DOCUMENTATION` | `research-diary`, `technical-documentation` |
| `MANAGEMENT` | `milestone`, `schedule`, `monthly-report` |
| `WRITING` | `scientific-paper`, `scientific-report` |

Os exemplos apresentados não constituem uma lista restritiva de tags.

### 1.8. Regras de preenchimento e atualização

Os metadados deverão ser preenchidos conforme a natureza e a finalidade de cada registro, observando as seguintes diretrizes:

- Os campos obrigatórios deverão ser preenchidos em todos os registros aos quais se aplicam;
- Os campos condicionais deverão ser preenchidos quando aplicáveis;
- Os campos opcionais poderão permanecer vazios;
- Os identificadores deverão ser únicos e permanentes;
- As categorias e os status deverão respeitar os vocabulários controlados estabelecidos;
- As evidências deverão possuir referências que permitam sua localização;
- A identificação dos revisores deverá ocorrer somente após a realização efetiva da revisão;
- As informações históricas deverão ser preservadas;
- Os metadados poderão ser revisados ou ampliados conforme a evolução da pesquisa, desde que as alterações sejam devidamente documentadas.

Quando um registro contemplar múltiplas atividades, os metadados poderão ser definidos em dois níveis:

| Nível | Metadados |
|---|---|
| Registro | Identificador, data, autoria e revisão. |
| Atividade | Identificador, categorias, status, evidências, tags e marcos associados. |

Essa distinção permitirá representar adequadamente registros que contenham atividades com diferentes contextos, estados de desenvolvimento e evidências.

### 1.9. Representação dos metadados

Os metadados poderão ser representados por meio de YAML Front Matter nos arquivos Markdown do repositório, permitindo sua leitura humana e seu processamento automatizado.

Exemplo ilustrativo:

```yaml
---
id: DR-2026-12-10
date: 2026-12-10
author: Mariana Rodrigues Sena
reviewed_by: []
categories: [SCIENTIFIC, METHODOLOGY]
status: COMPLETED
evidence: []
tags: [research-design, research-question, hypothesis]
milestones: [M1]
---
```

A representação estruturada dos metadados poderá contribuir para a automatização de consultas, a geração de relatórios, o acompanhamento dos marcos e a recuperação das evidências científicas.

