import { windowManager } from './os/windowManager.js';
import { workspaceManager } from './os/workspaces.js';
import { vfs } from './os/vfs.js';
import { networkStack } from './os/networkStack.js';
import { diskManager } from './os/diskManager.js';
import { gitEngine } from './os/gitEngine.js';
import { renderTerminal } from './apps/terminal.js';
import { renderVSCode } from './apps/vscode.js';
import { renderFileManager } from './apps/fileManager.js';
import { renderBrowser } from './apps/browser.js';
import { renderSettings } from './apps/settings.js';
import { renderDisks } from './apps/disks.js';
import { renderGParted } from './apps/gparted.js';
import { renderPowerStats } from './apps/powerStats.js';
import { renderSystemMonitor } from './apps/systemMonitor.js';
import { renderTextEditor } from './apps/textEditor.js';
import { renderCalculator } from './apps/calculator.js';
import { renderLogs } from './apps/logs.js';
import { renderApiClient } from './apps/apiClient.js';
import { renderAppCenter, STORE_APPS } from './apps/appCenter.js';
import { renderExtraApp } from './apps/extraApps.js';
import { renderAchive } from './apps/achive.js';
import { achiveEngine } from './os/achiveEngine.js';
import { powerManager } from './os/powerManager.js';
import { simManager, SIMULATIONS } from './os/simManager.js';
import { renderClocks } from './apps/clocks.js';
import { renderCalendarApp } from './apps/calendarApp.js';
import { renderDiskUsage } from './apps/diskUsage.js';
import { renderTrash } from './apps/trash.js';

const windowsLayer = document.getElementById('windows-layer');
const focusedAppName = document.getElementById('focused-app-name');
const clockText = document.getElementById('clock-text');
const trayEthStatus = document.getElementById('tray-eth-status');
const trayUfwStatus = document.getElementById('tray-ufw-status');
const systemMenuBtn = document.getElementById('tray-system-btn');
const systemMenuDropdown = document.getElementById('system-menu-dropdown');
const btnRebootOs = document.getElementById('btn-reboot-os');
const sysBrightSlider = document.getElementById('sys-bright-slider');
const qsEth = document.getElementById('qs-eth');
const qsEthSub = document.getElementById('qs-eth-sub');
const qsBt = document.getElementById('qs-bt');
const qsPower = document.getElementById('qs-power');
const qsPowerSub = document.getElementById('qs-power-sub');
const qsNight = document.getElementById('qs-night');
const qsDark = document.getElementById('qs-dark');
const qsDnd = document.getElementById('qs-dnd');
const qsAirplane = document.getElementById('qs-airplane');
const qsBtnSettings = document.getElementById('qs-btn-settings');

let nightLightOn = false;
let brightnessVal = 100;

function applyDisplayFilters() {
  const b = `brightness(${brightnessVal / 100})`;
  const n = nightLightOn ? 'sepia(0.24) saturate(1.1)' : '';
  document.getElementById('ubuntu-desktop').style.filter = `${b} ${n}`.trim();
}

if (sysBrightSlider) {
  sysBrightSlider.addEventListener('input', () => {
    brightnessVal = Number(sysBrightSlider.value);
    applyDisplayFilters();
  });
}

if (qsBtnSettings) {
  qsBtnSettings.addEventListener('click', () => {
    systemMenuDropdown.classList.add('hidden');
    launchApp('settings');
  });
}

if (qsEth) {
  qsEth.addEventListener('click', () => {
    networkStack.ethConnected = !networkStack.ethConnected;
    networkStack.notify();
  });
}

[qsBt, qsDnd].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener('click', () => {
    const active = btn.classList.toggle('active');
    btn.querySelector('.qs-pill-sub').textContent = active ? 'On' : 'Off';
  });
});

if (qsDark) {
  qsDark.addEventListener('click', () => {
    const active = qsDark.classList.toggle('active');
    qsDark.querySelector('.qs-pill-sub').textContent = active ? 'On' : 'Off';
  });
}

