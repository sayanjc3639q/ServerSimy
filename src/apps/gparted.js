import { diskManager } from '../os/diskManager.js';
import { achiveEngine } from '../os/achiveEngine.js';

export function renderGParted(container) {
  let selectedDevice = diskManager.disks[1].device; // /dev/sda has unallocated space
  let selectedPart = null;
  const pendingOps = [];

  container.innerHTML = `
    <div class="files-app">
      <div class="files-toolbar">
        <select id="gp-dev-select" class="portal-select" style="background:#18181B;color:#fff;border-color:rgba(255,255,255,0.15);"></select>
        <button class="files-btn" id="gp-new">New Partition</button>
        <button class="files-btn" id="gp-del">Delete</button>
        <button class="files-btn" id="gp-undo">Undo</button>
        <button class="files-btn" id="gp-apply" style="background:var(--ubuntu-orange);color:#fff;">Apply All (<span id="gp-op-count">0</span>)</button>
      </div>
      <div style="flex:1;padding:16px;overflow-y:auto;" id="gp-body"></div>
    </div>
  `;

  const devSelect = container.querySelector('#gp-dev-select');
  const opCount = container.querySelector('#gp-op-count');
  const body = container.querySelector('#gp-body');

  const render = () => {
    devSelect.innerHTML = diskManager.disks.map((d) => `<option value="${d.device}" ${d.device === selectedDevice ? 'selected' : ''}>${d.device} (${d.sizeGB} GiB)</option>`).join('');
    opCount.textContent = String(pendingOps.length);

    const disk = diskManager.disks.find((d) => d.device === selectedDevice) || diskManager.disks[0];
    const freeGB = diskManager.getUnallocatedGB(disk.device);

    body.innerHTML = `
      <div style="display:flex;height:38px;border-radius:6px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);margin-bottom:16px;">
        ${disk.partitions.map((p) => {
          const pct = Math.max(8, (p.sizeGB / disk.sizeGB) * 100);
          return `<div class="gp-bar-part" data-part="${p.name}" style="width:${pct}%;background:${p.fs === 'fat32' ? '#2563EB' : '#E95420'};display:flex;align-items:center;justify-content:center;font-size:11px;cursor:pointer;border-right:1px solid #141418;outline:${selectedPart === p.name ? '2px solid #fff' : 'none'};">${p.name.replace('/dev/', '')}</div>`;
        }).join('')}
        ${freeGB > 0 ? `<div style="flex:1;background:#27272A;display:flex;align-items:center;justify-content:center;font-size:11px;color:#A1A1AA;">unallocated (${freeGB} GiB)</div>` : ''}
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
        <thead>
          <tr style="border-bottom:1px solid rgba(255,255,255,0.1);color:#A1A1AA;text-align:left;">
            <th style="padding:6px;">Partition</th><th>File System</th><th>Mount Point</th><th>Size</th><th>Used</th><th>Flags</th>
          </tr>
        </thead>
        <tbody>
          ${disk.partitions.map((p) => `
            <tr class="gp-row" data-part="${p.name}" style="border-bottom:1px solid rgba(255,255,255,0.06);cursor:pointer;background:${selectedPart === p.name ? 'rgba(233,84,32,0.2)' : 'transparent'};">
              <td style="padding:7px 6px;">${p.name}</td>
              <td>${p.fs}</td>
              <td>${p.mounted ? p.mount : ''}</td>
              <td>${p.sizeGB} GiB</td>
              <td>${p.usedGB} GiB</td>
              <td>${p.flags}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    body.querySelectorAll('.gp-row, .gp-bar-part').forEach((el) => {
      el.addEventListener('click', () => {
        selectedPart = el.dataset.part;
        render();
      });
    });
  };

  devSelect.addEventListener('change', () => {
    selectedDevice = devSelect.value;
    selectedPart = null;
    render();
  });

  container.querySelector('#gp-new').addEventListener('click', () => {
    const free = diskManager.getUnallocatedGB(selectedDevice);
    if (free <= 0) return;
    pendingOps.push({ type: 'create', device: selectedDevice, fs: 'ext4', sizeGB: Math.min(50, free) });
    render();
  });

  container.querySelector('#gp-del').addEventListener('click', () => {
    if (!selectedPart) return;
    pendingOps.push({ type: 'delete', partName: selectedPart });
    render();
  });

  container.querySelector('#gp-undo').addEventListener('click', () => {
    pendingOps.pop();
    render();
  });

  container.querySelector('#gp-apply').addEventListener('click', () => {
    if (pendingOps.length > 0) achiveEngine.emitEvent('disk_action');
    while (pendingOps.length > 0) {
      const op = pendingOps.shift();
      if (op.type === 'create') diskManager.createPartition(op.device, op.fs, op.sizeGB);
      else if (op.type === 'delete') diskManager.deletePartition(op.partName);
    }
    selectedPart = null;
    render();
  });

  const unsub = diskManager.subscribe(render);
  render();
  return { destroy: unsub };
}
