import { vfs } from '../os/vfs.js';

export function renderTrash(container) {
  const trashDir = '/home/ubuntu/.local/share/Trash';
  vfs.mkdir(trashDir, true);

  container.innerHTML = `
    <div class="files-app">
      <div class="files-toolbar" style="justify-content:space-between;">
        <span style="font-size:13px;font-weight:600;">Trash</span>
        <button id="tr-empty" class="files-btn" style="background:#DC2626;color:#fff;">Empty Trash</button>
      </div>
      <div id="tr-body" style="flex:1;padding:16px;overflow-y:auto;"></div>
    </div>
  `;

  const body = container.querySelector('#tr-body');

  const render = () => {
    const items = vfs.readdir(trashDir) || [];
    if (items.length === 0) {
      body.innerHTML = `
        <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#71717A;gap:10px;">
          <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          <div style="font-size:14px;">Trash is Empty</div>
        </div>
      `;
      return;
    }

    body.innerHTML = items.map((it) => `
      <div style="display:flex;justify-content:space-between;align-items:center;background:#26262C;border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:10px 14px;margin-bottom:8px;">
        <div style="font-size:13px;">${it.type === 'dir' ? '📁' : '📄'} ${it.name}</div>
        <div style="display:flex;gap:8px;">
          <button class="files-btn tr-restore" data-path="${it.path}">Restore</button>
          <button class="files-btn tr-del" data-path="${it.path}" style="color:#FCA5A5;">Delete</button>
        </div>
      </div>
    `).join('');

    body.querySelectorAll('.tr-restore').forEach((b) => {
      b.addEventListener('click', () => {
        vfs.mv(b.dataset.path, '/home/ubuntu');
      });
    });

    body.querySelectorAll('.tr-del').forEach((b) => {
      b.addEventListener('click', () => {
        vfs.rm(b.dataset.path, true);
      });
    });
  };

  container.querySelector('#tr-empty').addEventListener('click', () => {
    for (const it of vfs.readdir(trashDir) || []) {
      vfs.rm(it.path, true);
    }
  });

  const unsub = vfs.subscribe(render);
  render();
  return { destroy: unsub };
}