if (qsPower) {
  const modes = ['Balanced', 'Performance', 'Power Saver'];
  let idx = 0;
  qsPower.addEventListener('click', () => {
    idx = (idx + 1) % modes.length;
    qsPowerSub.textContent = modes[idx];
  });
}

if (qsNight) {
  qsNight.addEventListener('click', () => {
    nightLightOn = qsNight.classList.toggle('active');
    qsNight.querySelector('.qs-pill-sub').textContent = nightLightOn ? 'On' : 'Off';
    applyDisplayFilters();
  });
}

if (qsAirplane) {
  qsAirplane.addEventListener('click', () => {
    const active = qsAirplane.classList.toggle('active');
    qsAirplane.querySelector('.qs-pill-sub').textContent = active ? 'On' : 'Off';
    networkStack.ethConnected = !active;
    networkStack.notify();
  });
}

const workspacePill = document.getElementById('workspace-pill');
const btnActivities = document.getElementById('btn-activities');
const activitiesOverlay = document.getElementById('activities-overlay');
const activitiesWorkspaces = document.getElementById('activities-workspaces');
const btnShowApps = document.getElementById('btn-show-apps');
const appsDrawer = document.getElementById('apps-drawer');
const appsDrawerSearch = document.getElementById('apps-drawer-search');
const appsDrawerGrid = document.getElementById('apps-drawer-grid');

let vscodeApi = null;

windowManager.init(windowsLayer, (title) => {
  focusedAppName.textContent = title;
});

function openVSCode(targetPath) {
  if (!networkStack.vscodeInstalled) {
    windowManager.openApp('texteditor', 'Text Editor', (body) => renderTextEditor(body, targetPath), { width: 640, height: 420, left: 150, top: 60 });
    return;
  }
  windowManager.openApp(
    'vscode',
    'Visual Studio Code',
    (body) => {
      vscodeApi = renderVSCode(body, targetPath);
    },
    { width: 820, height: 520, left: 70, top: 20 }
  );
  if (vscodeApi && targetPath) {
    vscodeApi.openPath(targetPath);
  }
}

