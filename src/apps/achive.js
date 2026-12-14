import { achiveEngine, BADGE_CATALOG, RARITY_XP } from '../os/achiveEngine.js';

export function renderAchive(container) {
  let activeCat = 'All';
  let statusFilter = 'All';

  const categories = ['All', 'Linux & OS', 'Git & GitHub', 'APIs & Backend', 'Web Deploy', 'AWS Cloud', 'Domains & DNS'];

  const rarityColors = {
    Common: '#9CA3AF',
    Rare: '#3B82F6',
    Epic: '#A855F7',
    Legendary: '#F59E0B',
  };

  container.innerHTML = `
    <div style="flex:1;display:flex;flex-direction:column;background:#18181D;color:#F4F4F5;overflow:hidden;font-family:var(--font-sans);">
      <div id="ach-header" style="padding:16px 20px;background:linear-gradient(135deg,#2C001E,#1E1E24);border-bottom:1px solid rgba(255,255,255,0.08);"></div>
      <div style="padding:10px 20px;background:#202026;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div id="ach-cats" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
        <div id="ach-status-btns" style="display:flex;gap:4px;"></div>
      </div>
      <div id="ach-grid" style="flex:1;padding:18px 20px;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;align-content:start;"></div>
    </div>
  `;

  const headerEl = container.querySelector('#ach-header');
  const catsEl = container.querySelector('#ach-cats');
  const statusEl = container.querySelector('#ach-status-btns');
  const gridEl = container.querySelector('#ach-grid');

  const render = () => {
    const unlockedMap = achiveEngine.state.unlocked;
    const unlockedCount = Object.keys(unlockedMap).length;
    const totalCount = BADGE_CATALOG.length;
    const xp = achiveEngine.getTotalXP();
    const rank = achiveEngine.getRank(xp);
    const pct = Math.round((unlockedCount / totalCount) * 100);

    headerEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div>
          <div style="font-size:12px;color:#F59E0B;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">${rank}</div>
          <div style="font-size:20px;font-weight:700;">Achive — ${unlockedCount} / ${totalCount} Badges</div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="background:rgba(245,158,11,0.16);color:#FBBF24;padding:5px 12px;border-radius:14px;font-size:13px;font-weight:700;">${xp} XP</div>
          <button id="ach-reset-btn" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);color:#D4D4D8;padding:5px 10px;border-radius:6px;font-size:12px;cursor:pointer;">Reset Progress</button>
        </div>
      </div>
      <div style="height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden;">
        <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#E95420,#F59E0B);transition:width 0.25s ease;"></div>
      </div>
    `;

    headerEl.querySelector('#ach-reset-btn').addEventListener('click', () => {
      achiveEngine.resetAchievements();
    });

    catsEl.innerHTML = categories.map((c) => `
      <button class="ach-cat-btn" data-cat="${c}" style="padding:4px 10px;border-radius:14px;border:none;cursor:pointer;font-size:12px;background:${activeCat === c ? 'var(--ubuntu-orange)' : 'rgba(255,255,255,0.08)'};color:${activeCat === c ? '#fff' : '#D4D4D8'};">${c}</button>
    `).join('');

    catsEl.querySelectorAll('.ach-cat-btn').forEach((b) => {
      b.addEventListener('click', () => {
        activeCat = b.dataset.cat;
        render();
      });
    });

    statusEl.innerHTML = ['All', 'Unlocked', 'Locked'].map((s) => `
      <button class="ach-st-btn" data-st="${s}" style="padding:4px 9px;border-radius:6px;border:none;cursor:pointer;font-size:11.5px;background:${statusFilter === s ? '#3F3F46' : 'transparent'};color:${statusFilter === s ? '#fff' : '#A1A1AA'};">${s}</button>
    `).join('');

    statusEl.querySelectorAll('.ach-st-btn').forEach((b) => {
      b.addEventListener('click', () => {
        statusFilter = b.dataset.st;
        render();
      });
    });

    const filtered = BADGE_CATALOG.filter((b) => {
      if (activeCat !== 'All' && b.cat !== activeCat) return false;
      const isUnlocked = Boolean(unlockedMap[b.id]);
      if (statusFilter === 'Unlocked' && !isUnlocked) return false;
      if (statusFilter === 'Locked' && isUnlocked) return false;
      return true;
    });

    gridEl.innerHTML = filtered.map((b) => {
      const ts = unlockedMap[b.id];
      const unlocked = Boolean(ts);
      const rColor = rarityColors[b.rarity] || '#9CA3AF';
      const xpVal = RARITY_XP[b.rarity] || 25;
      const dateStr = ts ? new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';

      return `
        <div style="background:${unlocked ? '#24242B' : '#1C1C21'};border:1px solid ${unlocked ? rColor + '55' : 'rgba(255,255,255,0.06)'};border-radius:10px;padding:14px;display:flex;flex-direction:column;gap:8px;opacity:${unlocked ? '1' : '0.55'};">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="width:36px;height:36px;border-radius:8px;background:${unlocked ? rColor + '22' : 'rgba(255,255,255,0.05)'};color:${unlocked ? rColor : '#71717A'};display:flex;align-items:center;justify-content:center;">
              ${unlocked
                ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>'
                : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'}
            </div>
            <span style="font-size:11px;padding:2px 8px;border-radius:10px;background:${rColor}22;color:${rColor};font-weight:600;">${b.rarity} (+${xpVal} XP)</span>
          </div>
          <div style="font-weight:600;font-size:13.5px;">${b.title}</div>
          <div style="font-size:12px;color:#A1A1AA;line-height:1.4;">${b.desc}</div>
          <div style="font-size:11px;color:${unlocked ? '#4ADE80' : '#71717A'};margin-top:auto;">
            ${unlocked ? `Unlocked ${dateStr}` : 'Locked'}
          </div>
        </div>
      `;
    }).join('');
  };

  const unsub = achiveEngine.subscribe(render);
  render();
  return { destroy: unsub };
}
