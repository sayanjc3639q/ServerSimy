export function renderClocks(container) {
  container.innerHTML = `
    <div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;">
      <div style="font-size:13px;color:#A1A1AA;text-transform:uppercase;letter-spacing:0.08em;">Local Time</div>
      <div id="clk-main" style="font-size:44px;font-weight:300;font-family:var(--font-mono);"></div>
      <div style="display:flex;gap:16px;margin-top:12px;font-size:12.5px;color:#A1A1AA;">
        <div>UTC: <span id="clk-utc"></span></div>
      </div>
    </div>
  `;
  const mainEl = container.querySelector('#clk-main');
  const utcEl = container.querySelector('#clk-utc');
  const tick = () => {
    const d = new Date();
    mainEl.textContent = d.toLocaleTimeString();
    utcEl.textContent = d.toUTCString().slice(17, 25);
  };
  tick();
  const id = setInterval(tick, 1000);
  return { destroy: () => clearInterval(id) };
}
