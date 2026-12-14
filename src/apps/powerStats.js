export function renderPowerStats(container) {
  let activeTab = 'details';

  container.innerHTML = `
    <div class="files-app">
      <div class="files-toolbar">
        <button class="files-btn ps-tab" data-tab="details">Details</button>
        <button class="files-btn ps-tab" data-tab="history">History</button>
        <button class="files-btn ps-tab" data-tab="stats">Statistics</button>
      </div>
      <div style="flex:1;padding:18px;overflow-y:auto;" id="ps-body"></div>
    </div>
  `;

  const body = container.querySelector('#ps-body');

  const render = () => {
    if (activeTab === 'details') {
      body.innerHTML = `
        <h3 style="margin-bottom:12px;font-size:15px;">AC Adapter &amp; Battery (BAT0)</h3>
        <div style="background:#26262C;border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:14px;font-size:13px;line-height:1.8;">
          <div><strong>State:</strong> Charging (AC Connected)</div>
          <div><strong>Percentage:</strong> 94%</div>
          <div><strong>Voltage:</strong> 12.4 V</div>
          <div><strong>Energy Rate:</strong> 14.2 W</div>
          <div><strong>Time to Full:</strong> 18 minutes</div>
        </div>
      `;
    } else if (activeTab === 'history') {
      body.innerHTML = `
        <h3 style="margin-bottom:12px;font-size:15px;">Charge History</h3>
        <svg viewBox="0 0 400 140" style="width:100%;max-width:460px;background:#18181B;border-radius:8px;padding:10px;">
          <polyline fill="none" stroke="#22C55E" stroke-width="2.5" points="10,110 70,95 130,80 190,65 250,45 310,30 380,18" />
        </svg>
      `;
    } else {
      body.innerHTML = `
        <h3 style="margin-bottom:12px;font-size:15px;">Power Statistics</h3>
        <div style="font-size:13px;color:#D4D4D8;">Average power draw: 14.2 W | Wakeups/sec: 142</div>
      `;
    }
  };

  container.querySelectorAll('.ps-tab').forEach((b) => {
    b.addEventListener('click', () => {
      activeTab = b.dataset.tab;
      render();
    });
  });

  render();
}
