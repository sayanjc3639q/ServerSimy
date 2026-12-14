import { networkStack } from '../os/networkStack.js';
import { gitEngine } from '../os/gitEngine.js';
import { vfs } from '../os/vfs.js';
import { renderCloudPortal } from './cloudPortals.js';
import { SEARCH_INDEX } from '../data/searchIndex.js';
import { renderSearchPortal } from '../portals/searchPortal.js';
import { renderExplainShell } from '../portals/explainShellPortal.js';
import { renderDnsChecker } from '../portals/dnsCheckerPortal.js';
import { renderDevDocs } from '../portals/devDocsPortal.js';

export function renderBrowser(container) {
  const tabs = [{ id: 1, title: 'New Tab', url: 'about:newtab', history: ['about:newtab'], histIdx: 0 }];
  let activeTabId = 1;
  let nextTabId = 2;
  const globalHistory = [];
  const networkLogs = [];
  const consoleLogs = [];
  const userBookmarks = new Set();
  let devtoolsOpen = false;
  let devtoolsTab = 'network';
  let lastHtmlSource = '';

  container.innerHTML = `
    <div class="browser-app" tabindex="0" style="outline:none;position:relative;">
      <!-- Proton Tab Bar -->
      <div class="browser-tabbar" id="br-tabbar" style="display:flex;align-items:center;background:#1C1B22;padding:5px 8px;gap:5px;border-bottom:1px solid rgba(255,255,255,0.06);"></div>

      <!-- Navigation & Smart URL Toolbar -->
      <div class="browser-nav" style="position:relative;background:#2B2A33;height:42px;padding:0 10px;gap:6px;">
        <button class="browser-nav-btn" id="br-back" title="Back">&#8592;</button>
        <button class="browser-nav-btn" id="br-fwd" title="Forward">&#8594;</button>
        <button class="browser-nav-btn" id="br-reload" title="Reload">&#8635;</button>
        <button class="browser-nav-btn" id="br-home" title="Home">&#8962;</button>

        <div style="flex:1;display:flex;align-items:center;background:#1C1B22;border:1px solid rgba(255,255,255,0.12);border-radius:8px;padding:0 8px;height:30px;gap:6px;">
          <span id="br-sec-icon" title="Connection Security" style="font-size:12px;color:#4ADE80;display:flex;align-items:center;">🔒</span>
          <input type="text" class="browser-url-input" id="br-url" placeholder="Search with Google or enter address" spellcheck="false" autocomplete="off" style="border:none;background:transparent;height:100%;padding:0;flex:1;" />
          <button id="br-star" title="Bookmark this page" style="background:transparent;border:none;color:#A1A1AA;cursor:pointer;font-size:14px;padding:0 2px;">☆</button>
        </div>

        <button class="browser-nav-btn" id="br-dl-btn" title="Downloads (Ctrl+J)">↓</button>
        <button class="browser-nav-btn" id="br-dt-btn" title="Developer Tools (F12)" style="font-family:monospace;font-size:11px;font-weight:700;">&lt;/&gt;</button>
        <button class="browser-nav-btn" id="br-menu-btn" title="Application Menu">☰</button>

        <div id="br-omnibox-dd" style="display:none;position:absolute;top:40px;left:120px;right:100px;background:#2B2A33;border:1px solid rgba(255,255,255,0.14);border-radius:8px;box-shadow:0 12px 30px rgba(0,0,0,0.6);z-index:200;overflow:hidden;"></div>
        <div id="br-app-menu" style="display:none;position:absolute;top:40px;right:10px;width:210px;background:#2B2A33;border:1px solid rgba(255,255,255,0.14);border-radius:8px;box-shadow:0 12px 30px rgba(0,0,0,0.6);z-index:210;padding:6px;"></div>
      </div>

      <!-- Bookmarks Bar -->
      <div class="browser-bookmarks" id="br-bookmarks" style="position:relative;background:#2B2A33;">
        ${['Cloud & Deploy', 'APIs & DB', 'Docs', 'Dev Tools', 'Learn & Q&A'].map((cat) => `
          <button class="bookmark-pill br-folder-btn" data-cat="${cat}">${cat} ▾</button>
        `).join('')}
        <div id="br-folder-dd" style="display:none;position:absolute;top:28px;left:10px;min-width:220px;background:#2B2A33;border:1px solid rgba(255,255,255,0.14);border-radius:8px;box-shadow:0 12px 30px rgba(0,0,0,0.6);z-index:200;padding:4px;"></div>
      </div>

      <!-- 2px Loading Progress Bar -->
      <div id="br-progress" style="height:2px;width:0%;background:#00DDFF;transition:width 0.25s ease;opacity:0;"></div>

      <!-- Viewport -->
      <div class="browser-viewport" id="br-viewport" style="flex:1;"></div>

      <!-- Collapsible DevTools Drawer -->
      <div id="br-devtools" style="display:none;height:190px;background:#18181B;border-top:2px solid #3F3F46;flex-direction:column;">
        <div style="height:30px;background:#232328;display:flex;align-items:center;justify-content:space-between;padding:0 10px;border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex;gap:6px;">
            <button class="dt-tab files-btn" data-dt="console" style="padding:2px 10px;font-size:11.5px;">Console</button>
            <button class="dt-tab files-btn" data-dt="network" style="padding:2px 10px;font-size:11.5px;">Network</button>
            <button class="dt-tab files-btn" data-dt="inspector" style="padding:2px 10px;font-size:11.5px;">Inspector</button>
          </div>
          <button id="dt-close" class="files-btn" style="padding:1px 7px;">×</button>
        </div>
        <div id="dt-body" style="flex:1;overflow:auto;padding:8px 12px;font-family:var(--font-mono);font-size:12px;"></div>
      </div>
    </div>
  `;

  const root = container.querySelector('.browser-app');
  const tabbar = container.querySelector('#br-tabbar');
  const urlInput = container.querySelector('#br-url');
  const secIcon = container.querySelector('#br-sec-icon');
  const starBtn = container.querySelector('#br-star');
  const progress = container.querySelector('#br-progress');
  const viewport = container.querySelector('#br-viewport');
  const devtools = container.querySelector('#br-devtools');
  const dtBody = container.querySelector('#dt-body');
  const appMenu = container.querySelector('#br-app-menu');
  const omniboxDd = container.querySelector('#br-omnibox-dd');
  const folderDd = container.querySelector('#br-folder-dd');

  const getActiveTab = () => tabs.find((t) => t.id === activeTabId) || tabs[0];

  const renderDevTools = () => {
    if (!devtoolsOpen) return;
    container.querySelectorAll('.dt-tab').forEach((b) => {
      b.style.background = b.dataset.dt === devtoolsTab ? 'var(--ubuntu-orange)' : '';
      b.style.color = b.dataset.dt === devtoolsTab ? '#fff' : '';
    });

    if (devtoolsTab === 'network') {
      dtBody.innerHTML = networkLogs.length
        ? `<table style="width:100%;border-collapse:collapse;"><thead><tr style="color:#A1A1AA;text-align:left;border-bottom:1px solid #27272A;"><th>Status</th><th>Method</th><th>URL</th><th>Time</th></tr></thead><tbody>${networkLogs.slice(-15).reverse().map((l) => `<tr><td style="color:${l.ok ? '#4ADE80' : '#F87171'};">${l.status}</td><td>GET</td><td>${escapeHtml(l.url)}</td><td>${l.ms}ms</td></tr>`).join('')}</tbody></table>`
        : '<div style="color:#71717A;">Perform a request or reload the page to see network activity.</div>';
    } else if (devtoolsTab === 'console') {
      dtBody.innerHTML = `
        <div id="dt-con-lines">${consoleLogs.map((c) => `<div style="color:${c.err ? '#F87171' : '#D4D4D8'};margin-bottom:3px;">${escapeHtml(c.msg)}</div>`).join('') || '<div style="color:#71717A;">Console ready.</div>'}</div>
        <div style="display:flex;gap:6px;margin-top:8px;border-top:1px solid #27272A;padding-top:6px;">
          <span style="color:#38BDF8;">&gt;</span>
          <input id="dt-con-inp" type="text" style="flex:1;background:transparent;border:none;outline:none;color:#fff;font-family:var(--font-mono);font-size:12px;" placeholder="Evaluate JavaScript..." />
        </div>`;
      const inp = dtBody.querySelector('#dt-con-inp');
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && inp.value.trim()) {
          try {
            const out = Function(`"use strict";return (${inp.value})`)();
            consoleLogs.push({ msg: `> ${inp.value}\n< ${String(out)}`, err: false });
          } catch (err) {
            consoleLogs.push({ msg: `Uncaught ${err.message}`, err: true });
          }
          renderDevTools();
        }
      });
    } else {
      dtBody.innerHTML = `<pre style="color:#93C5FD;white-space:pre-wrap;">${escapeHtml(lastHtmlSource || '<!-- No HTML source -->')}</pre>`;
    }
  };

  const renderTabs = () => {
    tabbar.innerHTML = '';
    for (const tab of tabs) {
      const el = document.createElement('div');
      const active = tab.id === activeTabId;
      el.style.cssText = `
        display:flex;align-items:center;gap:8px;padding:0 10px;height:30px;border-radius:6px;
        font-size:12px;cursor:pointer;max-width:200px;min-width:90px;
        background:${active ? '#42414D' : 'transparent'};
        color:${active ? '#FFFFFF' : '#A1A1AA'};
        box-shadow:${active ? '0 1px 4px rgba(0,0,0,0.35)' : 'none'};
      `;
      el.innerHTML = `<span style="font-size:11px;">🌐</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${escapeHtml(tab.title)}</span>`;
      if (tabs.length > 1) {
        const closeBtn = document.createElement('span');
        closeBtn.textContent = '×';
        closeBtn.style.cssText = 'font-size:14px;opacity:0.7;padding:0 2px;';
        closeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = tabs.indexOf(tab);
          tabs.splice(idx, 1);
          if (activeTabId === tab.id) activeTabId = tabs[Math.max(0, idx - 1)].id;
          renderTabs();
          navigate(getActiveTab().url, false);
        });
        el.appendChild(closeBtn);
      }
      el.addEventListener('click', () => {
        activeTabId = tab.id;
        renderTabs();
        navigate(tab.url, false);
      });
      tabbar.appendChild(el);
    }

    const addBtn = document.createElement('button');
    addBtn.textContent = '+';
    addBtn.title = 'New Tab (Ctrl+T)';
    addBtn.style.cssText = 'background:transparent;border:none;color:#A1A1AA;font-size:17px;cursor:pointer;padding:0 8px;';
    addBtn.addEventListener('click', () => {
      const t = { id: nextTabId++, title: 'New Tab', url: 'about:newtab', history: ['about:newtab'], histIdx: 0 };
      tabs.push(t);
      activeTabId = t.id;
      renderTabs();
      navigate('about:newtab', false);
    });
    tabbar.appendChild(addBtn);
  };

  const navigate = (url, pushHistory = true) => {
    const clean = url.trim();
    if (!clean) return;
    const tab = getActiveTab();
    tab.url = clean;
    urlInput.value = clean === 'about:newtab' ? '' : clean;
    starBtn.textContent = userBookmarks.has(clean) ? '★' : '☆';
    starBtn.style.color = userBookmarks.has(clean) ? '#38BDF8' : '#A1A1AA';
    secIcon.textContent = clean.startsWith('https://') ? '🔒' : 'ⓘ';
    secIcon.style.color = clean.startsWith('https://') ? '#4ADE80' : '#A1A1AA';

    if (pushHistory) {
      tab.history.splice(tab.histIdx + 1);
      tab.history.push(clean);
      tab.histIdx = tab.history.length - 1;
      if (!clean.startsWith('about:')) globalHistory.unshift({ url: clean, time: new Date().toLocaleTimeString() });
    }

    progress.style.opacity = '1';
    progress.style.width = '70%';
    setTimeout(() => { progress.style.width = '100%'; }, 120);
    setTimeout(() => { progress.style.opacity = '0'; progress.style.width = '0%'; }, 320);

    if (clean === 'about:newtab') {
      tab.title = 'New Tab';
      renderTabs();
      renderNewTab(viewport, (u) => navigate(u, true));
      return;
    }

    if (clean === 'about:history') {
      tab.title = 'History';
      renderTabs();
      viewport.innerHTML = `<div style="min-height:100%;background:#1C1B22;color:#FBFBFE;padding:24px;"><h2 style="margin-bottom:12px;">History</h2>${globalHistory.map((h) => `<div style="padding:6px 0;border-bottom:1px solid #2B2A33;font-size:13px;"><span style="color:#A1A1AA;margin-right:10px;">${h.time}</span><a href="#" class="ab-link" data-url="${h.url}" style="color:#38BDF8;">${escapeHtml(h.url)}</a></div>`).join('') || '<div style="color:#A1A1AA;">No history yet.</div>'}</div>`;
      viewport.querySelectorAll('.ab-link').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); navigate(a.dataset.url, true); }));
      return;
    }

    if (clean === 'about:downloads') {
      tab.title = 'Downloads';
      renderTabs();
      const files = vfs.readdir('/home/ubuntu/Downloads') || [];
      viewport.innerHTML = `<div style="min-height:100%;background:#1C1B22;color:#FBFBFE;padding:24px;"><h2 style="margin-bottom:12px;">Downloads</h2>${files.map((f) => `<div style="padding:8px 0;border-bottom:1px solid #2B2A33;font-size:13px;">📄 ${f.name}</div>`).join('') || '<div style="color:#A1A1AA;">No downloads yet.</div>'}</div>`;
      return;
    }

    const res = networkStack.resolveUrl(clean);
    networkLogs.push({ url: clean, status: res.ok ? (res.status || 200) : res.code, ok: res.ok, ms: Math.floor(Math.random() * 35) + 8 });

    if (!res.ok) {
      tab.title = 'Problem loading page';
      renderTabs();
      consoleLogs.push({ msg: `GET ${clean} net::${res.code} (${res.message})`, err: true });
      viewport.innerHTML = `
        <div style="min-height:100%;background:#1C1B22;color:#FBFBFE;padding:56px 32px;font-family:var(--font-sans);">
          <div style="max-width:560px;margin:0 auto;">
            <h2 style="font-size:22px;margin-bottom:10px;">Unable to connect</h2>
            <p style="color:#CFCFD8;font-size:14px;line-height:1.5;margin-bottom:18px;">Firefox can’t establish a connection to the server at <strong>${escapeHtml(clean)}</strong>.<br><span style="color:#A1A1AA;font-size:12.5px;">${res.message} (${res.code})</span></p>
            <button id="ff-try-again" style="background:#0060DF;color:#fff;border:none;padding:8px 18px;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;">Try Again</button>
          </div>
        </div>
      `;
      viewport.querySelector('#ff-try-again').addEventListener('click', () => navigate(clean, false));
      renderDevTools();
      return;
    }

    if (res.portal === 'router') { tab.title = 'Home Gateway Router'; renderTabs(); renderRouterPortal(viewport); }
    else if (res.portal === 'ddns') { tab.title = 'DDNS Portal'; renderTabs(); renderDdnsPortal(viewport); }
    else if (res.portal === 'vscode-download') { tab.title = 'Visual Studio Code'; renderTabs(); renderVSCodeDownloadPortal(viewport); }
    else if (res.portal === 'github') { tab.title = 'GitHub'; renderTabs(); renderGitHubPortal(viewport, res.path, (u) => navigate(u, true)); }
    else if (res.portal === 'cloud') {
      tab.title = res.host;
      renderTabs();
      if (res.service === 'google') {
        const params = new URLSearchParams(res.search || '');
        renderSearchPortal(viewport, params.get('q') || '', (u) => navigate(u, true));
      } else if (res.service === 'explainshell') renderExplainShell(viewport);
      else if (res.service === 'dnschecker') renderDnsChecker(viewport);
      else if (res.service === 'devdocs') renderDevDocs(viewport, res.path || '/');
      else renderCloudPortal(viewport, res.service, (u) => navigate(u, true));
    } else {
      tab.title = clean.replace(/^https?:\/\//, '');
      renderTabs();
      lastHtmlSource = res.body || '';
      if (res.contentType && res.contentType.includes('application/json')) {
        viewport.innerHTML = `<pre style="padding:16px;font-family:monospace;font-size:13px;">${escapeHtml(res.body)}</pre>`;
      } else {
        const iframe = document.createElement('iframe');
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.border = 'none';
        iframe.srcdoc = res.body;
        viewport.innerHTML = '';
        viewport.appendChild(iframe);
      }
    }
    renderDevTools();
  };

  container.querySelector('#br-back').addEventListener('click', () => { const t = getActiveTab(); if (t.histIdx > 0) { t.histIdx--; navigate(t.history[t.histIdx], false); } });
  container.querySelector('#br-fwd').addEventListener('click', () => { const t = getActiveTab(); if (t.histIdx < t.history.length - 1) { t.histIdx++; navigate(t.history[t.histIdx], false); } });
  container.querySelector('#br-reload').addEventListener('click', () => navigate(getActiveTab().url, false));
  container.querySelector('#br-home').addEventListener('click', () => navigate('about:newtab', true));
  container.querySelector('#br-dl-btn').addEventListener('click', () => navigate('about:downloads', true));

  starBtn.addEventListener('click', () => {
    const u = getActiveTab().url;
    if (u === 'about:newtab') return;
    if (userBookmarks.has(u)) userBookmarks.delete(u);
    else userBookmarks.add(u);
    starBtn.textContent = userBookmarks.has(u) ? '★' : '☆';
    starBtn.style.color = userBookmarks.has(u) ? '#38BDF8' : '#A1A1AA';
  });

  const toggleDevTools = () => {
    devtoolsOpen = !devtoolsOpen;
    devtools.style.display = devtoolsOpen ? 'flex' : 'none';
    renderDevTools();
  };

  container.querySelector('#br-dt-btn').addEventListener('click', toggleDevTools);
  container.querySelector('#dt-close').addEventListener('click', toggleDevTools);
  container.querySelectorAll('.dt-tab').forEach((b) => b.addEventListener('click', () => { devtoolsTab = b.dataset.dt; renderDevTools(); }));

  container.querySelector('#br-menu-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    appMenu.innerHTML = `
      <button class="te-dd-item" data-act="newtab" style="width:100%;background:transparent;border:none;color:#fff;padding:6px 10px;text-align:left;cursor:pointer;font-size:12.5px;">New Tab (Ctrl+T)</button>
      <button class="te-dd-item" data-act="history" style="width:100%;background:transparent;border:none;color:#fff;padding:6px 10px;text-align:left;cursor:pointer;font-size:12.5px;">History (Ctrl+H)</button>
      <button class="te-dd-item" data-act="downloads" style="width:100%;background:transparent;border:none;color:#fff;padding:6px 10px;text-align:left;cursor:pointer;font-size:12.5px;">Downloads (Ctrl+J)</button>
      <button class="te-dd-item" data-act="devtools" style="width:100%;background:transparent;border:none;color:#fff;padding:6px 10px;text-align:left;cursor:pointer;font-size:12.5px;">Web Developer Tools (F12)</button>
    `;
    appMenu.style.display = appMenu.style.display === 'block' ? 'none' : 'block';
    appMenu.querySelectorAll('.te-dd-item').forEach((b) => b.addEventListener('click', () => {
      appMenu.style.display = 'none';
      if (b.dataset.act === 'newtab') { const t = { id: nextTabId++, title: 'New Tab', url: 'about:newtab', history: ['about:newtab'], histIdx: 0 }; tabs.push(t); activeTabId = t.id; renderTabs(); navigate('about:newtab', false); }
      else if (b.dataset.act === 'history') navigate('about:history', true);
      else if (b.dataset.act === 'downloads') navigate('about:downloads', true);
      else if (b.dataset.act === 'devtools') toggleDevTools();
    }));
  });

  root.addEventListener('keydown', (e) => {
    if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i')) { e.preventDefault(); toggleDevTools(); }
    else if (e.ctrlKey && e.key.toLowerCase() === 'h') { e.preventDefault(); navigate('about:history', true); }
    else if (e.ctrlKey && e.key.toLowerCase() === 'j') { e.preventDefault(); navigate('about:downloads', true); }
  });

  const isDirectUrl = (val) => {
    if (/^https?:\/\//i.test(val) || val.startsWith('about:')) return true;
    if (/\s/.test(val)) return false;
    if (/^localhost(:\d+)?(\/.*)?$/i.test(val)) return true;
    if (/^\d{1,3}(\.\d{1,3}){3}(:\d+)?(\/.*)?$/.test(val)) return true;
    if (/^[a-z0-9.-]+\.[a-z]{2,}(:\d+)?(\/.*)?$/i.test(val)) return true;
    return false;
  };

  const handleInputSubmit = (raw) => {
    const val = raw.trim();
    if (!val) return;
    omniboxDd.style.display = 'none';
    if (isDirectUrl(val)) navigate(val, true);
    else navigate(`https://www.google.com/search?q=${encodeURIComponent(val)}`, true);
  };

  urlInput.addEventListener('input', () => {
    const q = urlInput.value.trim().toLowerCase();
    if (!q) { omniboxDd.style.display = 'none'; return; }
    const matches = SEARCH_INDEX.filter((x) => (x.title + x.url + x.tags).toLowerCase().includes(q)).slice(0, 5);
    omniboxDd.innerHTML = matches.map((m) => `<div class="omni-item" data-url="${m.url}" style="padding:8px 12px;cursor:pointer;font-size:12.5px;border-bottom:1px solid rgba(255,255,255,0.06);"><div style="color:#fff;font-weight:500;">${m.title}</div><div style="color:#9CA3AF;font-size:11px;">${m.url}</div></div>`).join('') + `<div class="omni-item" data-search="${urlInput.value.trim()}" style="padding:8px 12px;cursor:pointer;font-size:12.5px;color:#93C5FD;">Search with Google for "${escapeHtml(urlInput.value.trim())}"</div>`;
    omniboxDd.style.display = 'block';
    omniboxDd.querySelectorAll('.omni-item').forEach((el) => el.addEventListener('mousedown', () => {
      if (el.dataset.url) navigate(el.dataset.url, true);
      else handleInputSubmit(el.dataset.search);
      omniboxDd.style.display = 'none';
    }));
  });

  urlInput.addEventListener('blur', () => setTimeout(() => { omniboxDd.style.display = 'none'; }, 150));
  urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleInputSubmit(urlInput.value || 'about:newtab'); });

  container.querySelectorAll('.br-folder-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const items = SEARCH_INDEX.filter((x) => x.cat === btn.dataset.cat);
      folderDd.style.left = `${btn.offsetLeft}px`;
      folderDd.innerHTML = items.map((it) => `<div class="folder-item" data-url="${it.url}" style="padding:6px 10px;cursor:pointer;font-size:12px;color:#E4E4E7;border-radius:4px;">${it.title}</div>`).join('');
      folderDd.style.display = 'block';
      folderDd.querySelectorAll('.folder-item').forEach((fi) => fi.addEventListener('click', () => { folderDd.style.display = 'none'; navigate(fi.dataset.url, true); }));
    });
  });

  document.addEventListener('click', () => { folderDd.style.display = 'none'; appMenu.style.display = 'none'; });

  renderTabs();
  navigate('about:newtab', false);
}

