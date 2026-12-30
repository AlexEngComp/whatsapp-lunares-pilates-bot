// Lunares Pilates — configuração do robô
// Edite aqui quando mudar horário, tipos de aula ou duração.
// Nada aqui é fixo no código do bot: tudo lê deste arquivo.

module.exports = {
  studio: {
    name: 'Lunares Pilates',
    // Segunda a sexta, 8h às 20h — informado pelo Alex em 08/12/2026
    days: [1, 2, 3, 4, 5], // 0=domingo, 1=segunda ... 5=sexta
    openHour: 8,
    closeHour: 20, // último horário de início: 19h, aula de 60 min
    timezone: 'America/Sao_Paulo',
  },

  // Duração padrão da aula. Troque para 50 se for o caso do estúdio.
  slotMinutes: 60,

  // Tipos de aula — CONFIRMAR com o estúdio:
  // hoje são placeholders. Ex.: Reformer, Mat, Solo, Avaliação inicial.
  classTypes: [
    { id: '1', name: 'Pilates Reformer', minutes: 60 },
    { id: '2', name: 'Pilates Mat', minutes: 60 },
    { id: '3', name: 'Avaliação inicial', minutes: 60 },
  ],

  // Quantas pessoas cabem no mesmo horário.
  // 1 = atendimento individual. Aumente se for turma.
  capacityPerSlot: 1,

  messages: {
    welcome:
      '🌙 *LUNARES PILATES* 🌙\n' +
      '━━━━━━━━━━━━━━━━\n' +
      'Olá! Seja bem-vindo(a) 😊\n' +
      '🕗 Segunda a sexta, das 8h às 20h\n\n' +
      '👇 *O que você quer fazer?*\n\n' +
      '1️⃣  *Agendar uma aula*\n' +
      '2️⃣  *Ver meus agendamentos*\n' +
      '3️⃣  *Cancelar um agendamento*\n' +
      '4️⃣  *Horários e informações*\n' +
      '5️⃣  *Falar com uma atendente*\n\n' +
      '━━━━━━━━━━━━━━━━\n' +
      '✍️ Digite só o *número* da opção.\n' +
      'Para voltar aqui, digite *menu*.',
  },
};
