# Como criar o servidor do robô — Lunares Pilates

Um “servidor robô” é só um computador na nuvem, ligado 24h,
rodando o bot em Node.js. Não é o seu PC e não é o Netlify.

## O que você precisa

- Um VPS: Oracle Always Free (grátis), DigitalOcean, Hetzner ou Contabo
- Ubuntu 22.04 ou 24.04
- Mínimo 1 GB de RAM — recomendado 2 GB, por causa do Chromium
- O código do bot (esta pasta) no GitHub ou enviado por `scp`
- O celular do estúdio para escanear o QR uma vez

## Passo a passo — 15 minutos

### 1. Criar o servidor

No painel do provedor, crie uma instância:
- Imagem: Ubuntu 22.04
- Tamanho: 1 vCPU / 2 GB RAM
- Região: São Paulo, se tiver — fica mais rápido
- Anote o IP

Na Oracle (grátis): Compute → Instances → Create instance →
imagem Canonical Ubuntu 24.04, shape Ampere A1 ou E2.1.Micro,
e libere a porta 22 (SSH). Guarde a chave `.pem`.

### 2. Entrar no servidor

```bash
ssh root@IP_DO_SERVIDOR
# Oracle: ssh -i sua-chave.pem ubuntu@IP_DO_SERVIDOR
```

### 3. Rodar o script de instalação

O script `scripts/setup-vps.sh` já faz tudo: Node 20,
Chromium, git, PM2, dependências e subida do bot.

```bash
# Se o código já está no GitHub:
REPO_URL=https://github.com/AlexEngComp/whatsapp-lunares-pilates-bot.git bash setup-vps.sh

# Se ainda não subiu para o GitHub, envie a pasta primeiro:
# no seu computador:
scp -r whatsapp-lunares-pilates-bot root@IP_DO_SERVIDOR:/opt/
# no servidor:
cd /opt/whatsapp-lunares-pilates-bot
npm install
pm2 start ecosystem.config.js
pm2 save
```

### 4. Conectar o WhatsApp

```bash
pm2 logs lunares-pilates-bot
```

Aparece o QR Code no log. No celular do estúdio:
WhatsApp → Aparelhos conectados → Conectar um aparelho → escaneie.

Depois disso a sessão fica salva em `src/.wwebjs_auth`.
Não apague essa pasta, senão precisa escanear de novo.

### 5. Testar

De outro celular, mande `oi` para o número do estúdio e teste:
`1` agendar → tipo de aula → dia → horário → nome → `sim`.

## Manter no ar

```bash
pm2 status                  # está rodando?
pm2 logs lunares-pilates-bot # ver erros e o QR
pm2 restart lunares-pilates-bot
pm2 stop lunares-pilates-bot
```

O PM2 reinicia o bot sozinho se ele cair ou se o servidor reiniciar.

## Backup — não pule

Copie regularmente para o seu computador:

- `src/.wwebjs_auth/` — sessão do WhatsApp
- `src/appointments.json` — agendamentos

Sem eles, você perde a conexão e a agenda.

## Se não quiser gerenciar servidor

Use Railway ou Render como Background Worker (veja `DEPLOY.md`).
É mais fácil, mas o plano grátis dorme — para o estúdio em
produção, o piso é US$ 5/mês no Railway ou US$ 7/mês no Render.
