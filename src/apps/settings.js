import { networkStack } from '../os/networkStack.js';
import { vfs } from '../os/vfs.js';
import { powerManager } from '../os/powerManager.js';

const SETTINGS_KEY = 'ubuntu_sim_settings_v1';

const DEFAULT_SETTINGS = {
  accentColor: '#E95420',
  darkStyle: true,
  activeWallpaper: 0,
  nightLight: false,
  nightTemp: 24,
  resolution: '1920 × 1080 (16:9)',
  refreshRate: '60.00 Hz',
  scale: '100%',
  powerMode: 'Balanced',
  screenBlank: '5 minutes',
  dimScreen: true,
  autoSuspend: true,
  showBatteryPct: true,
  dockSize: 36,
  dockPosition: 'Left',
  showTrashDock: true,
  autoHideDock: false,
  hotCorner: true,
  activeEdges: true,
  dynamicWorkspaces: true,
  workspaceCount: 4,
  dnd: false,
  lockNotif: true,
  btEnabled: false,
  vpnEnabled: false,
  proxyMode: 'Disabled',
  proxyHost: '127.0.0.1',
  proxyPort: '8080',
  sshEnabled: true,
  sambaEnabled: false,
  mediaSharing: false,
  deviceName: 'linux-pc',
  highContrast: false,
  largeText: false,
  reduceAnim: false,
  autoLock: true,
  time24h: false,
  colorProfile: 'sRGB (Default)',
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch (_) {
    return { ...DEFAULT_SETTINGS };
  }
}

