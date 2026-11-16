// Configuration PM2 pour la production (VPS)
module.exports = {
  apps: [
    {
      name: "campusconnect",
      cwd: "/home/half/campusconnect",
      script: "node_modules/next/dist/bin/next",
      args: "start -H 127.0.0.1 -p 3070",
      env: {
        NODE_ENV: "production",
      },
      max_memory_restart: "400M",
    },
  ],
};
