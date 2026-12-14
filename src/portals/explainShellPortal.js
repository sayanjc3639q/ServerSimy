export function renderExplainShell(viewport) {
  const tokensDesc = {
    sudo: 'Execute a command as the superuser (root)',
    ss: 'Utility to investigate sockets',
    '-tulnp': 'TCP (-t), UDP (-u), Listening (-l), Numeric ports (-n), Process (-p)',
    chmod: 'Change file mode bits (permissions)',
    '400': 'Read-only by owner (required for SSH .pem keys)',
    '600': 'Read/write by owner only',
    ufw: 'Uncomplicated Firewall CLI',
    allow: 'Add an allow rule',
    nginx: 'Nginx web server & reverse proxy',
    '-t': 'Test configuration file syntax',
    pm2: 'Node.js process manager',
    start: 'Start and daemonize an application',
    tar: 'Tape archive utility',
    '-xzvf': 'Extract (-x), gzip (-z), verbose (-v), file (-f)',
  };

  viewport.innerHTML = `
    <div style="min-height:100%;background:#FFFFFF;color:#1F2937;padding:28px;font-family:var(--font-sans);">
      <div style="max-width:680px;margin:0 auto;">
        <h2 style="font-size:22px;margin-bottom:6px;">explainshell.com</h2>
        <p style="font-size:13px;color:#6B7280;margin-bottom:16px;">Write down a command-line to see the help text that matches each argument</p>
        <input id="es-inp" type="text" value="sudo ss -tulnp" style="width:100%;padding:10px 14px;border:1px solid #D1D5DB;border-radius:8px;font-family:monospace;font-size:14px;margin-bottom:18px;" />
        <div id="es-out" style="display:flex;flex-direction:column;gap:8px;"></div>
      </div>
    </div>
  `;

  const renderTokens = () => {
    const parts = viewport.querySelector('#es-inp').value.trim().split(/\s+/).filter(Boolean);
    viewport.querySelector('#es-out').innerHTML = parts.map((p) => `
      <div style="background:#F3F4F6;border-left:4px solid #2563EB;padding:10px 14px;border-radius:4px;">
        <strong style="font-family:monospace;">${p}</strong>
        <div style="font-size:12.5px;color:#4B5563;margin-top:2px;">${tokensDesc[p] || 'Command argument / target'}</div>
      </div>
    `).join('');
  };

  viewport.querySelector('#es-inp').addEventListener('input', renderTokens);
  renderTokens();
}
