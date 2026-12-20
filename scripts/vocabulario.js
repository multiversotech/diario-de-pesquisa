// Vocabulário controlado dos metadados (docs/metadados.md) e seus nomes no site.
module.exports = {
  categorias: {
    SCIENTIFIC: "Estruturação científica",
    LITERATURE: "Revisão bibliográfica",
    METHODOLOGY: "Metodologia",
    ARCHITECTURE: "Arquitetura",
    DATA: "Dados",
    FEATURES: "Características",
    UEBA: "UEBA",
    ML: "Aprendizado de máquina",
    RISK: "Risco",
    ALERTING: "Alertas",
    XAI: "Explicabilidade",
    EXPERIMENT: "Experimentos",
    EVALUATION: "Avaliação",
    ENGINEERING: "Engenharia",
    DOCUMENTATION: "Documentação",
    MANAGEMENT: "Gestão",
    WRITING: "Escrita científica",
  },
  // Cor dos cards, pela primeira categoria da entrada.
  tons: {
    rosa: ["SCIENTIFIC", "METHODOLOGY", "MANAGEMENT"],
    lilas: ["LITERATURE", "WRITING", "DOCUMENTATION", "ARCHITECTURE", "FEATURES", "UEBA", "ML", "RISK", "ALERTING", "XAI", "ENGINEERING"],
    ambar: ["DATA", "EXPERIMENT", "EVALUATION"],
  },
  // Situação de leitura dos artigos.
  situacoes: {
    "para ler": "Para ler",
    lendo: "Lendo",
    lido: "Lido",
  },
  status: {
    PLANNED: "Planejado",
    IN_PROGRESS: "Em andamento",
    COMPLETED: "Concluído",
    BLOCKED: "Bloqueado",
    UNDER_REVIEW: "Em revisão",
    DEFERRED: "Adiado",
    DISCARDED: "Descartado",
  },
};
