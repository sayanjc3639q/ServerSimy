import { networkStack } from '../os/networkStack.js';
import { cloudState } from '../os/cloudState.js';
import { vfs } from '../os/vfs.js';

export function renderExtraApp(container, appId, title) {
  if (appId === 'regex') {
    container.innerHTML = `
      <div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:16px;display:flex;flex-direction:column;gap:10px;">
        <input id="rx-pat" class="files-pathbar" value="\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b" placeholder="Regex pattern..." />
        <textarea id="rx-txt" style="height:120px;background:#141418;color:#fff;border:1px solid rgba(255,255,255,0.1);border-radius:6px;padding:10px;font-family:var(--font-mono);font-size:12.5px;">Contact: admin@ubuntu.com or dev@linux-pc.local</textarea>
        <pre id="rx-out" style="flex:1;background:#141418;color:#86EFAC;padding:10px;border-radius:6px;font-family:var(--font-mono);font-size:12px;overflow:auto;"></pre>
      </div>`;
    const run = () => {
      try {
        const re = new RegExp(container.querySelector('#rx-pat').value, 'g');
        const m = container.querySelector('#rx-txt').value.match(re) || [];
        container.querySelector('#rx-out').textContent = m.length ? `Matches (${m.length}):\n` + m.join('\n') : 'No matches';
      } catch (e) {
        container.querySelector('#rx-out').textContent = e.message;
      }
    };
    container.querySelector('#rx-pat').addEventListener('input', run);
    container.querySelector('#rx-txt').addEventListener('input', run);
    run();
    return;
  }

  if (appId === 'jsonfmt') {
    container.innerHTML = `
      <div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:16px;display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;gap:8px;"><button id="jf-btn" class="files-btn" style="background:var(--ubuntu-orange);color:#fff;">Format JSON</button><span id="jf-st" style="font-size:12px;align-self:center;"></span></div>
        <textarea id="jf-in" style="flex:1;background:#141418;color:#86EFAC;border:1px solid rgba(255,255,255,0.1);border-radius:6px;padding:10px;font-family:var(--font-mono);font-size:12.5px;">{"name":"ubuntu","version":"24.04","lts":true}</textarea>
      </div>`;
    container.querySelector('#jf-btn').addEventListener('click', () => {
      try {
        const parsed = JSON.parse(container.querySelector('#jf-in').value);
        container.querySelector('#jf-in').value = JSON.stringify(parsed, null, 2);
        container.querySelector('#jf-st').textContent = 'Valid JSON';
        container.querySelector('#jf-st').style.color = '#4ADE80';
      } catch (e) {
        container.querySelector('#jf-st').textContent = e.message;
        container.querySelector('#jf-st').style.color = '#F87171';
      }
    });
    return;
  }

  if (appId === 'jwt') {
    container.innerHTML = `
      <div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:16px;display:flex;flex-direction:column;gap:10px;">
        <textarea id="jwt-in" style="height:70px;background:#141418;color:#FBBF24;border:1px solid rgba(255,255,255,0.1);border-radius:6px;padding:8px;font-family:var(--font-mono);font-size:12px;">eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjoidWJ1bnR1Iiwicm9sZSI6ImFkbWluIn0.signature</textarea>
        <pre id="jwt-out" style="flex:1;background:#141418;color:#93C5FD;padding:10px;border-radius:6px;font-family:var(--font-mono);font-size:12px;overflow:auto;"></pre>
      </div>`;
    const decode = () => {
      try {
        const parts = container.querySelector('#jwt-in').value.trim().split('.');
        const hdr = JSON.parse(atob(parts[0]));
        const pay = JSON.parse(atob(parts[1]));
        container.querySelector('#jwt-out').textContent = `HEADER:\n${JSON.stringify(hdr, null, 2)}\n\nPAYLOAD:\n${JSON.stringify(pay, null, 2)}`;
      } catch (_) {
        container.querySelector('#jwt-out').textContent = 'Invalid JWT format';
      }
    };
    container.querySelector('#jwt-in').addEventListener('input', decode);
    decode();
    return;
  }

  if (appId === 'ufwgui') {
    container.innerHTML = `
      <div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3>Gufw Firewall</h3>
          <label style="display:flex;gap:8px;align-items:center;cursor:pointer;"><span>Status</span><input type="checkbox" id="gufw-tog" ${networkStack.ufw.active ? 'checked' : ''} /></label>
        </div>
        <pre style="background:#141418;padding:12px;border-radius:8px;font-family:var(--font-mono);font-size:12.5px;">${Object.entries(networkStack.ufw.rules).map(([p, a]) => `${p}/tcp -> ${a}`).join('\n') || 'No custom rules'}</pre>
      </div>`;
    container.querySelector('#gufw-tog').addEventListener('change', (e) => {
      networkStack.ufw.active = e.target.checked;
      networkStack.notify();
    });
    return;
  }

  if (appId === 'speedtest') {
    container.innerHTML = `
      <div style="flex:1;background:#141418;color:#F4F4F5;padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;">
        <div id="st-res" style="font-size:28px;font-weight:700;color:#38BDF8;">Ready</div>
        <button id="st-go" class="files-btn" style="background:var(--ubuntu-orange);color:#fff;padding:10px 22px;font-size:14px;">Start Speedtest</button>
      </div>`;
    container.querySelector('#st-go').addEventListener('click', () => {
      container.querySelector('#st-res').textContent = 'Testing...';
      setTimeout(() => {
        container.querySelector('#st-res').textContent = networkStack.ethConnected ? '↓ 942 Mbps  |  ↑ 884 Mbps  |  4 ms' : 'No Internet Connection';
      }, 900);
    });
    return;
  }

  if (appId === 'updater') {
    container.innerHTML = `
      <div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:20px;">
        <h3 style="margin-bottom:10px;">Software Updater</h3>
        <p style="font-size:13px;color:#A1A1AA;margin-bottom:14px;">Checking APT &amp; Snap repositories...</p>
        <div style="background:#26262C;padding:14px;border-radius:8px;font-size:13px;color:#4ADE80;">✓ The software on this computer is up to date.</div>
      </div>`;
    return;
  }

  if (appId === 'redisinsight') {
    container.innerHTML = `<div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:18px;"><h3>Redis Insight</h3><pre style="margin-top:10px;background:#141418;padding:12px;border-radius:8px;font-family:var(--font-mono);font-size:12px;">Endpoint: ${cloudState.apiKeys.upstashUrl}\nStatus: Connected</pre></div>`;
    return;
  }

  if (appId === 'mongocompass') {
    container.innerHTML = `<div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:18px;"><h3>MongoDB Compass</h3><pre style="margin-top:10px;background:#141418;padding:12px;border-radius:8px;font-family:var(--font-mono);font-size:12px;">URI: ${cloudState.apiKeys.mongoUri}\nCluster: Cluster0 (Connected)</pre></div>`;
    return;
  }

  // Generic working shell for Productivity/Media/DevOps apps
  container.innerHTML = `
    <div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:24px;display:flex;flex-direction:column;gap:10px;">
      <h3 style="font-size:18px;">${title}</h3>
      <div style="background:#26262C;border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:14px;font-size:13px;color:#D4D4D8;">
        Running ${title} on Ubuntu 24.04 LTS (Wayland).
      </div>
    </div>
  `;
}
