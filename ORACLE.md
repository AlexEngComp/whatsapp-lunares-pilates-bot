# Oracle grátis — criar o servidor do Lunares Pilates

## O que você ganha de graça, para sempre

- **ARM Ampere A1:** 2 OCPU + 12 GB de RAM no total
  (1 VM de 2/12, ou 2 VMs de 1/6)
- **Disco:** 200 GB no total
- **Saída de dados:** 10 TB/mês

> Atenção: muitos guias antigos dizem 4 OCPU / 24 GB.
> A Oracle cortou pela metade em junho de 2026. Hoje é 2/12.
> Não tente criar 4/24 — a conta pode ser bloqueada.

## Antes de começar

Tenha em mãos:
- E-mail, celular (vai receber SMS) e um cartão de crédito/débito
  só para verificação de identidade. O cartão **não é cobrado**
  se você não fizer upgrade para Pay As You Go.
- Anote o **Cloud Account Name** (nome da tenancy, minúsculo).
  Você digita ele em todo login.

## 1. Criar a conta

1. Vá em [oracle.com/cloud/free](https://www.oracle.com/cloud/free)
   → **Start for free**
2. País, nome, e-mail → **Verify my email**
3. Abra o e-mail da Oracle (o link vale 30 minutos) e clique
4. Crie a senha e o Cloud Account Name
5. Verifique o celular por SMS e o cartão
6. **Escolha a Home Region com cuidado — não dá para mudar depois.**
   Para o Brasil, escolha **São Paulo (sa-saopaulo-1)** se aparecer.
   Se São Paulo estiver sem capacidade, escolha outra e anote —
   os recursos grátis só existem nessa região.

## 2. Criar a máquina (VM)

1. Menu ☰ → **Compute** → **Instances** → **Create instance**
2. **Name:** `lunares-pilates-bot`
3. **Placement:** deixe o domínio de disponibilidade padrão.
   Se der “out of capacity”, troque o domínio ou tente de novo
   mais tarde — é o erro mais comum na Oracle.
4. **Image and shape → Edit:**
   - **Change image** → **Canonical Ubuntu** → **24.04**
     (a normal, não a “Minimal”)
   - **Change shape** → **Ampere** → `VM.Standard.A1.Flex`
   - **OCPUs = 2**, **Memory = 12 GB**
   - Dica: 1 OCPU / 6 GB já basta para o bot, e sobra
     para uma segunda VM. Para começar simples, use 2/12 numa só.
5. **Networking:** deixe criar uma nova rede virtual (VCN),
   sub-rede pública, e **Assign a public IPv4 address** ligado.
6. **Add SSH keys:** **Generate a key pair for me** →
   **Save private key** (e também a pública).
   Guarde esse arquivo — sem ele você não entra no servidor.
   Ou use sua chave existente: `~/.ssh/id_ed25519.pub`.
7. **Boot volume:** deixe o padrão (~50 GB). O limite grátis
   total é 200 GB.
8. Clique em **Create**. Quando o status virar **Running**,
   copie o **Public IP**.

## 3. Entrar no servidor

O usuário do Ubuntu é `ubuntu`:

```bash
chmod 600 ~/Downloads/ssh-key-*.key
ssh -i ~/Downloads/ssh-key-*.key ubuntu@SEU_IP_PUBLICO
```

## 4. Instalar o robô

No servidor, rode o script que já está no projeto:

```bash
REPO_URL=https://github.com/AlexEngComp/whatsapp-lunares-pilates-bot.git bash setup-vps.sh
```

Se o código ainda não está no GitHub, envie a pasta primeiro:

```bash
# no seu computador:
scp -r whatsapp-lunares-pilates-bot ubuntu@SEU_IP:/opt/
# no servidor:
cd /opt/whatsapp-lunares-pilates-bot
npm install
pm2 start ecosystem.config.js
pm2 save
```

Depois:

```bash
pm2 logs lunares-pilates-bot
```

Aparece o QR. Escaneie com o WhatsApp do Lunares Pilates.

## Firewall — para este bot, quase nada

A Oracle bloqueia em dois lugares (lista de segurança na nuvem
+ iptables no servidor), mas o robô do Lunares **não precisa
de porta aberta para receber visita**: ele só sai para o
WhatsApp. Só o SSH (porta 22) precisa estar liberado — e já vem.

Não ative o UFW na imagem Ubuntu da Oracle: ela usa iptables
direto e o UFW briga com ele.

Se um dia migrar para a API oficial da Meta com webhook, aí sim
vai precisar abrir 80/443 nos dois lugares.

## Para não perder o servidor grátis

- **Não faça upgrade para Pay As You Go** — é só assim que
  o cartão pode ser cobrado.
- **Backup sempre:** `src/.wwebjs_auth/` e
  `src/appointments.json`. Sem eles, perde a sessão e a agenda.
- **Servidor parado pode ser retomado:** a Oracle pode recolher
  máquinas Always Free ociosas por 7 dias (CPU, rede e memória
  abaixo de 20%). O bot fica ligado e conectado no WhatsApp,
  mas faça backup e, se ele sumir, crie outra VM na mesma conta.
- **Não passe de 2 OCPU / 12 GB no total** em ARM, nem de
  200 GB de disco.

## Se der “out of capacity”

É normal na Oracle, principalmente em São Paulo:
1. Troque o Availability Domain e tente de novo
2. Tente em outro horário
3. Ou crie a VM menor (1 OCPU / 6 GB) — às vezes cabe