const APP_CATALOG = [
  { id: 'appcenter', name: 'App Center', bg: 'linear-gradient(145deg,#0D9488,#0F766E)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>', always: true },
  { id: 'terminal', name: 'Terminal', bg: 'linear-gradient(145deg,#3A1530,#1F0B1B)', icon: '<span style="font-family:var(--font-mono);font-size:18px;font-weight:700;">&gt;_</span>', always: true },
  { id: 'files', name: 'Files', bg: 'linear-gradient(145deg,#F06431,#C93D10)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>', always: true },
  { id: 'browser', name: 'Firefox', bg: 'linear-gradient(145deg,#FF7139,#E64522)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>', always: true },
  { id: 'settings', name: 'Settings', bg: 'linear-gradient(145deg,#4B5563,#1F2937)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>', always: true },
  { id: 'disks', name: 'Disks', bg: 'linear-gradient(145deg,#374151,#111827)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>', always: true },
  { id: 'gparted', name: 'GParted', bg: 'linear-gradient(145deg,#0EA5E9,#0369A1)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v10l8.5 5"/></svg>', always: true },
  { id: 'sysmon', name: 'System Monitor', bg: 'linear-gradient(145deg,#10B981,#047857)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>', always: true },
  { id: 'power', name: 'Power Statistics', bg: 'linear-gradient(145deg,#F59E0B,#B45309)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="16" height="10" rx="2"/><line x1="22" y1="11" x2="22" y2="13"/><path d="M9 10l-2 2h4l-2 2"/></svg>', always: true },
  { id: 'texteditor', name: 'Text Editor', bg: 'linear-gradient(145deg,#6366F1,#4338CA)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>', always: true },
  { id: 'calculator', name: 'Calculator', bg: 'linear-gradient(145deg,#EC4899,#BE185D)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/></svg>', always: true },
  { id: 'logs', name: 'Logs', bg: 'linear-gradient(145deg,#64748B,#334155)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>', always: true },
  { id: 'apiclient', name: 'API Client', bg: 'linear-gradient(145deg,#F97316,#C2410C)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>', always: true },
  { id: 'achive', name: 'Achive', bg: 'linear-gradient(145deg,#F59E0B,#B45309)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>', always: true },
  { id: 'clocks', name: 'Clocks', bg: 'linear-gradient(145deg,#4B5563,#1F2937)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>', always: true },
  { id: 'calendar', name: 'Calendar', bg: 'linear-gradient(145deg,#0D9488,#0F766E)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>', always: true },
  { id: 'diskusage', name: 'Disk Usage Analyzer', bg: 'linear-gradient(145deg,#EC4899,#BE185D)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>', always: true },
  { id: 'vscode', name: 'VS Code', bg: 'linear-gradient(145deg,#007ACC,#005A9E)', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M17.5 2L8.7 10.1 4.4 6.8 2.5 8l4 4-4 4 1.9 1.2 4.3-3.3L17.5 22l4-1.9V3.9L17.5 2zm0 4.6v10.8L11.7 12l5.8-5.4z"/></svg>', always: false },
];

function launchApp(appId) {
  activitiesOverlay.classList.add('hidden');
  appsDrawer.classList.add('hidden');
  const meta = APP_CATALOG.find((a) => a.id === appId) || STORE_APPS.find((a) => a.id === appId) || {};

  switch (appId) {
    case 'terminal':
      windowManager.openApp('terminal', 'ubuntu@linux-pc: ~', (body) => renderTerminal(body, { openCode: openVSCode }), { width: 700, height: 430, left: 40, top: 30, icon: meta.icon, bg: meta.bg, allowMultiple: true });
      break;
    case 'files':
      windowManager.openApp('files', 'Files', (body) => renderFileManager(body, { openCode: openVSCode }), { width: 720, height: 450, left: 90, top: 50, icon: meta.icon, bg: meta.bg, allowMultiple: true });
      break;
    case 'vscode':
      openVSCode('/home/ubuntu/projects');
      break;
    case 'browser':
      windowManager.openApp('browser', 'Firefox Web Browser', (body) => renderBrowser(body), { width: 840, height: 520, left: 120, top: 36, icon: meta.icon, bg: meta.bg, allowMultiple: true });
      break;
    case 'settings':
      windowManager.openApp('settings', 'Settings', (body) => renderSettings(body), { width: 700, height: 480, left: 140, top: 50, icon: meta.icon, bg: meta.bg });
      break;
    case 'disks':
      windowManager.openApp('disks', 'Disks', (body) => renderDisks(body), { width: 720, height: 460, left: 110, top: 45, icon: meta.icon, bg: meta.bg });
      break;
    case 'gparted':
      windowManager.openApp('gparted', 'GParted', (body) => renderGParted(body), { width: 760, height: 470, left: 100, top: 40, icon: meta.icon, bg: meta.bg });
      break;
    case 'sysmon':
      windowManager.openApp('sysmon', 'System Monitor', (body) => renderSystemMonitor(body), { width: 700, height: 450, left: 130, top: 55, icon: meta.icon, bg: meta.bg });
      break;
    case 'power':
      windowManager.openApp('power', 'Power Statistics', (body) => renderPowerStats(body), { width: 620, height: 400, left: 160, top: 70, icon: meta.icon, bg: meta.bg });
      break;
    case 'texteditor':
      windowManager.openApp('texteditor', 'Text Editor', (body) => renderTextEditor(body), { width: 640, height: 420, left: 150, top: 60, icon: meta.icon, bg: meta.bg });
      break;
    case 'calculator':
      windowManager.openApp('calculator', 'Calculator', (body) => renderCalculator(body), { width: 360, height: 420, left: 220, top: 80, icon: meta.icon, bg: meta.bg });
      break;
    case 'logs':
      windowManager.openApp('logs', 'Logs', (body) => renderLogs(body), { width: 680, height: 430, left: 140, top: 60, icon: meta.icon, bg: meta.bg });
      break;
    case 'apiclient':
      windowManager.openApp('apiclient', 'API Client', (body) => renderApiClient(body), { width: 680, height: 460, left: 120, top: 50, icon: meta.icon, bg: meta.bg });
      break;
    case 'appcenter':
      windowManager.openApp('appcenter', 'App Center', (body) => renderAppCenter(body), { width: 780, height: 500, left: 100, top: 40, icon: meta.icon, bg: meta.bg });
      break;
    case 'achive':
      windowManager.openApp('achive', 'Achive', (body) => renderAchive(body), { width: 800, height: 520, left: 90, top: 36, icon: meta.icon, bg: meta.bg });
      break;
    case 'clocks':
      windowManager.openApp('clocks', 'Clocks', (body) => renderClocks(body), { width: 420, height: 320, left: 200, top: 90, icon: meta.icon, bg: meta.bg });
      break;
    case 'calendar':
      windowManager.openApp('calendar', 'Calendar', (body) => renderCalendarApp(body), { width: 480, height: 420, left: 180, top: 70, icon: meta.icon, bg: meta.bg });
      break;
    case 'diskusage':
      windowManager.openApp('diskusage', 'Disk Usage Analyzer', (body) => renderDiskUsage(body), { width: 520, height: 360, left: 160, top: 80, icon: meta.icon, bg: meta.bg });
      break;
    case 'trash':
      windowManager.openApp('trash', 'Trash', (body) => renderTrash(body), { width: 580, height: 400, left: 150, top: 70 });
      break;
    default: {
      const storeApp = STORE_APPS.find((a) => a.id === appId);
      if (storeApp) {
        windowManager.openApp(appId, storeApp.name, (body) => renderExtraApp(body, appId, storeApp.name), { width: 660, height: 440, left: 130, top: 55, icon: storeApp.icon, bg: storeApp.bg });
      }
      break;
    }
  }
}

document.querySelectorAll('.dock-item[data-app]').forEach((btn) => {
  btn.addEventListener('click', () => launchApp(btn.dataset.app));
});

// Activities Overview & Workspaces
function renderActivities() {
  activitiesWorkspaces.innerHTML = '';
  for (let i = 1; i <= workspaceManager.total; i++) {
    const card = document.createElement('div');
    card.className = `ws-card ${i === workspaceManager.activeWorkspace ? 'active' : ''}`;
    const wins = [...windowManager.windows.values()].filter((w) => w.workspace === i);
    card.innerHTML = `
      <div class="ws-card-title"><span>Workspace ${i}</span><span style="opacity:0.6;">${wins.length}</span></div>
      ${wins.length
        ? wins.map((w) => `<div class="ws-win-chip"><div class="ws-win-chip-bar"><span>${w.title}</span><button class="ws-win-close" data-win="${w.appId}" style="background:transparent;border:none;color:#A1A1AA;cursor:pointer;font-size:13px;">×</button></div></div>`).join('')
        : '<div style="flex:1;display:flex;align-items:center;justify-content:center;font-size:11.5px;color:rgba(255,255,255,0.35);">Empty</div>'}
    `;
    card.querySelectorAll('.ws-win-close').forEach((xb) => {
      xb.addEventListener('click', (e) => {
        e.stopPropagation();
        windowManager.closeWindow(xb.dataset.win);
        renderActivities();
      });
    });
    card.addEventListener('click', () => {
      workspaceManager.switchTo(i);
      activitiesOverlay.classList.add('hidden');
    });
    activitiesWorkspaces.appendChild(card);
  }
}

btnActivities.addEventListener('click', () => {
  appsDrawer.classList.add('hidden');
  activitiesOverlay.classList.toggle('hidden');
  if (!activitiesOverlay.classList.contains('hidden')) renderActivities();
});

workspacePill.addEventListener('click', () => {
  appsDrawer.classList.add('hidden');
  activitiesOverlay.classList.toggle('hidden');
  if (!activitiesOverlay.classList.contains('hidden')) renderActivities();
});

workspaceManager.subscribe((ws) => {
  workspacePill.textContent = `WS ${ws}`;
});

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.altKey && e.key === 'ArrowRight') {
    e.preventDefault();
    workspaceManager.next();
  } else if (e.ctrlKey && e.altKey && e.key === 'ArrowLeft') {
    e.preventDefault();
    workspaceManager.prev();
  } else if (e.key === 'Escape') {
    if (powerModal && !powerModal.classList.contains('hidden')) {
      clearInterval(powerTimer);
      powerModal.classList.add('hidden');
    }
    activitiesOverlay.classList.add('hidden');
    appsDrawer.classList.add('hidden');
  }
});

