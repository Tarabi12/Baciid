// PM2 process config for the Baciid Enterprise Next.js app on the VPS.
// Usage on the server:  pm2 start ecosystem.config.js
module.exports = {
  apps: [
    {
      name: "baciid",
      cwd: "/var/www/baciid",
      script: "npm",
      args: "start",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "768M",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
      },
    },
  ],
};
