import { vfs } from '../os/vfs.js';

export function renderFileManager(container, { openCode, openTerminal } = {}) {
  let cwd = '/home/ubuntu';
  const navHistory = ['/home/ubuntu'];
  let navIdx = 0;
  let selectedPath = null;
  const navigateTo = (dir) => {
    if (dir === cwd) return;
    navHistory.splice(navIdx + 1);
    navHistory.push(dir);
    navIdx = navHistory.length - 1;
    cwd = dir;
    selectedPath = null;
    render();
  };
  let pendingAction = null; // { type: 'dir' | 'file' | 'rename', targetPath?: string }
  let showHidden = false;
  const trashPath = '/home/ubuntu/.local/share/Trash';
  vfs.mkdir(trashPath, true);

  container.innerHTML = `
    <div class="files-app">
      <div class="files-toolbar">
        <button class="files-btn" id="fm-back" title="Back">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <button class="files-btn" id="fm-fwd" title="Forward">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
        <div class="files-pathbar" id="fm-pathbar"></div>
        <button class="files-btn" id="fm-new-folder" title="New Folder">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>
        </button>
        <button class="files-btn" id="fm-new-file" title="New File">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
        </button>
        <button class="files-btn" id="fm-rename" title="Rename">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="files-btn" id="fm-delete" title="Move to Trash">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
        <button class="files-btn" id="fm-vscode" title="Open in VS Code">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M17.5 2L8.7 10.1 4.4 6.8 2.5 8l4 4-4 4 1.9 1.2 4.3-3.3L17.5 22l4-1.9V3.9L17.5 2z"/></svg>
        </button>
      </div>
      <div class="files-body">
        <div class="files-sidebar">
          <button class="files-place" data-path="/home/ubuntu">Home</button>
          <button class="files-place" data-path="/home/ubuntu/Documents">Documents</button>
          <button class="files-place" data-path="/home/ubuntu/Music">Music</button>
          <button class="files-place" data-path="/home/ubuntu/Pictures">Pictures</button>
          <button class="files-place" data-path="/home/ubuntu/Videos">Videos</button>
          <button class="files-place" data-path="/home/ubuntu/Downloads">Downloads</button>
          <button class="files-place" data-path="/home/ubuntu/.local/share/Trash">Trash</button>
          <button class="files-place" data-path="/">+ Other Locations</button>
        </div>
        <div class="files-grid" id="fm-grid"></div>
      </div>
    </div>
  `;

  const pathbar = container.querySelector('#fm-pathbar');
  const grid = container.querySelector('#fm-grid');

  const render = () => {
    pathbar.textContent = cwd;
    container.querySelectorAll('.files-place').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.path === cwd);
    });

    const rawEntries = vfs.readdir(cwd) || [];
    const entries = showHidden ? rawEntries : rawEntries.filter((e) => !e.name.startsWith('.'));
    grid.innerHTML = '';

    if (pendingAction && (pendingAction.type === 'dir' || pendingAction.type === 'file')) {
      const tile = document.createElement('div');
      tile.className = 'file-tile selected';
      const icon = pendingAction.type === 'dir' ? '📁' : '📄';
      tile.innerHTML = `<div class="file-tile-icon">${icon}</div><input type="text" class="file-tile-input" placeholder="${pendingAction.type === 'dir' ? 'Folder' : 'File'}" />`;
      tile.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        selectedPath = entry.path;
        render();
        if (window.showUbuntuContextMenu) {
          window.showUbuntuContextMenu(e.clientX, e.clientY, [
            {
              label: entry.type === 'dir' ? 'Open Folder' : 'Open File',
              action: () => {
                if (entry.type === 'dir') navigateTo(entry.path);
                else if (openCode) openCode(entry.path);
              },
            },
            {
              label: 'Rename',
              action: () => {
                pendingAction = { type: 'rename', targetPath: entry.path };
                render();
              },
            },
            { divider: true },
            {
              label: cwd === trashPath ? 'Delete Permanently' : 'Move to Trash',
              action: () => {
                if (cwd === trashPath) vfs.rm(entry.path, true);
                else vfs.mv(entry.path, trashPath);
                selectedPath = null;
              },
            },
          ]);
        }
      });
      grid.appendChild(tile);
      const inp = tile.querySelector('input');
      setTimeout(() => inp.focus(), 0);
      const commit = () => {
        const val = inp.value.trim();
        const act = pendingAction;
        pendingAction = null;
        if (val && act) {
          const full = vfs.normalizePath(val, cwd);
          if (act.type === 'dir') vfs.mkdir(full, true);
          else vfs.writeFile(full, '');
        }
        render();
      };
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit();
        } else if (e.key === 'Escape') {
          pendingAction = null;
          render();
        }
      });
      inp.addEventListener('blur', commit);
    }

    for (const entry of entries) {
      const tile = document.createElement('div');
      tile.className = `file-tile ${selectedPath === entry.path ? 'selected' : ''}`;
      const folderSvg = `<svg viewBox="0 0 24 24" width="42" height="42" fill="#E95420"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>`;
      const fileSvg = `<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#9CA3AF" stroke-width="1.6"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;
      const icon = entry.type === 'dir' ? folderSvg : fileSvg;
      if (pendingAction && pendingAction.type === 'rename' && pendingAction.targetPath === entry.path) {
        tile.innerHTML = `<div class="file-tile-icon">${icon}</div><input type="text" class="file-tile-input" value="${entry.name}" />`;
        tile.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        selectedPath = entry.path;
        render();
        if (window.showUbuntuContextMenu) {
          window.showUbuntuContextMenu(e.clientX, e.clientY, [
            {
              label: entry.type === 'dir' ? 'Open Folder' : 'Open File',
              action: () => {
                if (entry.type === 'dir') navigateTo(entry.path);
                else if (openCode) openCode(entry.path);
              },
            },
            {
              label: 'Rename',
              action: () => {
                pendingAction = { type: 'rename', targetPath: entry.path };
                render();
              },
            },
            { divider: true },
            {
              label: cwd === trashPath ? 'Delete Permanently' : 'Move to Trash',
              action: () => {
                if (cwd === trashPath) vfs.rm(entry.path, true);
                else vfs.mv(entry.path, trashPath);
                selectedPath = null;
              },
            },
          ]);
        }
      });
      grid.appendChild(tile);
        const inp = tile.querySelector('input');
        setTimeout(() => { inp.focus(); inp.select(); }, 0);
        const commitRename = () => {
          const val = inp.value.trim();
          pendingAction = null;
          if (val && val !== entry.name) {
            vfs.mv(entry.path, vfs.normalizePath(val, cwd));
            selectedPath = null;
          }
          render();
        };
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commitRename();
          } else if (e.key === 'Escape') {
            pendingAction = null;
            render();
          }
        });
        inp.addEventListener('blur', commitRename);
        continue;
      }
      tile.innerHTML = `<div class="file-tile-icon">${icon}</div><div class="file-tile-name">${entry.name}</div>`;
      tile.addEventListener('click', () => {
        selectedPath = entry.path;
        render();
      });
      tile.addEventListener('dblclick', () => {
        if (entry.type === 'dir') {
          navigateTo(entry.path);
        } else if (openCode) {
          openCode(entry.path);
        }
      });
      tile.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        selectedPath = entry.path;
        render();
        if (window.showUbuntuContextMenu) {
          window.showUbuntuContextMenu(e.clientX, e.clientY, [
            {
              label: entry.type === 'dir' ? 'Open Folder' : 'Open File',
              action: () => {
                if (entry.type === 'dir') navigateTo(entry.path);
                else if (openCode) openCode(entry.path);
              },
            },
            {
              label: 'Rename',
              action: () => {
                pendingAction = { type: 'rename', targetPath: entry.path };
                render();
              },
            },
            { divider: true },
            {
              label: cwd === trashPath ? 'Delete Permanently' : 'Move to Trash',
              action: () => {
                if (cwd === trashPath) vfs.rm(entry.path, true);
                else vfs.mv(entry.path, trashPath);
                selectedPath = null;
              },
            },
          ]);
        }
      });
      grid.appendChild(tile);
    }
  };

  container.querySelectorAll('.files-place').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.path);
    });
  });

  container.querySelector('#fm-back').addEventListener('click', () => {
    if (navIdx > 0) {
      navIdx--;
      cwd = navHistory[navIdx];
      selectedPath = null;
      render();
    }
  });

  container.querySelector('#fm-fwd').addEventListener('click', () => {
    if (navIdx < navHistory.length - 1) {
      navIdx++;
      cwd = navHistory[navIdx];
      selectedPath = null;
      render();
    }
  });

  container.querySelector('#fm-new-folder').addEventListener('click', () => {
    pendingAction = { type: 'dir' };
    render();
  });

  container.querySelector('#fm-new-file').addEventListener('click', () => {
    pendingAction = { type: 'file' };
    render();
  });

  container.querySelector('#fm-rename').addEventListener('click', () => {
    if (!selectedPath) return;
    pendingAction = { type: 'rename', targetPath: selectedPath };
    render();
  });

  container.querySelector('#fm-delete').addEventListener('click', () => {
    if (!selectedPath) return;
    if (cwd === trashPath) {
      vfs.rm(selectedPath, true);
    } else {
      vfs.mv(selectedPath, trashPath);
    }
    selectedPath = null;
  });

  container.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      showHidden = !showHidden;
      render();
    }
  });

  container.querySelector('#fm-vscode').addEventListener('click', () => {
    if (openCode) openCode(selectedPath || cwd);
  });

  grid.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.file-tile')) return;
    e.preventDefault();
    e.stopPropagation();
    if (window.showUbuntuContextMenu) {
      window.showUbuntuContextMenu(e.clientX, e.clientY, [
        { label: 'New Folder', action: () => { pendingAction = { type: 'dir' }; render(); } },
        { label: 'New File', action: () => { pendingAction = { type: 'file' }; render(); } },
        { divider: true },
        { label: showHidden ? 'Hide Hidden Files' : 'Show Hidden Files', action: () => { showHidden = !showHidden; render(); } },
      ]);
    }
  });

  const unsub = vfs.subscribe(() => render());
  render();

  return { destroy: unsub };
}