// Show Applications Drawer
function renderAppsDrawer(filter = '') {
  const q = filter.trim().toLowerCase();
  const installedStore = STORE_APPS.filter((a) => a.id !== 'vscode' && a.id !== 'nginx' && networkStack.installedApps.has(a.id));
  const allApps = [...APP_CATALOG.filter((a) => a.always || networkStack.vscodeInstalled), ...installedStore];
  const list = allApps.filter((a) => a.name.toLowerCase().includes(q));
  appsDrawerGrid.innerHTML = list.map((a) => `
    <button class="drawer-app-btn" data-app="${a.id}">
      <div class="drawer-app-icon" style="background:${a.bg};color:#fff;">${a.icon}</div>
      <span>${a.name}</span>
    </button>
  `).join('');
  appsDrawerGrid.querySelectorAll('.drawer-app-btn').forEach((b) => {
    b.addEventListener('click', () => launchApp(b.dataset.app));
  });
}

btnShowApps.addEventListener('click', () => {
  activitiesOverlay.classList.add('hidden');
  appsDrawer.classList.toggle('hidden');
  if (!appsDrawer.classList.contains('hidden')) {
    appsDrawerSearch.value = '';
    renderAppsDrawer('');
    appsDrawerSearch.focus();
  }
});

appsDrawerSearch.addEventListener('input', () => {
  renderAppsDrawer(appsDrawerSearch.value);
});

