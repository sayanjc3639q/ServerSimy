export function renderCalendarApp(container) {
  const now = new Date();
  const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay();

  let cells = ['Su','Mo','Tu','We','Th','Fr','Sa'].map((d) => `<div style="font-weight:700;color:#A1A1AA;padding:6px;">${d}</div>`).join('');
  for (let i = 0; i < firstDay; i++) cells += '<div></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === now.getDate();
    cells += `<div style="padding:8px;border-radius:8px;background:${isToday ? 'var(--ubuntu-orange)' : 'rgba(255,255,255,0.04)'};font-weight:${isToday ? '700' : '400'};">${d}</div>`;
  }

  container.innerHTML = `
    <div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:20px;display:flex;flex-direction:column;gap:14px;">
      <h3 style="font-size:18px;">${monthName}</h3>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center;font-size:13px;">
        ${cells}
      </div>
    </div>
  `;
}
