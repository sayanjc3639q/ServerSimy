export function renderCalculator(container) {
  let expr = '';

  container.innerHTML = `
    <div style="flex:1;background:#1E1E22;padding:16px;display:flex;flex-direction:column;gap:12px;">
      <input id="calc-disp" readonly style="background:#141418;color:#fff;border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:14px;font-size:22px;text-align:right;font-family:var(--font-mono);" value="0" />
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;flex:1;">
        ${['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+','C','(',')','%'].map((k) => `
          <button class="calc-key" data-k="${k}" style="background:${k === '=' ? 'var(--ubuntu-orange)' : '#2B2B32'};color:#fff;border:none;border-radius:8px;font-size:16px;cursor:pointer;">${k}</button>
        `).join('')}
      </div>
    </div>
  `;

  const disp = container.querySelector('#calc-disp');
  container.querySelectorAll('.calc-key').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.k;
      if (k === 'C') {
        expr = '';
        disp.value = '0';
      } else if (k === '=') {
        try {
          expr = String(Function(`"use strict";return (${expr || 0})`)());
          disp.value = expr;
        } catch (_) {
          disp.value = 'Error';
          expr = '';
        }
      } else {
        expr += k;
        disp.value = expr;
      }
    });
  });
}