function updateClock() {
  const now = new Date();
  const datePart = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const timePart = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  clockText.textContent = `${datePart} ${timePart}`;
}
updateClock();
setInterval(updateClock, 15000);

function updateTray() {
  const eth = networkStack.ethConnected;
  trayEthStatus.className = `tray-dot ${eth ? 'connected' : 'disconnected'}`;
  if (qsEth && qsEthSub) {
    qsEth.classList.toggle('active', eth);
    qsEthSub.textContent = eth ? 'Connected' : 'Unplugged';
  }

  const ufw = networkStack.ufw.active;
  trayUfwStatus.className = `tray-dot ${ufw ? 'active' : 'inactive'}`;

  const dockVscode = document.getElementById('dock-vscode');
  if (dockVscode) {
    dockVscode.style.display = networkStack.vscodeInstalled ? 'flex' : 'none';
  }
}

networkStack.subscribe(updateTray);
updateTray();

systemMenuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  systemMenuDropdown.classList.toggle('hidden');
});

document.addEventListener('click', (e) => {
  if (!systemMenuDropdown.contains(e.target) && e.target !== systemMenuBtn) {
    systemMenuDropdown.classList.add('hidden');
  }
});

btnRebootOs.addEventListener('click', () => {
  systemMenuDropdown.classList.add('hidden');
  openPowerModal();
});

const qsBtnLock = document.getElementById('qs-btn-lock');
if (qsBtnLock) {
  qsBtnLock.addEventListener('click', () => {
    systemMenuDropdown.classList.add('hidden');
    powerManager.lock();
  });
}

// Power Modal & Hardware Power States
const powerModal = document.getElementById('power-modal');
const powerCountdown = document.getElementById('power-countdown');
const screenPoweredOff = document.getElementById('screen-powered-off');
const screenPlymouth = document.getElementById('screen-plymouth');
const plymouthMsg = document.getElementById('plymouth-msg');
const screenLock = document.getElementById('screen-lock');
const lockCurtain = document.getElementById('lock-curtain');
const lockPrompt = document.getElementById('lock-prompt');
const lockPwInput = document.getElementById('lock-pw-input');
const lockErr = document.getElementById('lock-err');
const lockTime = document.getElementById('lock-time');
const lockDate = document.getElementById('lock-date');

