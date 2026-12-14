import { networkStack } from '../os/networkStack.js';
import { diskManager } from '../os/diskManager.js';

export function renderSystemMonitor(container) {
  let activeTab = 'processes';

  container.innerHTML = `
    <div class="files-app">
      <div class="files-toolbar">
        <button class="files-btn sm-tab" data-tab="processes">Processes</button>
        <button class="files-btn sm-tab" data-tab="resources">Resources</button>
        <button class="files-btn sm-tab" data-tab="filesystems">File Systems</button>
      </div>
      <div style="flex:1;padding:16px;overflow-y:auto;" id="sm-body"></div>
    </div>
  `;

  const body = container.querySelector('#sm-body');

  const render = () => {
    if (activeTab === 'processes') {
      const procs = [];
      if (networkStack.nginx.running) {
        procs.push({ name: 'nginx', user: 'www-data', cpu: '0.2%', mem: '14 MB', pid: networkStack.nginx.pid });
      }
      for (const p of networkStack.nodeProcesses.filter((x) => x.status === 'online')) {
        procs.push({ name: `node (${p.name})`, user: 'ubuntu', cpu: '0.8%', mem: '48 MB', pid: p.pid, killable: true });
      }
      procs.push({ name: 'gnome-shell', user: 'ubuntu', cpu: '1.4%', mem: '210 MB', pid: 1024 });

      body.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
          <thead><tr style="border-bottom:1px solid rgba(255,255,255,0.1);color:#A1A1AA;text-align:left;"><th style="padding:6px;">Process</th><th>User</th><th>% CPU</th><th>Memory</th><th>PID</th><th></th></tr></thead>
          <tbody>
            ${procs.map((p) => `
              <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
                <td style="padding:7px 6px;">${p.name}</td><td>${p.user}</td><td>${p.cpu}</td><td>${p.mem}</td><td>${p.pid}</td>
                <td>${p.killable ? `<button class="files-btn sm-kill" data-pid="${p.pid}">End Process</button>` : ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
      body.querySelectorAll('.sm-kill').forEach((b) => {
        b.addEventListener('click', () => {
          networkStack.stopNodeProcess(b.dataset.pid);
        });
      });
    } else if (activeTab === 'resources') {
      body.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:14px;font-size:13px;">
          <div style="background:#26262C;padding:14px;border-radius:8px;">
            <div style="margin-bottom:6px;"><strong>CPU Usage:</strong> 4.2%</div>
            <div style="height:8px;background:#18181B;border-radius:4px;overflow:hidden;"><div style="width:4.2%;height:100%;background:#E95420;"></div></div>
          </div>
          <div style="background:#26262C;padding:14px;border-radius:8px;">
            <div style="margin-bottom:6px;"><strong>Memory:</strong> 1.4 GiB of 7.7 GiB (18%)</div>
            <div style="height:8px;background:#18181B;border-radius:4px;overflow:hidden;"><div style="width:18%;height:100%;background:#3B82F6;"></div></div>
          </div>
        </div>
      `;
    } else {
      const rows = [];
      for (const d of diskManager.disks) {
        for (const p of d.partitions) {
          if (p.mounted && p.mount !== '[SWAP]') rows.push(p);
        }
      }
      body.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
          <thead><tr style="border-bottom:1px solid rgba(255,255,255,0.1);color:#A1A1AA;text-align:left;"><th style="padding:6px;">Device</th><th>Mount</th><th>Type</th><th>Total</th><th>Used</th></tr></thead>
          <tbody>
            ${rows.map((r) => `<tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;">${r.name}</td><td>${r.mount}</td><td>${r.fs}</td><td>${r.sizeGB} GB</td><td>${r.usedGB} GB</td></tr>`).join('')}
          </tbody>
        </table>
      `;
    }
  };

  container.querySelectorAll('.sm-tab').forEach((b) => {
    b.addEventListener('click', () => {
      activeTab = b.dataset.tab;
      render();
    });
  });

  const unsub1 = networkStack.subscribe(render);
  const unsub2 = diskManager.subscribe(render);
  render();
  return { destroy: () => { unsub1(); unsub2(); } };
}
