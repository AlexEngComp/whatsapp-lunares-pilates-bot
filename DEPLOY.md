# Colocar o Lunares Pilates em produção

## Primeiro: o que NÃO funciona

- **Netlify não serve para este bot.** Ele é para sites estáticos/serverless.
  O bot precisa ficar ligado 24h, manter a sessão do WhatsApp
  (`src/.wwebjs_auth`) e o arquivo de agendamentos. No Netlify ele
  morreria a cada requisição e pediria QR de novo.
- **Não rode no seu computador pessoal.** Quando ele desligar ou
  dormir, o robô para de responder.

## Opção A — VPS (recomendada para a versão com QR Code)

A mais barata e estável para este protótipo. Ex.: DigitalOcean,
Hetzner ou Contabo, a partir de ~US$ 5/mês, Ubuntu 22.04.

```bash
# 1. No servidor
sudo apt update && sudo apt install -y nodejs npm git chromium-browser
git clone <seu-repositorio> /opt/lunares-pilates-bot
cd /opt/lunares-pilates-bot
npm install

# 2. Rode com PM2 (reinicia sozinho se cair)
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup   # siga o comando que ele mostrar

# 3. Escaneie o QR
pm2 logs lunares-pilates-bot
# aparece o QR no log — escaneie com o WhatsApp do estúdio
# Depois disso, a sessão fica salva e não precisa escanear de novo
```

Backup: copie `src/.wwebjs_auth` e `src/appointments.json`
regularmente. Sem eles, perde a sessão e os agendamentos.

## Opção B — Render / Railway (sem gerenciar servidor)

1. Suba o projeto para o GitHub (AlexEngComp)
2. No Render, crie um **Background Worker** (não Web Service)
3. Build: `npm install` / Start: `node src/index.js`
4. Adicione um **Persistent Disk** de 1 GB em
   `src/.wwebjs_auth` — sem ele, cada deploy pede QR de novo
5. Veja o QR nos logs do Render e escaneie

Atenção: plano gratuito dorme e derruba o bot. Use pelo menos o
plano Starter pago.

Ou use o `Dockerfile` incluído: `docker build -t lunares-bot .`
e rode com volume persistente para `/app/src/.wwebjs_auth`.

## Opção C — API oficial da Meta (recomendada para o estúdio em produção)

É o caminho certo para negócio: sem QR, sem risco de bloqueio do
número, e com número comercial verificado.

1. Crie uma conta no **Meta Business** e um app em
   developers.facebook.com → produto **WhatsApp**
2. Pegue: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`
   e crie um `WHATSAPP_VERIFY_TOKEN`
3. Suba o bot como servidor web com webhook (o fluxo de
   agendamento é o mesmo, só muda a camada de envio/recebimento)
4. Configure o webhook no painel da Meta apontando para o seu
   servidor (precisa de HTTPS e URL pública)
5. Teste com o número de teste da Meta, depois migre o número
   do estúdio

Custo: a Meta cobra por conversa (primeiras 1.000 conversas/mês
são gratuitas, na faixa atual). Confirme o preço no painel antes
de migrar o número principal.

## Checklist antes de ir ao ar

- [ ] Confirmar tipos de aula, duração e vagas por horário em `src/config.js`
- [ ] Testar o fluxo completo com 2 celulares: agendar, ver, cancelar
- [ ] Testar 2 pessoas no mesmo horário — só 1 deve confirmar
- [ ] Deixar um número de atendente humano na opção 5
- [ ] Fazer backup de `.wwebjs_auth` e `appointments.json`
- [ ] Avisar as clientes que o agendamento agora é pelo WhatsApp