let powerTimer = null;
function openPowerModal() {
  let sec = 60;
  powerCountdown.textContent = String(sec);
  powerModal.classList.remove('hidden');
  clearInterval(powerTimer);
  powerTimer = setInterval(() => {
    sec--;
    powerCountdown.textContent = String(sec);
    if (sec <= 0) {
      clearInterval(powerTimer);
      powerModal.classList.add('hidden');
      powerManager.powerOff();
    }
  }, 1000);
}

document.getElementById('pm-cancel')?.addEventListener('click', () => {
  clearInterval(powerTimer);
  powerModal.classList.add('hidden');
});
document.getElementById('pm-suspend')?.addEventListener('click', () => {
  clearInterval(powerTimer);
  powerModal.classList.add('hidden');
  powerManager.suspend();
});
document.getElementById('pm-restart')?.addEventListener('click', () => {
  clearInterval(powerTimer);
  powerModal.classList.add('hidden');
  powerManager.reboot();
});
document.getElementById('pm-poweroff')?.addEventListener('click', () => {
  clearInterval(powerTimer);
  powerModal.classList.add('hidden');
  powerManager.powerOff();
});

document.getElementById('hw-power-btn')?.addEventListener('click', () => {
  powerManager.boot();
});

function showLockPassword() {
  lockCurtain.classList.add('hidden');
  lockPrompt.classList.remove('hidden');
  lockErr.textContent = '';
  lockPwInput.value = '';
  setTimeout(() => lockPwInput.focus(), 50);
}

lockCurtain?.addEventListener('click', showLockPassword);

function tryUnlock() {
  if (lockPwInput.value === 'ubuntu') {
    powerManager.setState('desktop');
  } else {
    lockErr.textContent = "Sorry, password authentication didn't work.";
    lockPwInput.classList.remove('shake');
    void lockPwInput.offsetWidth;
    lockPwInput.classList.add('shake');
    lockPwInput.value = '';
  }
}

document.getElementById('lock-unlock-btn')?.addEventListener('click', tryUnlock);
lockPwInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') tryUnlock();
});

powerManager.subscribe((state) => {
  screenPoweredOff.classList.toggle('hidden', state !== 'powered-off');
  screenPlymouth.classList.toggle('hidden', state !== 'booting' && state !== 'shutting-down');
  screenLock.classList.toggle('hidden', state !== 'locked');

  if (state === 'booting') plymouthMsg.textContent = 'Starting Ubuntu 24.04 LTS...';
  if (state === 'shutting-down') plymouthMsg.textContent = 'Stopping systemd services...';
  if (state === 'locked') {
    const now = new Date();
    lockTime.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    lockDate.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    lockCurtain.classList.remove('hidden');
    lockPrompt.classList.add('hidden');
  }
});

window.addEventListener('keydown', (e) => {
  if (powerManager.state === 'locked' && !lockCurtain.classList.contains('hidden')) {
    showLockPassword();
  } else if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'l') {
    e.preventDefault();
    powerManager.lock();
  }
});

// Calendar & Notifications Popover
const panelClockBtn = document.getElementById('panel-clock');
const calendarPopover = document.getElementById('calendar-popover');
const calNotifList = document.getElementById('cal-notif-list');
const calMonthLabel = document.getElementById('cal-month-label');
const calGrid = document.getElementById('cal-grid');
const notifHistory = [];

achiveEngine.onUnlock(({ badge, xp }) => {
  notifHistory.unshift({ title: `Badge Unlocked: ${badge.title} (+${xp} XP)`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
});

function renderCalendarPopover() {
  const now = new Date();
  calMonthLabel.textContent = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  let html = ['S','M','T','W','T','F','S'].map((d) => `<div style="color:#A1A1AA;font-weight:700;">${d}</div>`).join('');
  for (let i = 0; i < first; i++) html += '<div></div>';
  for (let d = 1; d <= days; d++) {
    html += `<div class="cal-day ${d === now.getDate() ? 'today' : ''}">${d}</div>`;
  }
  calGrid.innerHTML = html;

  calNotifList.innerHTML = notifHistory.length
    ? notifHistory.slice(0, 6).map((n) => `<div style="background:rgba(255,255,255,0.06);padding:7px 9px;border-radius:8px;font-size:12px;"><div>${n.title}</div><div style="font-size:10.5px;color:#A1A1AA;">${n.time}</div></div>`).join('')
    : '<div style="font-size:12px;color:#71717A;">No notifications</div>';
}

panelClockBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  systemMenuDropdown.classList.add('hidden');
  calendarPopover.classList.toggle('hidden');
  if (!calendarPopover.classList.contains('hidden')) renderCalendarPopover();
});

