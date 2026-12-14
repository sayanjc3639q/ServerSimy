import { networkStack } from '../os/networkStack.js';
import { vfs } from '../os/vfs.js';

export function renderServerMonitor(container) {
  const packetLog = [];

  container.innerHTML = `
    <div class="monitor-app">
      <div class="topology-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>Physical Hardware &amp; Network Topology</strong>
          <label style="font-size:12px;display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input type="checkbox" id="mon-cgnat" />
            <span>ISP CGNAT Active</span>
          </label>
        </div>

        <div class="topology-diagram">
          <div class="topo-node">
            <div class="topo-node-title">Ubuntu PC (eth0)</div>
            <div class="topo-node-sub" id="mon-pc-ip">192.168.1.50</div>
          </div>

          <div class="topo-link">
            <span id="mon-cable-label">Ethernet: Connected</span>
            <button class="cable-btn" id="mon-cable-btn" title="Click to plug/unplug Ethernet cable"></button>
          </div>

          <div class="topo-node">
            <div class="topo-node-title">Home Router</div>
            <div class="topo-node-sub">LAN: 192.168.1.1<br>WAN: 103.42.88.14</div>
          </div>

          <div class="topo-link">
            <span id="mon-isp-label">ISP Link</span>
            <div style="width:100%;height:4px;background:#3B82F6;border-radius:2px;"></div>
          </div>

          <div class="topo-node">
            <div class="topo-node-title">Public Internet</div>
            <div class="topo-node-sub">DNS / Clients</div>
          </div>
        </div>
      </div>

      <div class="monitor-grid">
        <div class="monitor-panel">
          <h4>Listening Sockets (ss -tulnp)</h4>
          <pre class="monitor-pre" id="mon-sockets"></pre>
        </div>
        <div class="monitor-panel">
          <h4>Packet Trace</h4>
          <pre class="monitor-pre" id="mon-packets"></pre>
        </div>
        <div class="monitor-panel" style="grid-column:span 2;">
          <h4>/var/log/nginx/access.log</h4>
          <pre class="monitor-pre" id="mon-nginx-log"></pre>
        </div>
      </div>
    </div>
  `;

  const cgnatChk = container.querySelector('#mon-cgnat');
  const cableBtn = container.querySelector('#mon-cable-btn');
  const cableLbl = container.querySelector('#mon-cable-label');
  const ispLbl = container.querySelector('#mon-isp-label');
  const pcIp = container.querySelector('#mon-pc-ip');
  const socketsPre = container.querySelector('#mon-sockets');
  const packetsPre = container.querySelector('#mon-packets');
  const nginxLogPre = container.querySelector('#mon-nginx-log');

  const refresh = () => {
    cgnatChk.checked = networkStack.cgnatEnabled;
    cableBtn.classList.toggle('unplugged', !networkStack.ethConnected);
    cableLbl.textContent = networkStack.ethConnected ? 'Ethernet: Connected' : 'Ethernet: Unplugged';
    pcIp.textContent = networkStack.ethConnected ? networkStack.lanIp : 'NO CARRIER';
    ispLbl.textContent = networkStack.cgnatEnabled ? 'ISP (CGNAT)' : 'ISP Direct';

    const lines = [];
    if (networkStack.nginx.running) {
      lines.push(`0.0.0.0:80       nginx (pid ${networkStack.nginx.pid})`);
    }
    for (const p of networkStack.nodeProcesses.filter((x) => x.status === 'online')) {
      lines.push(`${p.host}:${p.port}   node (${p.name}, pid ${p.pid})`);
    }
    socketsPre.textContent = lines.length ? lines.join('\n') : '(no listening sockets)';
    packetsPre.textContent = packetLog.slice(-8).join('\n') || '(waiting for traffic)';
    nginxLogPre.textContent = vfs.readFile('/var/log/nginx/access.log') || '(empty)';
  };

  cgnatChk.addEventListener('change', () => {
    networkStack.cgnatEnabled = cgnatChk.checked;
    networkStack.notify();
  });

  cableBtn.addEventListener('click', () => {
    networkStack.ethConnected = !networkStack.ethConnected;
    networkStack.notify();
  });

  const unsubNet = networkStack.subscribe(refresh);
  const unsubVfs = vfs.subscribe(refresh);
  const unsubPkt = networkStack.onPacket((trace) => {
    const ts = new Date().toLocaleTimeString();
    packetLog.push(`[${ts}] ${trace.target} -> ${trace.stage} : ${trace.ok ? 'OK' : 'DROP/ERR'}`);
    refresh();
  });

  refresh();

  return {
    destroy: () => {
      unsubNet();
      unsubVfs();
      unsubPkt();
    },
  };
}
