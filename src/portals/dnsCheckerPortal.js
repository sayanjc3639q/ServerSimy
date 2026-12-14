import { networkStack } from '../os/networkStack.js';

export function renderDnsChecker(viewport) {
  viewport.innerHTML = `
    <div class="portal-page">
      <div class="portal-header"><h2 style="font-size:18px;">DNS Checker — Global Propagation</h2></div>
      <div class="portal-card">
        <div class="portal-form-row">
          <input id="dc-domain" class="portal-input" value="myproject.com" placeholder="Enter domain..." style="width:220px;" />
          <button id="dc-btn" class="portal-btn">Search</button>
        </div>
        <div id="dc-res" style="margin-top:14px;font-size:13px;"></div>
      </div>
    </div>
  `;

  const check = () => {
    const dom = viewport.querySelector('#dc-domain').value.trim().toLowerCase();
    const ip = networkStack.ddnsRecords[dom];
    const regions = ['San Francisco, US', 'New York, US', 'London, UK', 'Frankfurt, DE', 'Singapore, SG'];
    viewport.querySelector('#dc-res').innerHTML = regions.map((r) => `
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #E5E7EB;">
        <span>${r}</span>
        <span style="color:${ip ? '#16A34A' : '#DC2626'};font-weight:600;">${ip ? `✓ ${ip}` : '✗ NXDOMAIN'}</span>
      </div>
    `).join('');
  };

  viewport.querySelector('#dc-btn').addEventListener('click', check);
  check();
}
