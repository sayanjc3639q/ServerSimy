import { networkStack } from '../os/networkStack.js';
import { vfs } from '../os/vfs.js';

const svg = (path, view = '0 0 24 24') => `<svg viewBox="${view}" width="22" height="22" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

export const STORE_APPS = [
  // Core Ubuntu & System Admin
  { id: 'vscode', name: 'Visual Studio Code', cat: 'Developer', desc: 'Code editing. Redefined.', bg: '#007ACC', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="#fff"><path d="M17.5 2L8.7 10.1 4.4 6.8 2.5 8l4 4-4 4 1.9 1.2 4.3-3.3L17.5 22l4-1.9V3.9L17.5 2z"/></svg>' },
  { id: 'nginx', name: 'Nginx', cat: 'DevOps & Cloud', desc: 'High performance web server and reverse proxy.', bg: '#009639', icon: svg('<path d="M12 2L3 7v10l9 5 9-5V7l-9-5z"/><path d="M9 16V8l6 8V8"/>') },
  { id: 'updater', name: 'Software Updater', cat: 'System', desc: 'APT & Snap Update Manager.', bg: '#E95420', icon: svg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>') },
  { id: 'seahorse', name: 'Passwords and Keys', cat: 'System', desc: 'Seahorse — SSH & GPG Keyring.', bg: '#4B5563', icon: svg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>') },
  // Developer & API
  { id: 'jetbrains', name: 'JetBrains IntelliJ IDEA', cat: 'Developer', desc: 'Capable and ergonomic IDE.', bg: '#FE315D', icon: '<span style="color:#fff;font-weight:800;font-size:15px;">IJ</span>' },
  { id: 'githubdesk', name: 'GitHub Desktop', cat: 'Developer', desc: 'Visual Git & PR Client.', bg: '#24292E', icon: svg('<circle cx="12" cy="12" r="9"/><path d="M9 19c-4 1.5-4-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>') },
  { id: 'dbeaver', name: 'DBeaver', cat: 'Developer', desc: 'SQL & Database Explorer.', bg: '#5D4037', icon: svg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>') },
  { id: 'redisinsight', name: 'Redis Insight', cat: 'Developer', desc: 'Upstash / Redis Key-Value Viewer.', bg: '#DC2626', icon: svg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>') },
  { id: 'mongocompass', name: 'MongoDB Compass', cat: 'Developer', desc: 'NoSQL Document Viewer.', bg: '#10B981', icon: svg('<path d="M12 2C8 8 6 12 12 22c6-10 4-14 0-20z"/>') },
  { id: 'regex', name: 'Regex Tester', cat: 'Developer', desc: 'Live Regular Expression Debugger.', bg: '#8B5CF6', icon: '<span style="color:#fff;font-family:var(--font-mono);font-size:14px;font-weight:700;">.*</span>' },
  { id: 'jsonfmt', name: 'JSON Formatter', cat: 'Developer', desc: 'JSON / YAML Validator & Formatter.', bg: '#0EA5E9', icon: '<span style="color:#fff;font-family:var(--font-mono);font-size:14px;font-weight:700;">{}</span>' },
  { id: 'jwt', name: 'JWT Debugger', cat: 'Developer', desc: 'Token Encoder & Decoder.', bg: '#EC4899', icon: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/>') },
  { id: 'cron', name: 'Cron Editor', cat: 'Developer', desc: 'Visual Crontab Scheduler.', bg: '#6366F1', icon: svg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>') },
  // DevOps & Cloud
  { id: 'docker', name: 'Docker Desktop', cat: 'DevOps & Cloud', desc: 'Containers, Images & Compose Manager.', bg: '#2496ED', icon: svg('<rect x="3" y="10" width="18" height="8" rx="2"/><path d="M7 10V6h4v4M13 10V6h4v4"/>') },
  { id: 'k8slens', name: 'Kubernetes Lens', cat: 'DevOps & Cloud', desc: 'Cluster & Pod Dashboard.', bg: '#326CE5', icon: svg('<polygon points="12 2 20 7 20 17 12 22 4 17 4 7 12 2"/>') },
  { id: 'wireshark', name: 'Wireshark', cat: 'DevOps & Cloud', desc: 'Live Packet Capture & Protocol Analyzer.', bg: '#1679A7', icon: svg('<path d="M3 18c4-8 8-8 12 0 2-4 4-4 6 0"/>') },
  { id: 'ufwgui', name: 'UFW Firewall GUI', cat: 'DevOps & Cloud', desc: 'Gufw Visual Firewall Manager.', bg: '#DC2626', icon: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>') },
  { id: 'remmina', name: 'Remmina', cat: 'DevOps & Cloud', desc: 'Remote Desktop / RDP & VNC Client.', bg: '#059669', icon: svg('<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>') },
  { id: 'filezilla', name: 'FileZilla', cat: 'DevOps & Cloud', desc: 'FTP / SFTP File Transfer Client.', bg: '#B91C1C', icon: svg('<path d="M4 4h16v16H4z"/><path d="M8 9h8l-6 6h6"/>') },
  { id: 'tailscale', name: 'VPN / Tailscale', cat: 'DevOps & Cloud', desc: 'Mesh VPN & Tunnel Controller.', bg: '#1E293B', icon: svg('<circle cx="6" cy="12" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="12" cy="18" r="2"/>') },
  // Internet & Comm
  { id: 'thunderbird', name: 'Thunderbird', cat: 'Internet', desc: 'Email & Calendar Client.', bg: '#0A84FF', icon: svg('<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>') },
  { id: 'chromium', name: 'Chromium', cat: 'Internet', desc: 'Open-source web browser.', bg: '#3B82F6', icon: svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>') },
  { id: 'slack', name: 'Slack', cat: 'Internet', desc: 'Developer Team Chat.', bg: '#4A154B', icon: svg('<path d="M6 15a2 2 0 1 1-2-2h2v2zm1 0a2 2 0 0 1 2-2v5a2 2 0 1 1-2-2v-1z"/>') },
  { id: 'discord', name: 'Discord', cat: 'Internet', desc: 'Community & Voice Channels.', bg: '#5865F2', icon: svg('<path d="M9 12h.01M15 12h.01M7 7c3-1.5 7-1.5 10 0l2 9c-2 2-4 2.5-7 2.5s-5-.5-7-2.5l2-9z"/>') },
  { id: 'speedtest', name: 'Speedtest', cat: 'Internet', desc: 'Network Bandwidth & Latency Tester.', bg: '#0F172A', icon: svg('<path d="M12 12l4-4"/><circle cx="12" cy="12" r="9"/>') },
  // Office & Productivity
  { id: 'writer', name: 'LibreOffice Writer', cat: 'Productivity', desc: 'Word Processor.', bg: '#18A303', icon: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>') },
  { id: 'calc', name: 'LibreOffice Calc', cat: 'Productivity', desc: 'Spreadsheets.', bg: '#15803D', icon: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="3" x2="9" y2="21"/>') },
  { id: 'obsidian', name: 'Obsidian', cat: 'Productivity', desc: 'Markdown Notes & Knowledge Graph.', bg: '#7C3AED', icon: svg('<polygon points="12 2 19 9 15 22 6 18 5 8 12 2"/>') },
  // Graphics & Media
  { id: 'gimp', name: 'GIMP', cat: 'Graphics & Media', desc: 'GNU Image Manipulation Program.', bg: '#57534E', icon: svg('<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>') },
  { id: 'inkscape', name: 'Inkscape', cat: 'Graphics & Media', desc: 'Vector SVG Editor.', bg: '#18181B', icon: svg('<polygon points="12 2 22 19 12 15 2 19 12 2"/>') },
  { id: 'vlc', name: 'VLC Media Player', cat: 'Graphics & Media', desc: 'Play video and music.', bg: '#FF8800', icon: svg('<polygon points="5 3 19 12 5 21 5 3"/>') },
  { id: 'rhythmbox', name: 'Rhythmbox', cat: 'Graphics & Media', desc: 'Music & Podcast Player.', bg: '#E95420', icon: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>') },
  // Utilities & Shells
  { id: 'zsh', name: 'Zsh (Oh My Zsh)', cat: 'Utilities', desc: 'Extended Bourne shell.', bg: '#18181B', icon: '<span style="color:#4ADE80;font-family:var(--font-mono);font-size:14px;font-weight:700;">zsh</span>' },
  { id: 'htop', name: 'htop', cat: 'Utilities', desc: 'Interactive process viewer.', bg: '#0D9488', icon: svg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>') },
  { id: 'archiver', name: 'Archive Manager', cat: 'Utilities', desc: 'File Roller — .zip, .tar.gz.', bg: '#B45309', icon: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/>') },
  { id: 'fonts', name: 'Fonts', cat: 'Utilities', desc: 'System Font Viewer & Manager.', bg: '#475569', icon: '<span style="color:#fff;font-size:16px;font-weight:700;">Aa</span>' },
];

export function renderAppCenter(container) {
  let category = 'Explore';
  let query = '';

  const PREINSTALLED_APPS = [
    { id: 'firefox', name: 'Firefox', cat: 'Internet', desc: 'Web Browser', bg: '#E64522', icon: svg('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>') },
    { id: 'files', name: 'Files', cat: 'System', desc: 'Nautilus File Manager', bg: '#E95420', icon: svg('<path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>') },
    { id: 'terminal', name: 'GNOME Terminal', cat: 'System', desc: 'Bash Command Line', bg: '#300A24', icon: '<span style="color:#fff;font-family:var(--font-mono);font-size:15px;font-weight:700;">&gt;_</span>' },
    { id: 'settings', name: 'Settings', cat: 'System', desc: 'GNOME Control Center', bg: '#4B5563', icon: svg('<circle cx="12" cy="12" r="3"/>') },
    { id: 'disks', name: 'Disks', cat: 'System', desc: 'GNOME Disk Utility', bg: '#374151', icon: svg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>') },
    { id: 'gparted', name: 'GParted', cat: 'System', desc: 'Partition Editor', bg: '#0EA5E9', icon: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2v10l8.5 5"/>') },
    { id: 'sysmon', name: 'System Monitor', cat: 'System', desc: 'Processes & Resources', bg: '#10B981', icon: svg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>') },
    { id: 'achive', name: 'Achive', cat: 'Utilities', desc: 'Lab Badges & XP Tracker', bg: '#F59E0B', icon: svg('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>') },
  ];

  const isAppInstalled = (id) => {
    if (PREINSTALLED_APPS.some((p) => p.id === id)) return true;
    if (id === 'vscode') return networkStack.vscodeInstalled;
    if (id === 'nginx') return networkStack.nginxInstalled;
    return networkStack.installedApps.has(id);
  };

  const installApp = (id) => {
    if (id === 'vscode') {
      networkStack.vscodeInstalled = true;
    } else if (id === 'nginx') {
      vfs.mkdir('/etc/nginx/sites-available', true);
      vfs.mkdir('/etc/nginx/sites-enabled', true);
      vfs.mkdir('/var/log/nginx', true);
      vfs.writeFile('/etc/nginx/nginx.conf', 'user www-data;\nworker_processes auto;\nhttp {\n  include /etc/nginx/sites-enabled/*;\n}\n');
      vfs.writeFile('/var/log/nginx/access.log', '');
      vfs.writeFile('/var/log/nginx/error.log', '');
      networkStack.nginxInstalled = true;
    } else {
      networkStack.installedApps.add(id);
    }
    networkStack.notify();
  };

  container.innerHTML = `
    <div style="flex:1;display:flex;background:#F6F6F7;color:#1F2937;font-family:var(--font-sans);overflow:hidden;">
      <div style="width:190px;background:#EBEBED;border-right:1px solid #DCDCE0;padding:14px 10px;display:flex;flex-direction:column;gap:4px;overflow-y:auto;">
        <div style="font-weight:700;font-size:14px;padding:4px 8px 12px;">App Center</div>
        ${['Explore', 'System', 'Developer', 'DevOps & Cloud', 'Internet', 'Productivity', 'Graphics & Media', 'Utilities', 'Manage'].map((c) => `
          <button class="ac-cat" data-cat="${c}" style="text-align:left;padding:7px 10px;border-radius:6px;border:none;cursor:pointer;font-size:12.5px;background:${c === category ? '#E95420' : 'transparent'};color:${c === category ? '#fff' : '#374151'};">${c}</button>
        `).join('')}
      </div>
      <div style="flex:1;padding:20px 24px;overflow-y:auto;">
        <input id="ac-search" type="text" placeholder="Search apps" style="width:100%;max-width:380px;padding:8px 12px;border:1px solid #D1D5DB;border-radius:8px;font-size:13px;margin-bottom:18px;outline:none;" />
        <h2 id="ac-heading" style="font-size:20px;margin-bottom:14px;">${category}</h2>
        <div id="ac-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;"></div>
      </div>
    </div>
  `;

  const grid = container.querySelector('#ac-grid');
  const heading = container.querySelector('#ac-heading');

  const render = () => {
    heading.textContent = query ? `Search: "${query}"` : category;
    container.querySelectorAll('.ac-cat').forEach((b) => {
      const active = b.dataset.cat === category;
      b.style.background = active ? '#E95420' : 'transparent';
      b.style.color = active ? '#FFFFFF' : '#374151';
    });

    const allManageable = [...PREINSTALLED_APPS, ...STORE_APPS];
    const list = (category === 'Manage' ? allManageable : STORE_APPS).filter((a) => {
      if (query) return (a.name + a.desc).toLowerCase().includes(query.toLowerCase());
      if (category === 'Explore') return true;
      if (category === 'Manage') return isAppInstalled(a.id);
      return a.cat === category;
    });

    grid.innerHTML = list.map((a) => {
      const installed = isAppInstalled(a.id);
      return `
        <div style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:10px;padding:14px;display:flex;gap:12px;align-items:flex-start;">
          <div style="width:44px;height:44px;border-radius:10px;background:${a.bg};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            ${a.icon}
          </div>
          <div style="flex:1;display:flex;flex-direction:column;gap:5px;">
            <div style="font-weight:600;font-size:13.5px;">${a.name}</div>
            <div style="font-size:12px;color:#6B7280;line-height:1.35;">${a.desc}</div>
            <div style="margin-top:4px;">
              ${installed
                ? '<span style="font-size:12px;color:#16A34A;font-weight:600;">✓ Installed</span>'
                : `<button class="ac-inst-btn" data-id="${a.id}" style="background:#E95420;color:#fff;border:none;padding:5px 12px;border-radius:6px;font-size:12px;cursor:pointer;">Install</button>`}
            </div>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.ac-inst-btn').forEach((b) => {
      b.addEventListener('click', () => {
        installApp(b.dataset.id);
        render();
      });
    });
  };

  container.querySelectorAll('.ac-cat').forEach((b) => {
    b.addEventListener('click', () => {
      category = b.dataset.cat;
      query = '';
      render();
    });
  });

  container.querySelector('#ac-search').addEventListener('input', (e) => {
    query = e.target.value;
    render();
  });

  const unsub = networkStack.subscribe(render);
  render();
  return { destroy: unsub };
}
