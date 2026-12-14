import { vfs } from '../os/vfs.js';
import { networkStack } from '../os/networkStack.js';

export function renderLogs(container) {
  let cat = 'nginx';

  container.innerHTML = `
    <div class="files-app">
      <div class="files-body">
        <div class="files-sidebar">
          <button class="files-place active" data-cat="nginx">Nginx</button>
          <button class="files-place" data-cat="pm2">PM2 / Node</button>
          <button class="files-place" data-cat="ufw">UFW Firewall</button>
        </div>
        <pre id="logs-pre" style="flex:1;padding:14px;font-family:var(--font-mono);font-size:12px;color:#D4D4D8;overflow:auto;white-space:pre-wrap;"></pre>
      </div>
    </div>
  `;

  const pre = container.querySelector('#logs-pre');

  const render = () => {
    container.querySelectorAll('.files-place').forEach((b) => b.classList.toggle('active', b.dataset.cat === cat));
    if (cat === 'nginx') {
      const acc = vfs.readFile('/var/log/nginx/access.log') || '';
      const err = vfs.readFile('/var/log/nginx/error.log') || '';
      pre.textContent = `=== access.log ===\n${acc || '(empty)'}\n\n=== error.log ===\n${err || '(empty)'}`;
    } else if (cat === 'pm2') {
      pre.textContent = networkStack.nodeProcesses.map((p) => `[${p.name}] (${p.status}) ${p.logs.join('\n')}`).join('\n') || '(no Node/PM2 logs)';
    } else {
      pre.textContent = `UFW Status: ${networkStack.ufw.active ? 'active' : 'inactive'}\n` +
        Object.entries(networkStack.ufw.rules).map(([port, act]) => `${port}/tcp -> ${act}`).join('\n');
    }
  };

  container.querySelectorAll('.files-place').forEach((b) => {
    b.addEventListener('click', () => {
      cat = b.dataset.cat;
      render();
    });
  });

  const unsub1 = vfs.subscribe(render);
  const unsub2 = networkStack.subscribe(render);
  render();
  return { destroy: () => { unsub1(); unsub2(); } };
}
