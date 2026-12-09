#!/bin/bash
# Lunares Pilates — criar o servidor do robô (Ubuntu 22.04 / 24.04)
# Uso:
#   1. Crie um VPS (Oracle Always Free, DigitalOcean, Hetzner...)
#      Ubuntu 22.04 ou 24.04, mínimo 1 GB de RAM — recomendado 2 GB
#      por causa do Chromium do whatsapp-web.js.
#   2. Acesse por SSH: ssh root@IP_DO_SERVIDOR
#   3. Copie este script para o servidor e rode:
#      bash setup-vps.sh
#      ou, se já tiver o código no GitHub:
#      REPO_URL=https://github.com/AlexEngComp/whatsapp-lunares-pilates-bot.git bash setup-vps.sh
#
# O script NÃO conecta o WhatsApp sozinho — no final ele mostra
# o QR Code nos logs e você escaneia com o celular do estúdio.

set -e
REPO_URL="${REPO_URL:-}"
INSTALL_DIR="/opt/lunares-pilates-bot"

echo "=== 1. Atualizando o sistema ==="
apt-get update
apt-get upgrade -y

echo "=== 2. Instalando Node.js 20, git e Chromium ==="
apt-get install -y curl git ca-certificates gnupg
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs chromium-browser
node -v
npm -v

echo "=== 3. Instalando PM2 (mantém o robô ligado e reinicia se cair) ==="
npm install -g pm2

echo "=== 4. Baixando o código do robô ==="
if [ -n "$REPO_URL" ]; then
  if [ -d "$INSTALL_DIR/.git" ]; then
    cd "$INSTALL_DIR" && git pull
  else
    git clone "$REPO_URL" "$INSTALL_DIR"
    cd "$INSTALL_DIR"
  fi
else
  echo "REPO_URL não informado."
  echo "Envie a pasta do projeto para o servidor primeiro, ex.:"
  echo "  scp -r whatsapp-lunares-pilates-bot root@IP_DO_SERVIDOR:/opt/"
  echo "Depois rode novamente com REPO_URL ou entre na pasta e rode npm install."
  mkdir -p "$INSTALL_DIR"
  cd "$INSTALL_DIR"
  exit 0
fi

echo "=== 5. Instalando dependências ==="
npm install

echo "=== 6. Subindo o robô com PM2 ==="
pm2 start ecosystem.config.js || pm2 start src/index.js --name lunares-pilates-bot
pm2 save
pm2 startup || true

echo ""
echo "=== Pronto! ==="
echo "Veja o QR Code com:"
echo "  pm2 logs lunares-pilates-bot"
echo ""
echo "Escaneie com o WhatsApp do Lunares Pilates:"
echo "  WhatsApp > Aparelhos conectados > Conectar um aparelho"
echo ""
echo "Comandos úteis:"
echo "  pm2 status                  # ver se está rodando"
echo "  pm2 logs lunares-pilates-bot # ver QR e erros"
echo "  pm2 restart lunares-pilates-bot"
echo "  pm2 stop lunares-pilates-bot"
echo ""
echo "Backup (não perca!): src/.wwebjs_auth e src/appointments.json"