document.addEventListener('click', (e) => {
  if (calendarPopover && !calendarPopover.contains(e.target) && e.target !== panelClockBtn) {
    calendarPopover.classList.add('hidden');
  }
});

// Simulations Switcher
const sysSimSelect = document.getElementById('sys-sim-select');
if (sysSimSelect) {
  sysSimSelect.innerHTML = SIMULATIONS.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');
  sysSimSelect.value = simManager.activeSimId;
  sysSimSelect.addEventListener('change', () => {
    for (const id of [...windowManager.windows.keys()]) {
      windowManager.closeWindow(id);
    }
    simManager.switchSim(sysSimSelect.value);
    launchApp('terminal');
  });
}

// Global Custom Ubuntu Context Menu
const desktopWorkspace = document.getElementById('desktop-workspace');
const ctxMenu = document.getElementById('desktop-context-menu');

window.showUbuntuContextMenu = (x, y, items) => {
  ctxMenu.innerHTML = items.map((it) =>
    it.divider
      ? '<div class="sys-menu-divider"></div>'
      : `<button class="ctx-item">${it.label}</button>`
  ).join('');

  const btns = ctxMenu.querySelectorAll('.ctx-item');
  let btnIdx = 0;
  items.forEach((it) => {
    if (it.divider) return;
    const btn = btns[btnIdx++];
    btn.addEventListener('click', () => {
      ctxMenu.classList.add('hidden');
      if (it.action) it.action();
    });
  });

  ctxMenu.style.left = `${Math.min(x, window.innerWidth - 220)}px`;
  ctxMenu.style.top = `${Math.min(y, window.innerHeight - 220)}px`;
  ctxMenu.classList.remove('hidden');
};

document.addEventListener('contextmenu', (e) => {
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
  e.preventDefault();

  const dockBtn = e.target.closest('.dock-item[data-app]');
  if (dockBtn) {
    const appId = dockBtn.dataset.app;
    window.showUbuntuContextMenu(e.clientX, e.clientY, [
      { label: 'Open', action: () => launchApp(appId) },
      ...(windowManager.windows.has(appId) ? [{ label: 'Quit', action: () => windowManager.closeWindow(appId) }] : []),
    ]);
    return;
  }

  const winEl = e.target.closest('.os-window');
  if (winEl) {
    const appId = winEl.dataset.appId;
    window.showUbuntuContextMenu(e.clientX, e.clientY, [
      { label: 'Minimize', action: () => winEl.classList.add('minimized') },
      { label: 'Maximize / Restore', action: () => winEl.classList.toggle('maximized') },
      { divider: true },
      { label: 'Close', action: () => windowManager.closeWindow(appId) },
    ]);
    return;
  }

  if (desktopWorkspace.contains(e.target)) {
    window.showUbuntuContextMenu(e.clientX, e.clientY, [
      { label: 'Open in Terminal', action: () => launchApp('terminal') },
      { label: 'Open Files', action: () => launchApp('files') },
      { divider: true },
      { label: 'Change Background...', action: () => launchApp('settings') },
      { label: 'Display Settings', action: () => launchApp('settings') },
      { label: 'Settings', action: () => launchApp('settings') },
    ]);
  }
});

document.addEventListener('click', (e) => {
  if (e.target.closest('.os-window select')) return;
  if (!ctxMenu.contains(e.target)) {
    ctxMenu.classList.add('hidden');
  }
});

