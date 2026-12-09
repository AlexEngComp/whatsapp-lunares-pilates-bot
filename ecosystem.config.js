module.exports = {
  apps: [
    {
      name: 'lunares-pilates-bot',
      script: 'src/index.js',
      cwd: '/opt/lunares-pilates-bot',
      instances: 1, // só 1 — duas instâncias brigam pela mesma sessão do WhatsApp
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