function renderNewTab(viewport, onNavigate) {
  const shortcuts = [
    ['GitHub', 'https://github.com', '#24292E'],
    ['Vercel', 'https://vercel.com', '#000000'],
    ['Render', 'https://dashboard.render.com', '#46E3B7'],
    ['AWS Console', 'https://console.aws.amazon.com', '#232F3E'],
    ['GoDaddy', 'https://dcc.godaddy.com', '#00A4A6'],
    ['Upstash', 'https://console.upstash.com', '#00E9A3'],
    ['Router', 'http://192.168.1.1', '#2563EB'],
    ['localhost:3000', 'http://localhost:3000', '#E95420'],
  ];
  viewport.innerHTML = `
    <div style="min-height:100%;background:#2B2A33;color:#FBFBFE;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:22px;">
        <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#FF7139" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10"/></svg>
        <span style="font-size:30px;font-weight:700;">Firefox</span>
      </div>
      <input id="nt-search" type="text" placeholder="Search with Google or enter address..." style="width:100%;max-width:560px;height:44px;background:#383742;border:1px solid rgba(255,255,255,0.14);border-radius:10px;padding:0 16px;color:#fff;font-size:14px;outline:none;box-shadow:0 4px 14px rgba(0,0,0,0.25);" />
      <div style="display:grid;grid-template-columns:repeat(4,96px);gap:14px;margin-top:28px;">
        ${shortcuts.map(([name, url, bg]) => `
          <button class="nt-sc" data-url="${url}" style="background:transparent;border:none;color:#FBFBFE;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;font-size:11.5px;">
            <div style="width:54px;height:54px;border-radius:12px;background:${bg};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;box-shadow:0 4px 12px rgba(0,0,0,0.3);">${name.slice(0, 2).toUpperCase()}</div>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:90px;">${name}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
  const inp = viewport.querySelector('#nt-search');
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && inp.value.trim()) {
      const val = inp.value.trim();
      onNavigate(/^https?:\/\//i.test(val) || /^localhost/.test(val) || /^\d+\.\d+/.test(val) ? val : `https://www.google.com/search?q=${encodeURIComponent(val)}`);
    }
  });
  viewport.querySelectorAll('.nt-sc').forEach((b) => b.addEventListener('click', () => onNavigate(b.dataset.url)));
}

