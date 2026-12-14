import { vfs } from '../os/vfs.js';

export function renderTextEditor(container, initialPath = '') {
  let nextUntitled = 1;
  const tabs = [];
  let activeTabId = null;

  let showLineNumbers = true;
  let wordWrap = true;
  let showStatusBar = true;
  let fontSize = 13;

  const detectMode = (path) => {
    if (!path) return 'Plain Text';
    if (path.endsWith('.js')) return 'JavaScript';
    if (path.endsWith('.json')) return 'JSON';
    if (path.endsWith('.html')) return 'HTML';
    if (path.endsWith('.css')) return 'CSS';
    if (path.endsWith('.sh')) return 'Shell Script';
    if (path.endsWith('.md')) return 'Markdown';
    if (path.includes('/etc/nginx/')) return 'Nginx Config';
    return 'Plain Text';
  };

  const createTab = (path = '', content = '') => {
    const id = Date.now() + Math.random();
    const title = path ? path.split('/').pop() : `Untitled Document ${nextUntitled++}`;
    tabs.push({ id, path, title, content, dirty: false });
    activeTabId = id;
  };

  if (initialPath && vfs.exists(initialPath) && vfs.stat(initialPath)?.type === 'file') {
    createTab(initialPath, vfs.readFile(initialPath) || '');
  } else {
    createTab('', '');
  }

  container.innerHTML = `
    <div class="te-root" style="flex:1;display:flex;flex-direction:column;background:#1E1E22;color:#F4F4F5;overflow:hidden;position:relative;font-family:var(--font-sans);">
      <!-- Menubar -->
      <div class="te-menubar" style="height:28px;background:#28282D;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;padding:0 6px;gap:2px;font-size:12.5px;position:relative;z-index:30;">
        ${['File', 'Edit', 'Search', 'View', 'Tools', 'Help'].map((m) => `
          <button class="te-menu-btn" data-menu="${m}" style="background:transparent;border:none;color:#E4E4E7;padding:3px 9px;border-radius:4px;cursor:pointer;font-size:12.5px;">${m}</button>
        `).join('')}
        <div id="te-menu-dd" style="display:none;position:absolute;top:28px;left:6px;min-width:220px;background:#28282E;border:1px solid rgba(255,255,255,0.14);border-radius:8px;box-shadow:0 12px 30px rgba(0,0,0,0.55);padding:4px;z-index:50;"></div>
      </div>

      <!-- Tab Bar + Quick Actions -->
      <div style="height:34px;background:#232328;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;padding-right:8px;">
        <div id="te-tabs" style="display:flex;align-items:center;overflow-x:auto;flex:1;height:100%;"></div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button id="te-btn-open" class="files-btn" style="padding:3px 9px;font-size:11.5px;">Open</button>
          <button id="te-btn-save" class="files-btn" style="padding:3px 9px;font-size:11.5px;background:var(--ubuntu-orange);color:#fff;">Save</button>
        </div>
      </div>

      <!-- Find / Replace Bar -->
      <div id="te-findbar" style="display:none;background:#26262C;border-bottom:1px solid rgba(255,255,255,0.08);padding:6px 10px;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px;">
        <input id="te-find-inp" type="text" placeholder="Find..." style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);border-radius:4px;padding:3px 8px;width:160px;" />
        <button id="te-find-next" class="files-btn">Next</button>
        <input id="te-rep-inp" type="text" placeholder="Replace..." style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);border-radius:4px;padding:3px 8px;width:150px;" />
        <button id="te-rep-all" class="files-btn">Replace All</button>
        <span id="te-find-count" style="color:#A1A1AA;"></span>
        <button id="te-find-close" class="files-btn" style="margin-left:auto;">×</button>
      </div>

      <!-- Editor Workspace -->
      <div style="flex:1;display:flex;overflow:hidden;position:relative;">
        <div id="te-gutter" style="width:46px;background:#1A1A1E;color:#71717A;font-family:var(--font-mono);font-size:13px;line-height:1.5;padding:10px 8px 10px 0;text-align:right;overflow:hidden;user-select:none;border-right:1px solid rgba(255,255,255,0.06);"></div>
        <textarea id="te-area" spellcheck="false" style="flex:1;background:#1E1E22;color:#F4F4F5;border:none;outline:none;padding:10px 12px;font-family:var(--font-mono);font-size:13px;line-height:1.5;resize:none;tab-size:2;"></textarea>
      </div>

      <!-- Bottom Status Bar -->
      <div id="te-statusbar" style="height:24px;background:#232328;border-top:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-size:11.5px;color:#A1A1AA;">
        <span id="te-st-path">Unsaved</span>
        <span id="te-st-meta">Ln 1, Col 1  |  Spaces: 2  |  UTF-8  |  Plain Text</span>
      </div>

      <!-- Modal Overlay (Open / Save As / Stats / Help) -->
      <div id="te-modal" style="display:none;position:absolute;inset:0;background:rgba(0,0,0,0.6);z-index:80;align-items:center;justify-content:center;">
        <div id="te-modal-card" style="width:420px;max-width:92%;background:#28282E;border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:16px;box-shadow:0 18px 40px rgba(0,0,0,0.65);"></div>
      </div>
    </div>
  `;

  const tabsEl = container.querySelector('#te-tabs');
  const gutter = container.querySelector('#te-gutter');
  const area = container.querySelector('#te-area');
  const statusBar = container.querySelector('#te-statusbar');
  const stPath = container.querySelector('#te-st-path');
  const stMeta = container.querySelector('#te-st-meta');
  const menuDd = container.querySelector('#te-menu-dd');
  const findBar = container.querySelector('#te-findbar');
  const modal = container.querySelector('#te-modal');
  const modalCard = container.querySelector('#te-modal-card');

  const getTab = () => tabs.find((t) => t.id === activeTabId) || tabs[0];

  const updateStatusAndGutter = () => {
    const tab = getTab();
    const lines = area.value.split('\n');
    gutter.style.display = showLineNumbers ? 'block' : 'none';
    gutter.style.fontSize = `${fontSize}px`;
    area.style.fontSize = `${fontSize}px`;
    area.style.whiteSpace = wordWrap ? 'pre-wrap' : 'pre';
    statusBar.style.display = showStatusBar ? 'flex' : 'none';

    gutter.innerHTML = Array.from({ length: lines.length }, (_, i) => i + 1).join('<br>');

    const pos = area.selectionStart || 0;
    const before = area.value.slice(0, pos).split('\n');
    const ln = before.length;
    const col = before[before.length - 1].length + 1;

    stPath.textContent = tab.path || 'Unsaved';
    stMeta.textContent = `Ln ${ln}, Col ${col}  |  Spaces: 2  |  UTF-8  |  ${detectMode(tab.path)}`;
  };

  const renderTabs = () => {
    tabsEl.innerHTML = '';
    for (const t of tabs) {
      const btn = document.createElement('div');
      btn.style.cssText = `height:100%;padding:0 12px;display:flex;align-items:center;gap:8px;font-size:12px;cursor:pointer;border-right:1px solid rgba(255,255,255,0.06);background:${t.id === activeTabId ? '#1E1E22' : 'transparent'};color:${t.id === activeTabId ? '#fff' : '#A1A1AA'};border-top:2px solid ${t.id === activeTabId ? 'var(--ubuntu-orange)' : 'transparent'};white-space:nowrap;`;
      btn.innerHTML = `<span>${t.title}${t.dirty ? ' *' : ''}</span><span class="te-tab-x" style="opacity:0.7;font-size:14px;">×</span>`;
      btn.addEventListener('click', (e) => {
        if (e.target.classList.contains('te-tab-x')) {
          if (tabs.length === 1) return;
          const idx = tabs.indexOf(t);
          tabs.splice(idx, 1);
          if (activeTabId === t.id) activeTabId = tabs[Math.max(0, idx - 1)].id;
          loadActiveTab();
          return;
        }
        activeTabId = t.id;
        loadActiveTab();
      });
      tabsEl.appendChild(btn);
    }
    const addBtn = document.createElement('button');
    addBtn.textContent = '+';
    addBtn.title = 'New Tab (Ctrl+N)';
    addBtn.style.cssText = 'background:transparent;border:none;color:#A1A1AA;font-size:16px;padding:0 10px;cursor:pointer;';
    addBtn.addEventListener('click', () => {
      createTab('', '');
      loadActiveTab();
    });
    tabsEl.appendChild(addBtn);
  };

  const loadActiveTab = () => {
    const tab = getTab();
    area.value = tab.content;
    renderTabs();
    updateStatusAndGutter();
    area.focus();
  };

  const saveCurrentTab = () => {
    const tab = getTab();
    if (!tab.path) {
      openSaveAsModal();
      return;
    }
    vfs.writeFile(tab.path, area.value);
    tab.content = area.value;
    tab.dirty = false;
    renderTabs();
    updateStatusAndGutter();
  };

  const openFileModal = () => {
    let browseDir = '/home/ubuntu';
    const renderPicker = () => {
      const entries = vfs.readdir(browseDir) || [];
      modalCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong>Open File</strong>
          <button id="te-m-close" class="files-btn">×</button>
        </div>
        <div style="font-size:12px;color:#A1A1AA;margin-bottom:8px;">${browseDir}</div>
        <div style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;margin-bottom:10px;">
          ${browseDir !== '/' ? `<button class="te-pick-up files-btn" style="text-align:left;">📁 ..</button>` : ''}
          ${entries.map((e) => `<button class="te-pick-item files-btn" data-path="${e.path}" data-type="${e.type}" style="text-align:left;">${e.type === 'dir' ? '📁' : '📄'} ${e.name}</button>`).join('')}
        </div>
      `;
      modalCard.querySelector('#te-m-close').addEventListener('click', () => { modal.style.display = 'none'; });
      modalCard.querySelector('.te-pick-up')?.addEventListener('click', () => {
        browseDir = browseDir.split('/').slice(0, -1).join('/') || '/';
        renderPicker();
      });
      modalCard.querySelectorAll('.te-pick-item').forEach((b) => {
        b.addEventListener('click', () => {
          if (b.dataset.type === 'dir') {
            browseDir = b.dataset.path;
            renderPicker();
          } else {
            createTab(b.dataset.path, vfs.readFile(b.dataset.path) || '');
            modal.style.display = 'none';
            loadActiveTab();
          }
        });
      });
    };
    modal.style.display = 'flex';
    renderPicker();
  };

  const openSaveAsModal = () => {
    const tab = getTab();
    modalCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>Save As</strong>
        <button id="te-m-close" class="files-btn">×</button>
      </div>
      <input id="te-save-path" type="text" class="files-pathbar" style="width:100%;margin-bottom:12px;" value="${tab.path || '/home/ubuntu/notes.txt'}" />
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button id="te-save-confirm" class="files-btn" style="background:var(--ubuntu-orange);color:#fff;">Save</button>
      </div>
    `;
    modal.style.display = 'flex';
    modalCard.querySelector('#te-m-close').addEventListener('click', () => { modal.style.display = 'none'; });
    modalCard.querySelector('#te-save-confirm').addEventListener('click', () => {
      const p = vfs.normalizePath(modalCard.querySelector('#te-save-path').value.trim(), '/home/ubuntu');
      if (p) {
        tab.path = p;
        tab.title = p.split('/').pop();
        vfs.writeFile(p, area.value);
        tab.content = area.value;
        tab.dirty = false;
        modal.style.display = 'none';
        renderTabs();
        updateStatusAndGutter();
      }
    });
  };

  const showInfoModal = (title, htmlBody) => {
    modalCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>${title}</strong>
        <button id="te-m-close" class="files-btn">×</button>
      </div>
      <div style="font-size:13px;line-height:1.6;color:#D4D4D8;">${htmlBody}</div>
    `;
    modal.style.display = 'flex';
    modalCard.querySelector('#te-m-close').addEventListener('click', () => { modal.style.display = 'none'; });
  };

  const menus = {
    File: [
      { label: 'New Tab', sc: 'Ctrl+N', act: () => { createTab('', ''); loadActiveTab(); } },
      { label: 'Open...', sc: 'Ctrl+O', act: openFileModal },
      { label: 'Save', sc: 'Ctrl+S', act: saveCurrentTab },
      { label: 'Save As...', sc: 'Ctrl+Shift+S', act: openSaveAsModal },
      { label: 'Revert', sc: '', act: () => { const t = getTab(); if (t.path) { area.value = vfs.readFile(t.path) || ''; t.dirty = false; renderTabs(); updateStatusAndGutter(); } } },
    ],
    Edit: [
      { label: 'Select All', sc: 'Ctrl+A', act: () => { area.focus(); area.select(); } },
      { label: 'Duplicate Line', sc: 'Ctrl+D', act: () => { const lines = area.value.split('\n'); const ln = area.value.slice(0, area.selectionStart).split('\n').length - 1; lines.splice(ln, 0, lines[ln]); area.value = lines.join('\n'); updateStatusAndGutter(); } },
      { label: 'Insert Date and Time', sc: '', act: () => { const s = area.selectionStart; const ts = new Date().toLocaleString(); area.value = area.value.slice(0, s) + ts + area.value.slice(area.selectionEnd); updateStatusAndGutter(); } },
    ],
    Search: [
      { label: 'Find / Replace...', sc: 'Ctrl+F', act: () => { findBar.style.display = 'flex'; container.querySelector('#te-find-inp').focus(); } },
      { label: 'Go to Line...', sc: 'Ctrl+G', act: () => { showInfoModal('Go to Line', '<input id="te-goto-inp" type="number" class="files-pathbar" placeholder="Line number..." /><button id="te-goto-go" class="files-btn" style="margin-top:8px;background:var(--ubuntu-orange);color:#fff;">Go</button>'); modalCard.querySelector('#te-goto-go').addEventListener('click', () => { const n = parseInt(modalCard.querySelector('#te-goto-inp').value, 10) || 1; const pos = area.value.split('\n').slice(0, n - 1).join('\n').length; area.focus(); area.setSelectionRange(pos, pos); modal.style.display = 'none'; updateStatusAndGutter(); }); } },
    ],
    View: [
      { label: `${showLineNumbers ? '✓ ' : ''}Show Line Numbers`, sc: '', act: () => { showLineNumbers = !showLineNumbers; updateStatusAndGutter(); } },
      { label: `${wordWrap ? '✓ ' : ''}Word Wrap`, sc: '', act: () => { wordWrap = !wordWrap; updateStatusAndGutter(); } },
      { label: `${showStatusBar ? '✓ ' : ''}Show Status Bar`, sc: '', act: () => { showStatusBar = !showStatusBar; updateStatusAndGutter(); } },
      { label: 'Zoom In', sc: 'Ctrl++', act: () => { fontSize = Math.min(24, fontSize + 2); updateStatusAndGutter(); } },
      { label: 'Zoom Out', sc: 'Ctrl+-', act: () => { fontSize = Math.max(10, fontSize - 2); updateStatusAndGutter(); } },
      { label: 'Reset Zoom', sc: 'Ctrl+0', act: () => { fontSize = 13; updateStatusAndGutter(); } },
    ],
    Tools: [
      { label: 'Document Statistics', sc: '', act: () => { const txt = area.value; const lines = txt.split('\n').length; const words = txt.trim() ? txt.trim().split(/\s+/).length : 0; showInfoModal('Document Statistics', `<div>Lines: <strong>${lines}</strong></div><div>Words: <strong>${words}</strong></div><div>Characters: <strong>${txt.length}</strong></div>`); } },
      { label: 'Sort Lines (A–Z)', sc: '', act: () => { area.value = area.value.split('\n').sort().join('\n'); updateStatusAndGutter(); } },
      { label: 'Convert to Uppercase', sc: '', act: () => { area.value = area.value.toUpperCase(); updateStatusAndGutter(); } },
      { label: 'Convert to Lowercase', sc: '', act: () => { area.value = area.value.toLowerCase(); updateStatusAndGutter(); } },
    ],
    Help: [
      { label: 'Keyboard Shortcuts', sc: '', act: () => showInfoModal('Keyboard Shortcuts', '<div><code>Ctrl+N</code> New Tab</div><div><code>Ctrl+O</code> Open</div><div><code>Ctrl+S</code> Save</div><div><code>Ctrl+F</code> Find &amp; Replace</div>') },
      { label: 'About Text Editor', sc: '', act: () => showInfoModal('About Text Editor', '<div><strong>GNOME Text Editor 46.0</strong></div><div>Ubuntu 24.04 LTS</div>') },
    ],
  };

  container.querySelectorAll('.te-menu-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const items = menus[btn.dataset.menu] || [];
      menuDd.style.left = `${btn.offsetLeft}px`;
      menuDd.innerHTML = items.map((it) => `
        <button class="te-dd-item" style="width:100%;background:transparent;border:none;color:#F4F4F5;padding:6px 10px;border-radius:5px;display:flex;justify-content:space-between;font-size:12.5px;cursor:pointer;text-align:left;">
          <span>${it.label}</span><span style="color:#A1A1AA;font-size:11px;">${it.sc}</span>
        </button>
      `).join('');
      menuDd.style.display = 'block';
      menuDd.querySelectorAll('.te-dd-item').forEach((el, idx) => {
        el.addEventListener('click', () => {
          menuDd.style.display = 'none';
          items[idx].act();
        });
      });
    });
  });

  document.addEventListener('click', () => { menuDd.style.display = 'none'; });

  container.querySelector('#te-btn-open').addEventListener('click', openFileModal);
  container.querySelector('#te-btn-save').addEventListener('click', saveCurrentTab);

  container.querySelector('#te-find-close').addEventListener('click', () => { findBar.style.display = 'none'; });
  container.querySelector('#te-find-next').addEventListener('click', () => {
    const q = container.querySelector('#te-find-inp').value;
    if (!q) return;
    const idx = area.value.indexOf(q, area.selectionEnd);
    const pos = idx !== -1 ? idx : area.value.indexOf(q);
    if (pos !== -1) {
      area.focus();
      area.setSelectionRange(pos, pos + q.length);
    }
  });
  container.querySelector('#te-rep-all').addEventListener('click', () => {
    const q = container.querySelector('#te-find-inp').value;
    const r = container.querySelector('#te-rep-inp').value;
    if (q) {
      area.value = area.value.split(q).join(r);
      getTab().dirty = true;
      renderTabs();
      updateStatusAndGutter();
    }
  });

  area.addEventListener('scroll', () => { gutter.scrollTop = area.scrollTop; });
  area.addEventListener('click', updateStatusAndGutter);
  area.addEventListener('keyup', updateStatusAndGutter);
  area.addEventListener('input', () => {
    const tab = getTab();
    tab.content = area.value;
    tab.dirty = true;
    renderTabs();
    updateStatusAndGutter();
  });

  area.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveCurrentTab();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      findBar.style.display = 'flex';
      container.querySelector('#te-find-inp').focus();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      createTab('', '');
      loadActiveTab();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const s = area.selectionStart;
      area.value = area.value.slice(0, s) + '  ' + area.value.slice(area.selectionEnd);
      area.selectionStart = area.selectionEnd = s + 2;
      updateStatusAndGutter();
    }
  });

  loadActiveTab();
}