// Custom GNOME Dropdown for all <select> inside .os-window
document.addEventListener('mousedown', (e) => {
  const sel = e.target.closest('.os-window select');
  if (!sel) return;
  e.preventDefault();
  const rect = sel.getBoundingClientRect();
  const items = [...sel.options].map((opt) => ({
    label: (opt.value === sel.value ? '✓ ' : '   ') + opt.textContent,
    action: () => {
      sel.value = opt.value;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    },
  }));
  window.showUbuntuContextMenu(rect.left, rect.bottom + 4, items);
});

// GNOME Achive Toast Notification
const achiveToast = document.getElementById('achive-toast');
const achiveToastTitle = document.getElementById('achive-toast-title');
const achiveToastXp = document.getElementById('achive-toast-xp');
let toastTimer = null;

achiveEngine.onUnlock(({ badge, xp }) => {
  if (!achiveToast) return;
  achiveToastTitle.textContent = badge.title;
  achiveToastXp.textContent = `+${xp} XP`;
  achiveToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    achiveToast.classList.add('hidden');
  }, 4000);
});

if (achiveToast) {
  achiveToast.addEventListener('click', () => {
    achiveToast.classList.add('hidden');
    launchApp('achive');
  });
}

// Dock Window Preview Popover (hover over dock icon with open/minimized windows)
const dockPreview = document.createElement('div');
dockPreview.className = 'dock-preview-popover hidden';
document.body.appendChild(dockPreview);
let previewHideTimer = null;

function showDockPreview(btn, appId) {
  const wins = [...windowManager.windows.values()].filter((w) => w.baseApp === appId || w.appId === appId);
  if (wins.length === 0) {
    dockPreview.classList.add('hidden');
    return;
  }
  const rect = btn.getBoundingClientRect();
  dockPreview.style.top = `${Math.min(rect.top, window.innerHeight - 100)}px`;
  dockPreview.innerHTML = wins.map((w) => `
    <div class="dock-prev-card" data-win="${w.appId}" style="width:176px;">
      <div class="dock-prev-head">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${w.title}</span>
        <button class="dock-prev-close" data-close="${w.appId}" title="Close">×</button>
      </div>
      <div class="dock-prev-thumb" data-thumb="${w.appId}" style="width:160px;height:96px;overflow:hidden;border-radius:4px;background:#141418;position:relative;pointer-events:none;"></div>
    </div>
  `).join('');
  dockPreview.classList.remove('hidden');

  wins.forEach((w) => {
    const thumb = dockPreview.querySelector(`.dock-prev-thumb[data-thumb="${w.appId}"]`);
    if (thumb) {
      const clone = w.el.cloneNode(true);
      clone.classList.remove('minimized', 'ws-hidden', 'win-minimizing', 'win-closing');
      clone.style.position = 'absolute';
      clone.style.top = '0';
      clone.style.left = '0';
      clone.style.transform = 'scale(0.21)';
      clone.style.transformOrigin = 'top left';
      clone.style.pointerEvents = 'none';
      thumb.appendChild(clone);
    }
  });

  dockPreview.querySelectorAll('.dock-prev-card').forEach((card) => {
    card.addEventListener('click', () => {
      const win = windowManager.windows.get(card.dataset.win);
      if (win) {
        win.el.classList.remove('minimized');
        windowManager.focusWindow(win.appId);
      }
      dockPreview.classList.add('hidden');
    });
  });

  dockPreview.querySelectorAll('.dock-prev-close').forEach((xb) => {
    xb.addEventListener('click', (e) => {
      e.stopPropagation();
      windowManager.closeWindow(xb.dataset.close);
      showDockPreview(btn, appId);
    });
  });
}

document.querySelectorAll('.dock-item[data-app]').forEach((btn) => {
  btn.addEventListener('mouseenter', () => {
    clearTimeout(previewHideTimer);
    showDockPreview(btn, btn.dataset.app);
  });
  btn.addEventListener('mouseleave', () => {
    previewHideTimer = setTimeout(() => dockPreview.classList.add('hidden'), 200);
  });
});

dockPreview.addEventListener('mouseenter', () => clearTimeout(previewHideTimer));
dockPreview.addEventListener('mouseleave', () => {
  previewHideTimer = setTimeout(() => dockPreview.classList.add('hidden'), 200);
});

// Boot with Terminal open
launchApp('terminal');