function renderVSCodeDownloadPortal(viewport) {
  viewport.innerHTML = `<div style="min-height:100%;background:#1E1E1E;color:#FFFFFF;padding:40px 32px;"><div style="max-width:600px;margin:0 auto;"><h1 style="font-size:26px;margin-bottom:8px;">Visual Studio Code</h1><p style="color:#A1A1AA;margin-bottom:24px;">Code editing. Redefined.</p><div style="background:#252526;border:1px solid #3C3C3C;border-radius:8px;padding:20px;"><div style="font-weight:600;margin-bottom:8px;">Ubuntu / Debian (.deb) — x64</div><button id="vs-dl-install" style="background:#007ACC;color:#fff;border:none;padding:10px 18px;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;">${networkStack.vscodeInstalled ? 'Installed (v1.95.0)' : 'Download & Install .deb'}</button></div></div></div>`;
  const btn = viewport.querySelector('#vs-dl-install');
  btn.addEventListener('click', () => { networkStack.vscodeInstalled = true; networkStack.notify(); btn.textContent = 'Installed (v1.95.0)'; });
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderRouterPortal(viewport) {
  viewport.innerHTML = `<div class="portal-page"><div class="portal-header"><div><h2 style="font-size:18px;">Home Gateway Router</h2></div><span style="background:#DCFCE7;color:#166534;padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600;">WAN Connected</span></div><div class="portal-card"><h3>WAN &amp; LAN Status</h3><div class="portal-grid"><div><strong>Public WAN IP:</strong> ${networkStack.wanIp}</div><div><strong>Gateway LAN IP:</strong> ${networkStack.gatewayIp}</div><div><strong>ISP CGNAT:</strong> ${networkStack.cgnatEnabled ? 'Active' : 'Disabled'}</div><div><strong>Ubuntu MAC:</strong> ${networkStack.macAddress}</div></div></div><div class="portal-card"><h3>NAT Port Forwarding</h3><table class="portal-table"><thead><tr><th>Ext Port</th><th>Internal IP</th><th>Int Port</th><th>Protocol</th><th>Action</th></tr></thead><tbody id="rt-fwd-body"></tbody></table><div class="portal-form-row"><input class="portal-input" id="rt-ext-port" type="number" value="80" style="width:100px;" /><input class="portal-input" id="rt-int-ip" value="${networkStack.lanIp}" style="width:130px;" /><input class="portal-input" id="rt-int-port" type="number" value="80" style="width:100px;" /><select class="portal-select" id="rt-proto"><option value="TCP">TCP</option></select><button class="portal-btn" id="rt-add-fwd">Add Rule</button></div></div></div>`;
  const refresh = () => {
    viewport.querySelector('#rt-fwd-body').innerHTML = networkStack.portForwards.map((f, i) => `<tr><td>${f.extPort}</td><td>${f.intIp}</td><td>${f.intPort}</td><td>${f.proto}</td><td><button class="portal-btn danger rt-del" data-idx="${i}">Delete</button></td></tr>`).join('') || '<tr><td colspan="5" style="color:#6B7280;">No rules</td></tr>';
    viewport.querySelectorAll('.rt-del').forEach((b) => b.addEventListener('click', () => { networkStack.portForwards.splice(Number(b.dataset.idx), 1); networkStack.notify(); refresh(); }));
  };
  viewport.querySelector('#rt-add-fwd').addEventListener('click', () => {
    networkStack.portForwards.push({ extPort: parseInt(viewport.querySelector('#rt-ext-port').value, 10), intIp: viewport.querySelector('#rt-int-ip').value.trim(), intPort: parseInt(viewport.querySelector('#rt-int-port').value, 10), proto: 'TCP', enabled: true });
    networkStack.notify(); refresh();
  });
  refresh();
}

function renderDdnsPortal(viewport) {
  viewport.innerHTML = `<div class="portal-page"><div class="portal-header"><h2 style="font-size:18px;">Dynamic DNS Control Panel</h2></div><div class="portal-card"><h3>Configured A-Records</h3><table class="portal-table"><thead><tr><th>Hostname</th><th>Type</th><th>Points To</th><th>Action</th></tr></thead><tbody id="ddns-body"></tbody></table><div class="portal-form-row"><input class="portal-input" id="ddns-host" value="mysite.ddns.net" style="width:200px;" /><input class="portal-input" id="ddns-ip" value="${networkStack.wanIp}" style="width:150px;" /><button class="portal-btn" id="ddns-save">Save A-Record</button></div></div></div>`;
  const refresh = () => {
    viewport.querySelector('#ddns-body').innerHTML = Object.entries(networkStack.ddnsRecords).map(([h, ip]) => `<tr><td>${h}</td><td>A</td><td>${ip}</td><td><button class="portal-btn danger ddns-del" data-host="${h}">Delete</button></td></tr>`).join('') || '<tr><td colspan="4" style="color:#6B7280;">No records</td></tr>';
    viewport.querySelectorAll('.ddns-del').forEach((b) => b.addEventListener('click', () => { delete networkStack.ddnsRecords[b.dataset.host]; networkStack.notify(); refresh(); }));
  };
  viewport.querySelector('#ddns-save').addEventListener('click', () => {
    const h = viewport.querySelector('#ddns-host').value.trim().toLowerCase();
    const ip = viewport.querySelector('#ddns-ip').value.trim();
    if (h && ip) { networkStack.ddnsRecords[h] = ip; networkStack.notify(); refresh(); }
  });
  refresh();
}

function renderGitHubPortal(viewport, path = '/', onNavigate) {
  const parts = path.split('/').filter(Boolean);
  const repo = parts.length >= 2 ? gitEngine.githubRepos.get(parts[1]) : null;
  if (repo) {
    const bData = repo.branches[Object.keys(repo.branches)[0] || 'main'] || { commits: [], files: {} };
    viewport.innerHTML = `<div style="min-height:100%;background:#0D1117;color:#C9D1D9;padding:24px;"><div style="max-width:860px;margin:0 auto;"><h3><a href="#" id="gh-home" style="color:#58A6FF;">${repo.owner}</a> / ${repo.name}</h3><div style="background:#161B22;border:1px solid #30363D;border-radius:6px;margin-top:14px;">${Object.keys(bData.files).map((f) => `<div style="padding:8px 14px;border-bottom:1px solid #21262D;">📄 ${escapeHtml(f)}</div>`).join('') || '<div style="padding:14px;color:#8B949E;">Empty repository</div>'}</div></div></div>`;
    viewport.querySelector('#gh-home').addEventListener('click', (e) => { e.preventDefault(); onNavigate('https://github.com'); });
    return;
  }
  const repos = [...gitEngine.githubRepos.values()];
  viewport.innerHTML = `<div style="min-height:100%;background:#0D1117;color:#C9D1D9;padding:24px;"><div style="max-width:860px;margin:0 auto;"><h2>GitHub — ${gitEngine.ghAuth.user}</h2><div style="margin-top:14px;display:flex;flex-direction:column;gap:10px;">${repos.map((r) => `<div class="gh-card" data-url="https://github.com/${r.owner}/${r.name}" style="background:#161B22;border:1px solid #30363D;border-radius:6px;padding:14px;cursor:pointer;"><strong style="color:#58A6FF;">${r.owner}/${r.name}</strong></div>`).join('') || '<div style="color:#8B949E;">No repositories yet.</div>'}</div></div></div>`;
  viewport.querySelectorAll('.gh-card').forEach((c) => c.addEventListener('click', () => onNavigate(c.dataset.url)));
}
