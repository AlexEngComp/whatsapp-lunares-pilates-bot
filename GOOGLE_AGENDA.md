# Vincular o robô com o Google Agenda

Quando ativado, cada agendamento confirmado no WhatsApp vira um
evento no Google Agenda, e ao cancelar o robô apaga o evento.
Sem a configuração, o robô continua funcionando só com o arquivo
`src/appointments.json` — nada quebra.

## 1. Criar a agenda

1. No Google Agenda (calendar.google.com), crie uma agenda
   chamada **Lunares Pilates** (ou use uma existente).
2. Em **Configurações da agenda**, copie o **ID da agenda**
   (parece um e-mail, ex.: `abc123@group.calendar.google.com`).
   Para a agenda principal, o ID é o seu e-mail do Google.

   **Não use `primary` como ID.** Com conta de serviço, `primary`
   é o calendário da própria conta de serviço, que ninguém vê —
   o evento é criado, mas não aparece na sua Agenda.

## 2. Criar a conta de serviço no Google Cloud

1. Vá em https://console.cloud.google.com e crie um projeto
   (ex.: `lunares-pilates`).
2. Em **APIs e serviços → Biblioteca**, ative a **Google Calendar API**.
3. Em **APIs e serviços → Credenciais → Criar credenciais →
   Conta de serviço**, crie uma (ex.: `lunares-bot`).
4. Na conta de serviço, vá em **Chaves → Adicionar chave →
   Criar nova chave → JSON** e baixe o arquivo.
5. Anote o e-mail da conta de serviço
   (parece `lunares-bot@lunares-pilates.iam.gserviceaccount.com`).

## 3. Dar acesso à agenda

No Google Agenda, em **Configurações da agenda →
Compartilhar com pessoas específicas**, adicione o e-mail da
conta de serviço com a permissão **Fazer alterações nos eventos**.

Sem esse passo, o robô não consegue criar eventos
(erro 404 / acesso negado).

## 4. Ligar no robô (Windows)

1. Renomeie o arquivo JSON baixado para
   `google-service-account.json` e coloque na raiz do projeto
   (na mesma pasta do `package.json`).
   **Nunca envie esse arquivo para o GitHub nem compartilhe:**
   ele dá acesso à agenda. O `.gitignore` já o protege.
2. No Prompt de Comando, antes de ligar o robô, defina a agenda:
   ```cmd
   set GOOGLE_CALENDAR_ID=COLE_O_ID_DA_AGENDA_AQUI
   set PUPPETEER_EXECUTABLE_PATH=C:\Users\alex_\.cache\puppeteer\chrome\win64-159.0.8154.59\chrome-win64\chrome.exe
   npm start
   ```
   Para deixar fixo, crie um arquivo `.env` na raiz do projeto
   (copie o `.env.example`) com essas duas linhas, sem `set `.
3. Teste: agende uma aula pelo WhatsApp e confira se o evento
   apareceu no Google Agenda. Cancele e confira se sumiu.

## Se der erro

- **404 / Not Found:** a agenda não foi compartilhada com a
  conta de serviço, ou o ID está errado.
- **403 / acesso negado:** a conta de serviço só tem leitura;
  dê **Fazer alterações nos eventos**.
- **Arquivo de credencial não encontrado:** o JSON precisa
  estar na raiz do projeto com o nome exato
  `google-service-account.json`, ou aponte
  `GOOGLE_SERVICE_ACCOUNT_FILE` para o caminho dele.
