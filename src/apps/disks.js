import { diskManager } from '../os/diskManager.js';
import { achiveEngine } from '../os/achiveEngine.js';

export function renderDisks(container) {
  let selectedDevice = diskManager.disks[0].device;
  let benchmarkResult = '';

  container.innerHTML = `
    <div class="files-app">
      <div class="files-body">
        <div class="files-sidebar" id="disks-sidebar"></div>
        <div style="flex:1;padding:18px;overflow-y:auto;" id="disks-detail"></div>
      </div>
    </div>
  `;

  const sidebar = container.querySelector('#disks-sidebar');
  const detail = container.querySelector('#disks-detail');

  const render = () => {
    sidebar.innerHTML = diskManager.disks.map((d) => `
      <button class="files-place ${d.device === selectedDevice ? 'active' : ''}" data-dev="${d.device}">
        💾 ${d.device.replace('/dev/', '')} (${d.sizeGB} GB)
      </button>
    `).join('');

    sidebar.querySelectorAll('.files-place').forEach((b) => {
      b.addEventListener('click', () => {
        selectedDevice = b.dataset.dev;
        benchmarkResult = '';
        render();
      });
    });

    const disk = diskManager.disks.find((d) => d.device === selectedDevice) || diskManager.disks[0];
    const freeGB = diskManager.getUnallocatedGB(disk.device);

    detail.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div>
          <h3 style="font-size:16px;">${disk.model}</h3>
          <div style="font-size:12px;color:#A1A1AA;">${disk.device} — ${disk.sizeGB} GB | SMART: ${disk.smart} (${disk.tempC}°C)</div>
        </div>
        <button class="files-btn" id="disk-bench">Benchmark</button>
      </div>
      ${benchmarkResult ? `<div style="background:#18181B;padding:8px 12px;border-radius:6px;font-size:12px;color:#4ADE80;margin-bottom:12px;">${benchmarkResult}</div>` : ''}
      <div style="display:flex;height:36px;border-radius:6px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);margin-bottom:16px;">
        ${disk.partitions.map((p) => {
          const pct = Math.max(6, (p.sizeGB / disk.sizeGB) * 100);
          const bg = p.fs === 'fat32' ? '#2563EB' : p.fs === 'linux-swap' ? '#DC2626' : '#E95420';
          return `<div style="width:${pct}%;background:${bg};display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;border-right:1px solid #141418;" title="${p.name} (${p.sizeGB}GB)">${p.name.replace('/dev/', '')}</div>`;
        }).join('')}
        ${freeGB > 0 ? `<div style="flex:1;background:#27272A;display:flex;align-items:center;justify-content:center;font-size:11px;color:#A1A1AA;">Free (${freeGB}GB)</div>` : ''}
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${disk.partitions.map((p) => `
          <div style="background:#26262C;border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;">
            <div>
              <strong>${p.name}</strong> (${p.fs}, ${p.sizeGB} GB)
              <div style="font-size:11.5px;color:#A1A1AA;">Mount: ${p.mounted ? p.mount : 'Not mounted'}</div>
            </div>
            ${p.mount !== '/' && p.mount !== '[SWAP]' ? `<button class="files-btn disk-mnt-btn" data-part="${p.name}">${p.mounted ? 'Unmount' : 'Mount'}</button>` : ''}
          </div>
        `).join('')}
      </div>
    `;

    detail.querySelector('#disk-bench').addEventListener('click', () => {
      benchmarkResult = 'Average Read: 3,420 MB/s | Average Write: 2,890 MB/s | Access Time: 0.04 ms';
      achiveEngine.emitEvent('disk_action');
      render();
    });

    detail.querySelectorAll('.disk-mnt-btn').forEach((b) => {
      b.addEventListener('click', () => {
        diskManager.toggleMount(b.dataset.part);
        achiveEngine.emitEvent('disk_action');
      });
    });
  };

  const unsub = diskManager.subscribe(render);
  render();
  return { destroy: unsub };
}
