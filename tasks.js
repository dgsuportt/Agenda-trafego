const TASK_RULES = {
  daily: [
    { name: "Verificação da Central", category: "Operação", time: "08:30" },
    { name: "Verificação de E-mails", category: "Comunicação", time: "09:00" },
    { name: "Alimentar Base", category: "Base", time: "10:00" },
    { name: "Atualizar os Extratos", category: "Extratos", time: "11:00" },
    { name: "Enviar o Resumo", category: "Resumo", time: "15:00" },
    { name: "Verificação WFM", category: "WFM", time: "16:00" },
    { name: "Ativo", category: "Operação", time: "17:00" }
  ],
  weekly: [
    { name: "Mandar os Extratos", weekday: "Seg", category: "Semanal", time: "09:30" },
    { name: "Revisar os Skills", weekday: "Sex", category: "Qualidade", time: "14:30" }
  ],
  monthly: [
    { name: "Extrato Faturamento", startDay: 1, endDay: 5, category: "Mensal", time: "10:00" },
    { name: "Raseam", startDay: 3, endDay: 3, category: "Mensal", time: "11:00" },
    { name: "Criar Escala", startDay: 10, endDay: 16, category: "Escala", time: "14:00" },
    { name: "Rodar Escala", startDay: 20, endDay: 20, category: "Escala", time: "09:00" },
    { name: "Virar Pasta", startDay: 20, endDay: 25, category: "Organização", time: "13:00" },
    { name: "Enviar OS", startDay: 20, endDay: 20, category: "OS", time: "15:00" },
    { name: "Montar OS", startDay: 10, endDay: 13, category: "OS", time: "10:30" }
  ]
};
