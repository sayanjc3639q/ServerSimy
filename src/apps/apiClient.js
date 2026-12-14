import { networkStack } from '../os/networkStack.js';
import { achiveEngine } from '../os/achiveEngine.js';

export function renderApiClient(container) {
  container.innerHTML = `
    <div class="files-app">
      <div class="files-toolbar">
        <select id="api-method" class="portal-select" style="background:#18181B;color:#fff;border-color:rgba(255,255,255,0.15);">
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="DELETE">DELETE</option>
        </select>
        <input id="api-url" class="files-pathbar" value="http://localhost:3000/api/status" placeholder="http://localhost:3000/api/..." />
        <button id="api-send" class="files-btn" style="background:var(--ubuntu-orange);color:#fff;">Send</button>
      </div>
      <div style="padding:12px;display:flex;flex-direction:column;gap:10px;flex:1;overflow:hidden;">
        <div style="font-size:12px;color:#A1A1AA;">Request Body (JSON):</div>
        <textarea id="api-req-body" style="height:80px;background:#18181B;color:#F4F4F5;border:1px solid rgba(255,255,255,0.1);border-radius:6px;padding:8px;font-family:var(--font-mono);font-size:12.5px;resize:none;" placeholder='{"key": "value"}'></textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#A1A1AA;">
          <span>Response:</span>
          <span id="api-status" style="font-weight:600;"></span>
        </div>
        <pre id="api-res-body" style="flex:1;background:#141418;color:#86EFAC;border:1px solid rgba(255,255,255,0.08);border-radius:6px;padding:10px;font-family:var(--font-mono);font-size:12.5px;overflow:auto;white-space:pre-wrap;"></pre>
      </div>
    </div>
  `;

  const methodEl = container.querySelector('#api-method');
  const urlEl = container.querySelector('#api-url');
  const statusEl = container.querySelector('#api-status');
  const resEl = container.querySelector('#api-res-body');

  container.querySelector('#api-send').addEventListener('click', () => {
    const url = urlEl.value.trim();
    const res = networkStack.resolveUrl(url);
    if (!res.ok) {
      statusEl.textContent = `${res.code}`;
      statusEl.style.color = '#F87171';
      resEl.style.color = '#FCA5A5';
      resEl.textContent = res.message;
    } else {
      statusEl.textContent = `${res.status || 200} OK (${methodEl.value})`;
      statusEl.style.color = '#4ADE80';
      resEl.style.color = '#86EFAC';
      resEl.textContent = res.body || '';
      achiveEngine.emitEvent('api_ok');
    }
  });
}
