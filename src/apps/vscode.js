import { vfs } from '../os/vfs.js';

export function renderVSCode(container, initialPath = '/home/ubuntu/projects') {
  let rootPath = '/home/ubuntu';
  const expandedDirs = new Set(['/home/ubuntu', '/home/ubuntu/projects', '/etc', '/etc/nginx', '/etc/nginx/sites-available']);
  let selectedPath = initialPath;
  const openTabs = []; // { path, content, dirty }
  let activeTabPath = null;

  container.innerHTML = `
    <div class="vscode-app">
      <div class="vscode-main">
        <div class="vscode-activity-bar">
          <button class="vscode-act-btn active" id="vs-toggle-sidebar" title="Explorer">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-6l-2-2H5a2 2 0 0 0-2 2z" />
            </svg>
          </button>
        </div>
        <div class="vscode-sidebar" id="vs-sidebar">
          <div class="vscode-sidebar-header">
            <span>EXPLORER</span>
            <div class="vscode-sidebar-actions">
              <button class="vscode-icon-btn" id="vs-new-file" title="New File">+F</button>
              <button class="vscode-icon-btn" id="vs-new-folder" title="New Folder">+D</button>
              <button class="vscode-icon-btn" id="vs-delete" title="Delete">Del</button>
              <button class="vscode-icon-btn" id="vs-refresh" title="Refresh">&#8635;</button>
            </div>
          </div>
          <div class="vscode-tree" id="vs-tree"></div>
        </div>
        <div class="vscode-editor-area">
          <div class="vscode-tabs" id="vs-tabs"></div>
          <div class="vscode-editor-wrap" id="vs-editor-wrap"></div>
        </div>
      </div>
      <div class="vscode-statusbar">
        <span id="vs-status-path">No file open</span>
        <span id="vs-status-meta">UTF-8  LF</span>
      </div>
    </div>
  `;

  const sidebar = container.querySelector('#vs-sidebar');
  const treeEl = container.querySelector('#vs-tree');
  const tabsEl = container.querySelector('#vs-tabs');
  const editorWrap = container.querySelector('#vs-editor-wrap');
  const statusPath = container.querySelector('#vs-status-path');
  const statusMeta = container.querySelector('#vs-status-meta');

  container.querySelector('#vs-toggle-sidebar').addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  const getTargetDir = () => {
    const st = vfs.stat(selectedPath);
    if (st && st.type === 'dir') return selectedPath;
    return selectedPath.split('/').slice(0, -1).join('/') || '/home/ubuntu';
  };

  let pendingCreate = null; // { type: 'file' | 'dir', parentDir: string }

  container.querySelector('#vs-new-file').addEventListener('click', () => {
    const base = getTargetDir();
    expandedDirs.add(base);
    pendingCreate = { type: 'file', parentDir: base };
    renderTree();
  });

  container.querySelector('#vs-new-folder').addEventListener('click', () => {
    const base = getTargetDir();
    expandedDirs.add(base);
    pendingCreate = { type: 'dir', parentDir: base };
    renderTree();
  });

  container.querySelector('#vs-delete').addEventListener('click', () => {
    if (!selectedPath || selectedPath === '/home/ubuntu') return;
    vfs.rm(selectedPath, true);
    const idx = openTabs.findIndex((t) => t.path === selectedPath);
    if (idx !== -1) openTabs.splice(idx, 1);
    if (activeTabPath === selectedPath) {
      activeTabPath = openTabs[0]?.path || null;
    }
    selectedPath = '/home/ubuntu/projects';
    renderTree();
    renderTabs();
    renderEditor();
  });

  container.querySelector('#vs-refresh').addEventListener('click', () => renderTree());

  const openFile = (path) => {
    const st = vfs.stat(path);
    if (!st || st.type === 'dir') return;
    selectedPath = path;
    let tab = openTabs.find((t) => t.path === path);
    if (!tab) {
      tab = { path, content: vfs.readFile(path) || '', dirty: false };
      openTabs.push(tab);
    }
    activeTabPath = path;
    renderTree();
    renderTabs();
    renderEditor();
  };

  const renderTree = () => {
    treeEl.innerHTML = '';
    const renderNode = (dirPath, depth) => {
      if (pendingCreate && pendingCreate.parentDir === dirPath) {
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'vscode-inline-input';
        inp.placeholder = pendingCreate.type === 'dir' ? 'Folder name...' : 'File name...';
        inp.style.marginLeft = `${10 + depth * 14}px`;
        inp.style.width = `calc(100% - ${18 + depth * 14}px)`;
        treeEl.appendChild(inp);
        setTimeout(() => inp.focus(), 0);

        const commit = () => {
          const val = inp.value.trim();
          const current = pendingCreate;
          pendingCreate = null;
          if (val && current) {
            const full = vfs.normalizePath(val, current.parentDir);
            if (current.type === 'dir') {
              vfs.mkdir(full, true);
              expandedDirs.add(full);
              selectedPath = full;
            } else {
              vfs.writeFile(full, '');
              openFile(full);
              return;
            }
          }
          renderTree();
        };

        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            pendingCreate = null;
            renderTree();
          }
        });
        inp.addEventListener('blur', commit);
      }

      const entries = vfs.readdir(dirPath) || [];
      for (const entry of entries) {
        const item = document.createElement('div');
        item.className = `vscode-tree-item ${selectedPath === entry.path ? 'selected' : ''}`;
        item.style.paddingLeft = `${10 + depth * 14}px`;
        const icon = entry.type === 'dir' ? (expandedDirs.has(entry.path) ? '▾ 📁' : '▸ 📁') : '📄';
        item.textContent = `${icon} ${entry.name}`;
        item.addEventListener('click', () => {
          selectedPath = entry.path;
          if (entry.type === 'dir') {
            if (expandedDirs.has(entry.path)) expandedDirs.delete(entry.path);
            else expandedDirs.add(entry.path);
            renderTree();
          } else {
            openFile(entry.path);
          }
        });
        treeEl.appendChild(item);
        if (entry.type === 'dir' && expandedDirs.has(entry.path)) {
          renderNode(entry.path, depth + 1);
        }
      }
    };
    renderNode(rootPath, 0);
  };

  const renderTabs = () => {
    tabsEl.innerHTML = '';
    for (const tab of openTabs) {
      const el = document.createElement('div');
      el.className = `vscode-tab ${tab.path === activeTabPath ? 'active' : ''}`;
      const name = tab.path.split('/').pop();
      el.innerHTML = `<span>${tab.dirty ? '● ' : ''}${name}</span><button class="vscode-tab-close">&times;</button>`;
      el.addEventListener('click', (e) => {
        if (e.target.classList.contains('vscode-tab-close')) {
          const idx = openTabs.indexOf(tab);
          openTabs.splice(idx, 1);
          if (activeTabPath === tab.path) {
            activeTabPath = openTabs[0]?.path || null;
          }
          renderTabs();
          renderEditor();
          return;
        }
        activeTabPath = tab.path;
        renderTabs();
        renderEditor();
      });
      tabsEl.appendChild(el);
    }
  };

  const renderEditor = () => {
    const tab = openTabs.find((t) => t.path === activeTabPath);
    if (!tab) {
      editorWrap.innerHTML = `<div class="vscode-empty-state"><div>Visual Studio Code</div><div>Open a file from the Explorer to start editing</div></div>`;
      statusPath.textContent = 'No file open';
      return;
    }

    statusPath.textContent = tab.path;
    const ext = tab.path.split('.').pop();
    statusMeta.textContent = `UTF-8  LF  ${ext === 'js' ? 'JavaScript' : ext === 'json' ? 'JSON' : ext === 'html' ? 'HTML' : 'Plain Text'}`;

    editorWrap.innerHTML = `
      <div class="vscode-gutter" id="vs-gutter"></div>
      <textarea class="vscode-textarea" id="vs-textarea" spellcheck="false"></textarea>
    `;

    const gutter = editorWrap.querySelector('#vs-gutter');
    const textarea = editorWrap.querySelector('#vs-textarea');
    textarea.value = tab.content;

    const updateGutter = () => {
      const lines = textarea.value.split('\n').length;
      gutter.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join('<br>');
    };
    updateGutter();

    textarea.addEventListener('scroll', () => {
      gutter.scrollTop = textarea.scrollTop;
    });

    textarea.addEventListener('input', () => {
      tab.content = textarea.value;
      tab.dirty = true;
      updateGutter();
      renderTabs();
    });

    textarea.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        vfs.writeFile(tab.path, tab.content);
        tab.dirty = false;
        renderTabs();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value = textarea.value.substring(0, start) + '  ' + textarea.value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 2;
        tab.content = textarea.value;
        tab.dirty = true;
        renderTabs();
      }
    });
  };

  const unsub = vfs.subscribe(() => renderTree());
  renderTree();
  renderTabs();
  renderEditor();

  if (initialPath) {
    const st = vfs.stat(initialPath);
    if (st && st.type === 'file') openFile(initialPath);
    else if (st && st.type === 'dir') {
      expandedDirs.add(initialPath);
      renderTree();
    }
  }

  return {
    openPath: (p) => {
      const st = vfs.stat(p);
      if (st && st.type === 'file') openFile(p);
      else if (st && st.type === 'dir') {
        expandedDirs.add(p);
        selectedPath = p;
        renderTree();
      }
    },
    destroy: unsub,
  };
}