export function renderSettings(container, initialTab = 'network') {
  let activeTab = initialTab;
  const st = loadSettings();
  const save = () => {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(st)); } catch (_) {}
  };

  const wallpapers = [
    { name: 'Noble Numbat', bg: 'radial-gradient(circle at 75% 25%, rgba(233,84,32,0.28) 0%, transparent 45%), radial-gradient(circle at 20% 80%, rgba(119,33,111,0.45) 0%, transparent 55%), linear-gradient(135deg, #1b0316 0%, #2c001e 42%, #4a1242 78%, #1d091b 100%)' },
    { name: 'Jammy Jellyfish', bg: 'radial-gradient(circle at 65% 30%, rgba(168,85,247,0.35) 0%, transparent 50%), linear-gradient(135deg, #1e1b4b 0%, #4c1d95 50%, #701a75 100%)' },
    { name: 'Deep Ocean', bg: 'radial-gradient(circle at 30% 25%, rgba(56,189,248,0.25) 0%, transparent 50%), linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #0c4a6e 100%)' },
    { name: 'Forest Pine', bg: 'radial-gradient(circle at 70% 70%, rgba(34,197,94,0.2) 0%, transparent 50%), linear-gradient(135deg, #052e16 0%, #14532d 55%, #064e3b 100%)' },
    { name: 'Midnight Slate', bg: 'linear-gradient(135deg, #09090b 0%, #18181b 50%, #27272a 100%)' },
  ];

  const btDevices = [
    { name: 'Keychron K2 Mechanical Keyboard', status: 'Connected' },
    { name: 'Sony WH-1000XM5', status: 'Disconnected' },
    { name: 'Logitech MX Master 3S', status: 'Paired' },
  ];

  const ic = (p) => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">${p}</svg>`;

  const groups = [
    [
      ['network', 'Network', ic('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>')],
      ['bluetooth', 'Bluetooth', ic('<polyline points="6.5 6.5 17.5 17.5 12 23 12 1 17.5 6.5 6.5 17.5"/>')],
    ],
    [
      ['appearance', 'Appearance', ic('<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/>')],
      ['desktop', 'Ubuntu Desktop', ic('<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/>')],
      ['multitasking', 'Multitasking', ic('<rect x="3" y="4" width="8" height="16" rx="1"/><rect x="13" y="4" width="8" height="16" rx="1"/>')],
      ['notifications', 'Notifications', ic('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>')],
      ['apps', 'Apps', ic('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>')],
    ],
    [
      ['displays', 'Displays', ic('<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="12" y1="17" x2="12" y2="21"/>')],
      ['sound', 'Sound', ic('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>')],
      ['power', 'Power', ic('<rect x="2" y="7" width="16" height="10" rx="2"/><line x1="22" y1="11" x2="22" y2="13"/>')],
      ['mouse', 'Mouse & Touchpad', ic('<rect x="6" y="2" width="12" height="20" rx="6"/><line x1="12" y1="6" x2="12" y2="10"/>')],
      ['keyboard', 'Keyboard', ic('<rect x="2" y="6" width="20" height="12" rx="2"/>')],
      ['printers', 'Printers', ic('<polyline points="6 9 6 2 18 2 18 9"/><rect x="6" y="14" width="12" height="8"/>')],
      ['color', 'Color', ic('<circle cx="12" cy="12" r="9"/>')],
    ],
    [
      ['sharing', 'Sharing', ic('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>')],
      ['accessibility', 'Accessibility', ic('<circle cx="12" cy="5" r="2"/><path d="M5 10h14M12 10v10"/>')],
      ['privacy', 'Privacy & Security', ic('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>')],
      ['system', 'System', ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>')],
    ],
  ];

  const cardStyle = 'background:#26262C;border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:14px 16px;margin-bottom:14px;font-size:13px;';
  const rowStyle = 'display:flex;justify-content:space-between;align-items:center;padding:7px 0;';

  container.innerHTML = `
    <div class="files-app">
      <div class="files-body">
        <div class="files-sidebar" style="width:205px;overflow-y:auto;">
          ${groups.map((grp, gi) => `
            ${gi > 0 ? '<div style="height:1px;background:rgba(255,255,255,0.08);margin:6px 4px;"></div>' : ''}
            ${grp.map(([id, label, icon]) => `<button class="files-place" data-tab="${id}" style="display:flex;align-items:center;gap:9px;">${icon}<span>${label}</span></button>`).join('')}
          `).join('')}
        </div>
        <div style="flex:1;padding:20px 24px;overflow-y:auto;" id="settings-content"></div>
      </div>
    </div>
  `;

  const content = container.querySelector('#settings-content');

  const applyDesktopFilters = () => {
    const desk = document.getElementById('ubuntu-desktop');
    if (!desk) return;
    const filters = [];
    if (st.nightLight) filters.push(`sepia(${st.nightTemp / 100}) saturate(1.1)`);
    if (st.highContrast) filters.push('contrast(1.25)');
    if (st.colorProfile === 'D65 Warm') filters.push('sepia(0.12)');
    if (st.colorProfile === 'High Saturation') filters.push('saturate(1.35)');
    desk.style.filter = filters.join(' ');
    desk.style.fontSize = st.largeText ? '15px' : '';
  };

  const render = () => {
    container.querySelectorAll('.files-place').forEach((b) => b.classList.toggle('active', b.dataset.tab === activeTab));

    if (activeTab === 'network') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Network</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}">
            <div><div style="font-weight:600;">Wired (eth0)</div><div style="font-size:12px;color:#A1A1AA;">${networkStack.ethConnected ? 'Connected - 1000 Mb/s' : 'Cable Unplugged'}</div></div>
            <input type="checkbox" id="set-eth" ${networkStack.ethConnected ? 'checked' : ''} />
          </div>
          <div style="font-size:12.5px;color:#D4D4D8;line-height:1.8;margin-top:8px;border-top:1px solid rgba(255,255,255,0.06);padding-top:8px;">
            <div><strong>IPv4 Address:</strong> ${networkStack.ethConnected ? networkStack.lanIp + ' / 24' : '—'}</div>
            <div><strong>Default Route:</strong> ${networkStack.ethConnected ? networkStack.gatewayIp : '—'}</div>
            <div><strong>DNS:</strong> 192.168.1.1, 8.8.8.8</div>
            <div><strong>Hardware Address:</strong> ${networkStack.macAddress}</div>
          </div>
        </div>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>VPN (WireGuard / Tailscale) ${st.vpnEnabled ? '<span style="color:#4ADE80;font-size:11px;">(100.64.0.12)</span>' : ''}</span><input type="checkbox" id="set-vpn" ${st.vpnEnabled ? 'checked' : ''} /></div>
          <div style="${rowStyle}">
            <span>Network Proxy</span>
            <select id="set-proxy" style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);">
              ${['Disabled', 'Manual', 'Automatic'].map((p) => `<option ${st.proxyMode === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
          ${st.proxyMode === 'Manual' ? `<div style="${rowStyle}"><span>HTTP Proxy</span><input type="text" class="files-pathbar" style="max-width:180px;" value="${st.proxyHost}:${st.proxyPort}" /></div>` : ''}
          <div style="${rowStyle}"><span>ISP Carrier-Grade NAT (CGNAT)</span><input type="checkbox" id="set-cgnat" ${networkStack.cgnatEnabled ? 'checked' : ''} /></div>
        </div>`;
      content.querySelector('#set-eth').addEventListener('change', (e) => { networkStack.ethConnected = e.target.checked; networkStack.notify(); render(); });
      content.querySelector('#set-vpn').addEventListener('change', (e) => { st.vpnEnabled = e.target.checked; save(); render(); });
      content.querySelector('#set-proxy').addEventListener('change', (e) => { st.proxyMode = e.target.value; save(); render(); });
      content.querySelector('#set-cgnat').addEventListener('change', (e) => { networkStack.cgnatEnabled = e.target.checked; networkStack.notify(); render(); });
    } else if (activeTab === 'bluetooth') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Bluetooth</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Bluetooth</span><input type="checkbox" id="set-bt" ${st.btEnabled ? 'checked' : ''} /></div>
        </div>
        ${st.btEnabled ? `<div style="${cardStyle}"><div style="font-weight:600;margin-bottom:8px;">Devices</div>${btDevices.map((d, i) => `
          <div style="${rowStyle}border-top:1px solid rgba(255,255,255,0.06);">
            <div><div>${d.name}</div><div style="font-size:11.5px;color:${d.status === 'Connected' ? '#4ADE80' : '#A1A1AA'};">${d.status}</div></div>
            <button class="files-btn bt-tog" data-i="${i}">${d.status === 'Connected' ? 'Disconnect' : 'Connect'}</button>
          </div>`).join('')}</div>` : ''}`;
      content.querySelector('#set-bt').addEventListener('change', (e) => { st.btEnabled = e.target.checked; save(); render(); });
      content.querySelectorAll('.bt-tog').forEach((b) => b.addEventListener('click', () => {
        const dev = btDevices[Number(b.dataset.i)];
        dev.status = dev.status === 'Connected' ? 'Disconnected' : 'Connected';
        render();
      }));
    } else if (activeTab === 'appearance') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Appearance</h3>
        <div style="${cardStyle}">
          <div style="margin-bottom:10px;font-weight:600;">Style</div>
          <div style="display:flex;gap:10px;margin-bottom:14px;">
            <button id="st-light" class="files-btn" style="background:${!st.darkStyle ? 'var(--ubuntu-orange)' : ''};color:#fff;">Default (Light)</button>
            <button id="st-dark" class="files-btn" style="background:${st.darkStyle ? 'var(--ubuntu-orange)' : ''};color:#fff;">Dark</button>
          </div>
          <div style="margin-bottom:10px;font-weight:600;">Accent Color</div>
          <div style="display:flex;gap:10px;">
            ${['#E95420', '#78716C', '#4D7C0F', '#0F766E', '#3B82F6', '#A855F7', '#EC4899', '#EF4444'].map((c) => `
              <button class="set-accent" data-color="${c}" style="width:26px;height:26px;border-radius:50%;background:${c};border:2px solid ${st.accentColor === c ? '#fff' : 'transparent'};cursor:pointer;"></button>
            `).join('')}
          </div>
        </div>
        <div style="${cardStyle}">
          <div style="margin-bottom:10px;font-weight:600;">Background</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;">
            ${wallpapers.map((w, i) => `
              <button class="set-wall" data-idx="${i}" style="height:68px;border-radius:8px;background:${w.bg};border:2px solid ${st.activeWallpaper === i ? 'var(--ubuntu-orange)' : 'rgba(255,255,255,0.12)'};cursor:pointer;color:#fff;font-size:11px;display:flex;align-items:flex-end;padding:6px;text-shadow:0 1px 3px #000;">${w.name}</button>
            `).join('')}
          </div>
        </div>`;
      content.querySelector('#st-light').addEventListener('click', () => { st.darkStyle = false; save(); render(); });
      content.querySelector('#st-dark').addEventListener('click', () => { st.darkStyle = true; save(); render(); });
      content.querySelectorAll('.set-accent').forEach((b) => b.addEventListener('click', () => {
        st.accentColor = b.dataset.color;
        document.documentElement.style.setProperty('--ubuntu-orange', st.accentColor);
        save(); render();
      }));
      content.querySelectorAll('.set-wall').forEach((b) => b.addEventListener('click', () => {
        st.activeWallpaper = Number(b.dataset.idx);
        document.getElementById('ubuntu-desktop').style.background = wallpapers[st.activeWallpaper].bg;
        save(); render();
      }));
    } else if (activeTab === 'desktop') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Ubuntu Desktop</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Dock Icon Size (${st.dockSize}px)</span><input id="set-dock-sz" type="range" min="28" max="46" value="${st.dockSize}" style="width:150px;accent-color:var(--ubuntu-orange);" /></div>
          <div style="${rowStyle}"><span>Show Trash in Dock</span><input id="set-dock-trash" type="checkbox" ${st.showTrashDock ? 'checked' : ''} /></div>
          <div style="${rowStyle}"><span>Auto-hide the Dock</span><input id="set-dock-hide" type="checkbox" ${st.autoHideDock ? 'checked' : ''} /></div>
        </div>`;
      content.querySelector('#set-dock-sz').addEventListener('input', (e) => {
        st.dockSize = Number(e.target.value);
        document.querySelectorAll('.dock-icon').forEach((icEl) => { icEl.style.width = `${st.dockSize}px`; icEl.style.height = `${st.dockSize}px`; });
        save();
      });
      content.querySelector('#set-dock-trash').addEventListener('change', (e) => {
        st.showTrashDock = e.target.checked;
        const tr = document.querySelector('.dock-item[data-app="trash"]');
        if (tr) tr.style.display = st.showTrashDock ? 'flex' : 'none';
        save();
      });
      content.querySelector('#set-dock-hide').addEventListener('change', (e) => { st.autoHideDock = e.target.checked; save(); });
    } else if (activeTab === 'displays') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Displays</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Resolution</span><select id="set-res" style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);">${['1920 × 1080 (16:9)', '1600 × 900 (16:9)', '1366 × 768 (16:9)'].map((r) => `<option ${st.resolution === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
          <div style="${rowStyle}"><span>Refresh Rate</span><select id="set-hz" style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);">${['60.00 Hz', '120.00 Hz'].map((h) => `<option ${st.refreshRate === h ? 'selected' : ''}>${h}</option>`).join('')}</select></div>
          <div style="${rowStyle}"><span>Scale</span><select id="set-scale" style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);">${['100%', '125%', '150%'].map((s) => `<option ${st.scale === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          <div style="${rowStyle}"><span>Night Light</span><input type="checkbox" id="set-night" ${st.nightLight ? 'checked' : ''} /></div>
          ${st.nightLight ? `<div style="${rowStyle}"><span>Color Temperature</span><input id="set-ntemp" type="range" min="10" max="45" value="${st.nightTemp}" style="width:150px;accent-color:var(--ubuntu-orange);" /></div>` : ''}
        </div>`;
      content.querySelector('#set-res').addEventListener('change', (e) => { st.resolution = e.target.value; save(); });
      content.querySelector('#set-hz').addEventListener('change', (e) => { st.refreshRate = e.target.value; save(); });
      content.querySelector('#set-scale').addEventListener('change', (e) => { st.scale = e.target.value; save(); });
      content.querySelector('#set-night').addEventListener('change', (e) => { st.nightLight = e.target.checked; applyDesktopFilters(); save(); render(); });
      content.querySelector('#set-ntemp')?.addEventListener('input', (e) => { st.nightTemp = Number(e.target.value); applyDesktopFilters(); save(); });
    } else if (activeTab === 'sound') {
      const qsVol = document.getElementById('sys-vol-slider');
      const curVol = qsVol ? qsVol.value : 75;
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Sound</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Output Device</span><select style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);"><option>Built-in Audio Analog Stereo</option><option>HDMI / DisplayPort</option></select></div>
          <div style="${rowStyle}"><span>Output Volume (<span id="set-vol-pct">${curVol}%</span>)</span><input id="set-vol-range" type="range" min="0" max="100" value="${curVol}" style="width:160px;accent-color:var(--ubuntu-orange);" /></div>
          <div style="${rowStyle}"><span>Alert Sound</span><select style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);"><option>Bark (Default)</option><option>Drip</option><option>Glass</option><option>Sonar</option></select></div>
        </div>`;
      content.querySelector('#set-vol-range').addEventListener('input', (e) => {
        content.querySelector('#set-vol-pct').textContent = `${e.target.value}%`;
        if (qsVol) qsVol.value = e.target.value;
      });
    } else if (activeTab === 'power') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Power</h3>
        <div style="${cardStyle}">
          <div style="font-weight:600;margin-bottom:8px;">Power Mode</div>
          ${['Performance', 'Balanced', 'Power Saver'].map((m) => `<label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;cursor:pointer;"><input type="radio" name="pmode" value="${m}" ${st.powerMode === m ? 'checked' : ''} /><span>${m}</span></label>`).join('')}
        </div>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Screen Blank</span><select id="set-blank" style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);">${['1 minute', '5 minutes', '15 minutes', 'Never'].map((t) => `<option ${st.screenBlank === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
          <div style="${rowStyle}"><span>Show Battery Percentage</span><input id="set-bat" type="checkbox" ${st.showBatteryPct ? 'checked' : ''} /></div>
        </div>`;
      content.querySelectorAll('input[name="pmode"]').forEach((r) => r.addEventListener('change', () => { st.powerMode = r.value; save(); }));
      content.querySelector('#set-blank').addEventListener('change', (e) => { st.screenBlank = e.target.value; save(); });
      content.querySelector('#set-bat').addEventListener('change', (e) => { st.showBatteryPct = e.target.checked; save(); });
    } else if (activeTab === 'sharing') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Sharing</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Device Name</span><input id="set-devname" type="text" class="files-pathbar" style="max-width:180px;" value="${st.deviceName}" /></div>
          <div style="${rowStyle}"><span>Remote Login (SSH)</span><input type="checkbox" id="set-ssh" ${st.sshEnabled ? 'checked' : ''} /></div>
          <div style="${rowStyle}"><span>File Sharing (Samba)</span><input type="checkbox" id="set-samba" ${st.sambaEnabled ? 'checked' : ''} /></div>
        </div>`;
      content.querySelector('#set-devname').addEventListener('change', (e) => { st.deviceName = e.target.value.trim() || 'linux-pc'; vfs.writeFile('/etc/hostname', st.deviceName + '\n'); save(); });
      content.querySelector('#set-ssh').addEventListener('change', (e) => { st.sshEnabled = e.target.checked; save(); });
      content.querySelector('#set-samba').addEventListener('change', (e) => { st.sambaEnabled = e.target.checked; save(); });
    } else if (activeTab === 'accessibility') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Accessibility</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Large Text</span><input id="set-acc-text" type="checkbox" ${st.largeText ? 'checked' : ''} /></div>
          <div style="${rowStyle}"><span>High Contrast</span><input id="set-acc-hc" type="checkbox" ${st.highContrast ? 'checked' : ''} /></div>
          <div style="${rowStyle}"><span>Reduce Animation</span><input id="set-acc-anim" type="checkbox" ${st.reduceAnim ? 'checked' : ''} /></div>
        </div>`;
      content.querySelector('#set-acc-text').addEventListener('change', (e) => { st.largeText = e.target.checked; applyDesktopFilters(); save(); });
      content.querySelector('#set-acc-hc').addEventListener('change', (e) => { st.highContrast = e.target.checked; applyDesktopFilters(); save(); });
      content.querySelector('#set-acc-anim').addEventListener('change', (e) => { st.reduceAnim = e.target.checked; save(); });
    } else if (activeTab === 'privacy') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Privacy &amp; Security</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Automatic Screen Lock</span><input id="set-autolock" type="checkbox" ${st.autoLock ? 'checked' : ''} /></div>
          <div style="${rowStyle}"><span>Lock Screen</span><button id="set-lock-now" class="files-btn">Lock Now</button></div>
        </div>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>UFW Firewall</span><input type="checkbox" id="set-ufw" ${networkStack.ufw.active ? 'checked' : ''} /></div>
          <div style="${rowStyle}"><span>Trash</span><button id="set-empty-trash" class="files-btn" style="color:#FCA5A5;">Empty Trash</button></div>
        </div>`;
      content.querySelector('#set-autolock').addEventListener('change', (e) => { st.autoLock = e.target.checked; save(); });
      content.querySelector('#set-lock-now').addEventListener('click', () => powerManager.lock());
      content.querySelector('#set-ufw').addEventListener('change', (e) => { networkStack.ufw.active = e.target.checked; networkStack.notify(); });
      content.querySelector('#set-empty-trash').addEventListener('click', () => {
        for (const it of vfs.readdir('/home/ubuntu/.local/share/Trash') || []) vfs.rm(it.path, true);
      });
    } else if (activeTab === 'system') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">System</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>User</span><span>ubuntu (Administrator)</span></div>
          <div style="${rowStyle}"><span>Time Format</span><select id="set-t24" style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);"><option value="12" ${!st.time24h ? 'selected' : ''}>12-Hour</option><option value="24" ${st.time24h ? 'selected' : ''}>24-Hour</option></select></div>
        </div>
        <div style="${cardStyle}line-height:1.8;">
          <div><strong>Device Name:</strong> ${st.deviceName}</div>
          <div><strong>OS:</strong> Ubuntu 24.04.2 LTS (64-bit)</div>
          <div><strong>GNOME Version:</strong> 46 (Wayland)</div>
          <div><strong>Kernel:</strong> Linux 6.8.0-45-generic</div>
          <div><strong>Hardware:</strong> Virtual x86_64 8-Core | 8.0 GiB RAM | 256.0 GB Disk</div>
        </div>`;
      content.querySelector('#set-t24').addEventListener('change', (e) => { st.time24h = e.target.value === '24'; save(); });
    } else if (activeTab === 'color') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Color</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Built-in Display Profile</span><select id="set-col" style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);">${['sRGB (Default)', 'D65 Warm', 'High Saturation'].map((c) => `<option ${st.colorProfile === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        </div>`;
      content.querySelector('#set-col').addEventListener('change', (e) => { st.colorProfile = e.target.value; applyDesktopFilters(); save(); });
    } else if (activeTab === 'printers') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Printers</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>PDF Virtual Printer — Ready</span><button id="set-print-test" class="files-btn">Print Test Page</button></div>
          <div id="set-print-msg" style="font-size:12px;color:#4ADE80;margin-top:6px;"></div>
        </div>`;
      content.querySelector('#set-print-test').addEventListener('click', () => {
        vfs.writeFile('/home/ubuntu/Downloads/test-page.pdf', '%PDF-1.4 Ubuntu 24.04 Test Page\n');
        content.querySelector('#set-print-msg').textContent = 'Saved test-page.pdf to ~/Downloads/';
      });
    } else if (activeTab === 'multitasking') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Multitasking</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Hot Corner (Top-Left Activities)</span><input type="checkbox" id="set-hot" ${st.hotCorner ? 'checked' : ''} /></div>
          <div style="${rowStyle}"><span>Active Screen Edges</span><input type="checkbox" id="set-edges" ${st.activeEdges ? 'checked' : ''} /></div>
        </div>
        <div style="${cardStyle}">
          <div style="font-weight:600;margin-bottom:8px;">Workspaces</div>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;cursor:pointer;"><input type="radio" name="wsmod" value="dyn" ${st.dynamicWorkspaces ? 'checked' : ''} /><span>Dynamic Workspaces</span></label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="radio" name="wsmod" value="fix" ${!st.dynamicWorkspaces ? 'checked' : ''} /><span>Fixed Number of Workspaces (${st.workspaceCount})</span></label>
        </div>`;
      content.querySelector('#set-hot').addEventListener('change', (e) => { st.hotCorner = e.target.checked; save(); });
      content.querySelector('#set-edges').addEventListener('change', (e) => { st.activeEdges = e.target.checked; save(); });
    } else if (activeTab === 'notifications') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Notifications</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Do Not Disturb</span><input type="checkbox" id="set-dnd" ${st.dnd ? 'checked' : ''} /></div>
          <div style="${rowStyle}"><span>Lock Screen Notifications</span><input type="checkbox" id="set-lnotif" ${st.lockNotif ? 'checked' : ''} /></div>
        </div>
        <div style="${cardStyle}">
          <div style="font-weight:600;margin-bottom:8px;">App Notifications</div>
          ${['Achive', 'Terminal', 'Firefox', 'Files', 'Software Updater'].map((app) => `<div style="${rowStyle}"><span>${app}</span><input type="checkbox" checked /></div>`).join('')}
        </div>`;
      content.querySelector('#set-dnd').addEventListener('change', (e) => { st.dnd = e.target.checked; save(); });
      content.querySelector('#set-lnotif').addEventListener('change', (e) => { st.lockNotif = e.target.checked; save(); });
    } else if (activeTab === 'apps') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Apps &amp; Default Applications</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Web</span><select style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);"><option>Firefox</option><option>Chromium</option></select></div>
          <div style="${rowStyle}"><span>Text Editor</span><select style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);"><option>GNOME Text Editor</option><option>Visual Studio Code</option></select></div>
          <div style="${rowStyle}"><span>Terminal</span><select style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);"><option>GNOME Terminal</option></select></div>
        </div>`;
    } else if (activeTab === 'mouse') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Mouse &amp; Touchpad</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Primary Button</span><select style="background:#18181B;color:#fff;border:1px solid rgba(255,255,255,0.15);"><option>Left</option><option>Right</option></select></div>
          <div style="${rowStyle}"><span>Pointer Speed</span><input type="range" min="1" max="10" value="6" style="width:150px;accent-color:var(--ubuntu-orange);" /></div>
          <div style="${rowStyle}"><span>Natural Scrolling</span><input type="checkbox" /></div>
          <div style="${rowStyle}"><span>Tap to Click</span><input type="checkbox" checked /></div>
        </div>`;
    } else if (activeTab === 'keyboard') {
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">Keyboard</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Input Source</span><span>English (US)</span></div>
          <div style="${rowStyle}"><span>Key Repeat</span><input type="checkbox" checked /></div>
        </div>
        <div style="${cardStyle}">
          <div style="font-weight:600;margin-bottom:8px;">Keyboard Shortcuts</div>
          <div style="font-size:12px;color:#D4D4D8;line-height:1.8;">
            <div><code>Ctrl+Alt+L</code> — Lock Screen</div>
            <div><code>Ctrl+Alt+ArrowLeft/Right</code> — Switch Workspace</div>
            <div><code>Esc</code> — Close Overview / Drawer</div>
          </div>
        </div>`;
    } else {
      const label = groups.flat().find(([id]) => id === activeTab)?.[1] || activeTab;
      content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:16px;">${label}</h3>
        <div style="${cardStyle}">
          <div style="${rowStyle}"><span>Enable ${label}</span><input type="checkbox" checked /></div>
          <div style="font-size:12px;color:#A1A1AA;margin-top:6px;">Configured with Ubuntu 24.04 LTS defaults.</div>
        </div>`;
    }
  };

  container.querySelectorAll('.files-place').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      render();
    });
  });

  render();
}
