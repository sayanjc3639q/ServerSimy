import { SEARCH_INDEX, COMMAND_ANSWERS, HTTP_ANSWERS } from '../data/searchIndex.js';

export function renderSearchPortal(viewport, query = '', onNavigate) {
  const q = query.trim();

  if (!q) {
    viewport.innerHTML = `
      <div style="min-height:100%;background:#FFFFFF;color:#202124;padding:48px 24px;font-family:var(--font-sans);">
        <div style="max-width:580px;margin:0 auto;text-align:center;">
          <div style="font-size:44px;font-weight:700;letter-spacing:-1px;margin-bottom:20px;">
            <span style="color:#4285F4;">G</span><span style="color:#EA4335;">o</span><span style="color:#FBBC05;">o</span><span style="color:#4285F4;">g</span><span style="color:#34A853;">l</span><span style="color:#EA4335;">e</span>
          </div>
          <input id="g-home-inp" type="text" placeholder="Search Google or type a URL" style="width:100%;padding:11px 18px;border:1px solid #DFE1E5;border-radius:24px;font-size:14px;outline:none;" />
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:26px;">
            ${[
              ['GitHub', 'https://github.com'],
              ['Vercel', 'https://vercel.com'],
              ['Render', 'https://dashboard.render.com'],
              ['AWS', 'https://console.aws.amazon.com'],
              ['GoDaddy', 'https://dcc.godaddy.com'],
              ['Upstash', 'https://console.upstash.com'],
              ['ImageKit', 'https://imagekit.io'],
              ['Resend', 'https://resend.com'],
              ['ExplainShell', 'https://explainshell.com'],
              ['Stack Overflow', 'https://stackoverflow.com/questions/cors-express'],
            ].map(([name, url]) => `
              <button class="g-sc-btn" data-url="${url}" style="background:#F8F9FA;border:1px solid #E5E7EB;border-radius:8px;padding:10px 6px;font-size:12px;cursor:pointer;color:#202124;">${name}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    const inp = viewport.querySelector('#g-home-inp');
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim()) {
        onNavigate(`https://www.google.com/search?q=${encodeURIComponent(inp.value.trim())}`);
      }
    });
    viewport.querySelectorAll('.g-sc-btn').forEach((b) => {
      b.addEventListener('click', () => onNavigate(b.dataset.url));
    });
    return;
  }

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const results = SEARCH_INDEX.filter((item) => {
    const hay = (item.title + ' ' + item.url + ' ' + item.snippet + ' ' + item.tags).toLowerCase();
    return terms.every((t) => hay.includes(t)) || terms.some((t) => hay.includes(t));
  }).slice(0, 10);

  let instantCard = '';
  const cmdKey = Object.keys(COMMAND_ANSWERS).find((k) => q.toLowerCase().includes(k));
  const httpKey = Object.keys(HTTP_ANSWERS).find((k) => q.toLowerCase().includes(k));
  if (cmdKey) {
    instantCard = `<div style="background:#F8F9FA;border:1px solid #DFE1E5;border-radius:10px;padding:14px;margin-bottom:18px;">
      <div style="font-size:12px;color:#5F6368;margin-bottom:4px;">Command Reference</div>
      <div style="font-family:monospace;font-size:14px;font-weight:700;margin-bottom:4px;">${cmdKey}</div>
      <div style="font-size:13px;">${COMMAND_ANSWERS[cmdKey]}</div>
      <a href="#" class="g-res-link" data-url="https://explainshell.com" style="font-size:12px;color:#1A0DAB;">Open in ExplainShell →</a>
    </div>`;
  } else if (httpKey) {
    instantCard = `<div style="background:#F8F9FA;border:1px solid #DFE1E5;border-radius:10px;padding:14px;margin-bottom:18px;">
      <div style="font-size:12px;color:#5F6368;margin-bottom:4px;">HTTP Status Code</div>
      <div style="font-size:14px;font-weight:600;">${HTTP_ANSWERS[httpKey]}</div>
    </div>`;
  }

  viewport.innerHTML = `
    <div style="min-height:100%;background:#FFFFFF;color:#202124;padding:18px 28px;font-family:var(--font-sans);">
      <div style="max-width:680px;">
        <div style="display:flex;align-items:center;gap:16px;padding-bottom:14px;border-bottom:1px solid #EBEBEB;margin-bottom:18px;">
          <strong style="font-size:20px;color:#4285F4;cursor:pointer;" id="g-logo-home">Google</strong>
          <input id="g-res-inp" type="text" value="${q.replace(/"/g, '&quot;')}" style="flex:1;padding:8px 14px;border:1px solid #DFE1E5;border-radius:20px;font-size:13.5px;outline:none;" />
        </div>
        ${instantCard}
        <div style="display:flex;flex-direction:column;gap:18px;">
          ${results.length ? results.map((r) => `
            <div>
              <div style="font-size:12px;color:#4D5156;">${r.url}</div>
              <a href="#" class="g-res-link" data-url="${r.url}" style="color:#1A0DAB;font-size:17px;text-decoration:none;font-weight:500;">${r.title}</a>
              <div style="font-size:13px;color:#4D5156;margin-top:2px;">${r.snippet}</div>
            </div>
          `).join('') : '<div style="color:#5F6368;font-size:14px;">No matching results found.</div>'}
        </div>
      </div>
    </div>
  `;

  viewport.querySelector('#g-logo-home').addEventListener('click', () => onNavigate('https://www.google.com'));
  viewport.querySelector('#g-res-inp').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      onNavigate(`https://www.google.com/search?q=${encodeURIComponent(e.target.value.trim())}`);
    }
  });
  viewport.querySelectorAll('.g-res-link').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigate(a.dataset.url);
    });
  });
}
