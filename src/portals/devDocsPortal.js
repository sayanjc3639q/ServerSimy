export function renderDevDocs(viewport, path = '/') {
  const articles = {
    'cors-express': {
      title: 'How to fix "Access to fetch has been blocked by CORS policy" in Express',
      body: 'Install the cors middleware (`npm install cors`) and add `app.use(cors())` before your routes in `server.js`.',
    },
    '502-bad-gateway': {
      title: 'Nginx 502 Bad Gateway with Node.js',
      body: '502 Bad Gateway means Nginx cannot connect to your upstream `proxy_pass` (e.g., `http://127.0.0.1:3000`). Run `pm2 list` and `ss -tulnp` to verify Node.js is listening on the exact port.',
    },
    'eaddrinuse': {
      title: 'Error: listen EADDRINUSE: address already in use :::3000',
      body: 'Another process is already listening on port 3000. Run `ss -tulnp` to find the PID or `sudo fuser -k 3000/tcp` to free the port.',
    },
    'ssh-chmod-400': {
      title: 'Permissions 0644 for key.pem are too open',
      body: 'SSH requires private keys to be readable only by you. Run `chmod 400 ~/Downloads/mykey.pem` before running `ssh -i`.',
    },
  };

  const key = Object.keys(articles).find((k) => path.includes(k));
  const art = key ? articles[key] : {
    title: 'Developer Documentation & Q&A',
    body: 'Browse HTTP status codes, Express.js middleware, Nginx reverse proxy configs, and Linux troubleshooting.',
  };

  viewport.innerHTML = `
    <div style="min-height:100%;background:#FFFFFF;color:#1F2937;padding:28px 32px;font-family:var(--font-sans);">
      <div style="max-width:680px;margin:0 auto;">
        <h2 style="font-size:20px;margin-bottom:12px;color:#111827;">${art.title}</h2>
        <div style="background:#F3F4F6;border-radius:8px;padding:16px;font-size:14px;line-height:1.6;">${art.body}</div>
      </div>
    </div>
  `;
}
