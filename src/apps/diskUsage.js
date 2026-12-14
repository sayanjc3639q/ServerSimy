import { diskManager } from '../os/diskManager.js';

export function renderDiskUsage(container) {
  const rootPart = diskManager.disks[0]?.partitions[1] || { sizeGB: 251.5, usedGB: 18.4 };
  const pct = Math.round((rootPart.usedGB / rootPart.sizeGB) * 100);

  container.innerHTML = `
    <div style="flex:1;background:#1E1E22;color:#F4F4F5;padding:20px;display:flex;flex-direction:column;gap:14px;">
      <h3 style="font-size:16px;">Disk Usage Analyzer — /</h3>
      <div style="font-size:13px;color:#A1A1AA;">${rootPart.usedGB} GB used of ${rootPart.sizeGB} GB (${pct}%)</div>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;">
        <div style="background:#26262C;padding:10px 14px;border-radius:8px;display:flex;justify-content:space-between;"><span>/usr</span><span>11.2 GB</span></div>
        <div style="background:#26262C;padding:10px 14px;border-radius:8px;display:flex;justify-content:space-between;"><span>/var</span><span>4.6 GB</span></div>
        <div style="background:#26262C;padding:10px 14px;border-radius:8px;display:flex;justify-content:space-between;"><span>/home/ubuntu</span><span>2.6 GB</span></div>
      </div>
    </div>
  `;
}
