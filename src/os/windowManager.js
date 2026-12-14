import { workspaceManager } from './workspaces.js';

class WindowManager {
  constructor() {
    this.windows = new Map();
    this.zCounter = 100;
    this.winCounter = 0;
    this.layer = null;
    this.onFocusChange = null;
    workspaceManager.subscribe(() => this.syncWorkspaceVisibility());
  }

  init(layerEl, onFocusChange) {
    this.layer = layerEl;
    this.onFocusChange = onFocusChange;
  }

  openApp(appId, title, renderFn, opts = {}) {
    const winId = opts.allowMultiple ? `${appId}-${++this.winCounter}` : appId;
    if (!opts.allowMultiple && this.windows.has(winId)) {
      const win = this.windows.get(winId);
      win.workspace = workspaceManager.activeWorkspace;
      win.el.classList.remove('minimized');
      win.el.classList.remove('ws-hidden');
      this.focusWindow(winId);
      return win;
    }

    const width = opts.width || 760;
    const height = opts.height || 480;
    const offset = (this.windows.size % 6) * 26;
    const left = opts.left ?? 40 + offset;
    const top = opts.top ?? 24 + offset;

    const el = document.createElement('div');
    el.className = 'os-window';
    el.dataset.appId = winId;
    el.dataset.baseApp = appId;
    el.style.width = `${width}px`;
    el.style.height = `${height}px`;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;

    const iconBadge = opts.icon
      ? `<span style="width:20px;height:20px;border-radius:5px;background:${opts.bg || 'rgba(255,255,255,0.1)'};display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;transform:scale(0.8);">${opts.icon}</span>`
      : '';

    el.innerHTML = `
      <div class="window-titlebar">
        <div style="display:flex;align-items:center;gap:8px;overflow:hidden;">
          ${iconBadge}
          <div class="window-title">${title}</div>
        </div>
        <div class="window-controls">
          <button class="win-ctrl-btn min" title="Minimize">&#8211;</button>
          <button class="win-ctrl-btn max" title="Maximize">&#9633;</button>
          <button class="win-ctrl-btn close" title="Close">&times;</button>
        </div>
      </div>
      <div class="window-body"></div>
      <div class="window-resize-handle"></div>
    `;

    const bodyEl = el.querySelector('.window-body');
    const titlebar = el.querySelector('.window-titlebar');
    const resizeHandle = el.querySelector('.window-resize-handle');

    el.addEventListener('mousedown', () => this.focusWindow(winId));

    el.querySelector('.win-ctrl-btn.min').addEventListener('click', (e) => {
      e.stopPropagation();
      el.classList.add('win-minimizing');
      setTimeout(() => {
        el.classList.remove('win-minimizing');
        el.classList.add('minimized');
        this._updateDockAndTopbar();
      }, 160);
    });

    el.querySelector('.win-ctrl-btn.max').addEventListener('click', (e) => {
      e.stopPropagation();
      el.classList.add('win-max-anim');
      el.classList.toggle('maximized');
      setTimeout(() => el.classList.remove('win-max-anim'), 220);
    });

    el.querySelector('.win-ctrl-btn.close').addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeWindow(winId);
    });

    this._makeDraggable(el, titlebar);
    this._makeResizable(el, resizeHandle);

    this.layer.appendChild(el);
    const winObj = { appId: winId, baseApp: appId, title, el, bodyEl, workspace: workspaceManager.activeWorkspace, icon: opts.icon || null, bg: opts.bg || null };
    this.windows.set(winId, winObj);

    if (typeof renderFn === 'function') {
      renderFn(bodyEl, winObj);
    }

    this.focusWindow(winId);
    return winObj;
  }

  closeWindow(appId) {
    const win = this.windows.get(appId);
    if (!win) return;
    win.el.classList.add('win-closing');
    this.windows.delete(appId);
    this._updateDockAndTopbar();
    setTimeout(() => win.el.remove(), 170);
  }

  focusWindow(appId) {
    const win = this.windows.get(appId);
    if (!win) return;
    this.zCounter += 1;
    win.el.style.zIndex = String(this.zCounter);
    for (const [id, w] of this.windows.entries()) {
      w.el.classList.toggle('focused', id === appId);
    }
    this._updateDockAndTopbar(appId);
  }

  syncWorkspaceVisibility() {
    const active = workspaceManager.activeWorkspace;
    for (const [, w] of this.windows.entries()) {
      w.el.classList.toggle('ws-hidden', w.workspace !== active);
    }
    this._updateDockAndTopbar();
  }

  _updateDockAndTopbar(focusedId = null) {
    let topId = focusedId;
    if (!topId) {
      let maxZ = -1;
      for (const [id, w] of this.windows.entries()) {
        if (!w.el.classList.contains('minimized')) {
          const z = parseInt(w.el.style.zIndex || '0', 10);
          if (z > maxZ) {
            maxZ = z;
            topId = id;
          }
        }
      }
    }

    document.querySelectorAll('.dock-item[data-app]').forEach((btn) => {
      const id = btn.dataset.app;
      const hasWin = [...this.windows.values()].some((w) => w.baseApp === id || w.appId === id);
      const isFocused = topId && (this.windows.get(topId)?.baseApp === id || topId === id);
      btn.classList.toggle('open', hasWin);
      btn.classList.toggle('focused', Boolean(isFocused));
    });

    // Dynamically show/hide running unpinned apps in dock (never duplicate pinned apps)
    const dockApps = document.querySelector('.dock-apps');
    if (dockApps) {
      dockApps.querySelectorAll('.dock-dynamic').forEach((el) => {
        const dId = el.dataset.app;
        const stillOpen = [...this.windows.values()].some((w) => w.baseApp === dId || w.appId === dId);
        if (!stillOpen) el.remove();
      });
      for (const [id, win] of this.windows.entries()) {
        const dockKey = win.baseApp || id;
        if (!dockApps.querySelector(`.dock-item[data-app="${dockKey}"]`)) {
          const btn = document.createElement('button');
          btn.className = 'dock-item dock-dynamic open';
          btn.dataset.app = dockKey;
          btn.title = win.title;
          btn.innerHTML = `
            <span class="dock-active-dot"></span>
            <div class="dock-icon" style="background:${win.bg || 'linear-gradient(145deg,#3F3F46,#27272A)'};font-size:13px;">${win.icon || win.title.slice(0, 2).toUpperCase()}</div>
            <span class="dock-tooltip">${win.title}</span>
          `;
          btn.addEventListener('click', () => {
            win.el.classList.remove('minimized');
            this.focusWindow(id);
          });
          dockApps.appendChild(btn);
        }
      }
    }

    if (this.onFocusChange) {
      const win = topId ? this.windows.get(topId) : null;
      this.onFocusChange(win ? win.title : 'Desktop');
    }
  }

  _makeDraggable(el, handle) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    handle.addEventListener('dblclick', (e) => {
      if (e.target.closest('.window-controls')) return;
      el.classList.toggle('maximized');
    });

    handle.addEventListener('mousedown', (e) => {
      if (e.target.closest('.window-controls') || el.classList.contains('maximized')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origLeft = parseInt(el.style.left || '0', 10);
      origTop = parseInt(el.style.top || '0', 10);
      e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const maxLeft = Math.max(0, (this.layer?.clientWidth || window.innerWidth) - 120);
      const maxTop = Math.max(0, (this.layer?.clientHeight || window.innerHeight) - 40);
      el.style.left = `${Math.min(maxLeft, Math.max(0, origLeft + dx))}px`;
      el.style.top = `${Math.min(maxTop, Math.max(0, origTop + dy))}px`;
    });

    window.addEventListener('mouseup', () => {
      dragging = false;
    });
  }

  _makeResizable(el, handle) {
    let resizing = false;
    let startX = 0;
    let startY = 0;
    let origW = 0;
    let origH = 0;

    handle.addEventListener('dblclick', (e) => {
      if (e.target.closest('.window-controls')) return;
      el.classList.toggle('maximized');
    });

    handle.addEventListener('mousedown', (e) => {
      if (el.classList.contains('maximized')) return;
      resizing = true;
      startX = e.clientX;
      startY = e.clientY;
      origW = el.offsetWidth;
      origH = el.offsetHeight;
      e.preventDefault();
      e.stopPropagation();
    });

    window.addEventListener('mousemove', (e) => {
      if (!resizing) return;
      el.style.width = `${Math.max(360, origW + (e.clientX - startX))}px`;
      el.style.height = `${Math.max(240, origH + (e.clientY - startY))}px`;
    });

    window.addEventListener('mouseup', () => {
      resizing = false;
    });
  }
}

export const windowManager = new WindowManager();
