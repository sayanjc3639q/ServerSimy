import { vfs } from '../os/vfs.js';
import { networkStack } from '../os/networkStack.js';
import { diskManager } from '../os/diskManager.js';
import { gitEngine } from '../os/gitEngine.js';
import { cloudState } from '../os/cloudState.js';
import { achiveEngine } from '../os/achiveEngine.js';
import { powerManager } from '../os/powerManager.js';
import { handleFsCommand } from '../os/commands/fsCommands.js';
import { handleTextCommand } from '../os/commands/textCommands.js';
import { handleSysCommand } from '../os/commands/sysCommands.js';
import { handleNetCommand } from '../os/commands/netCommands.js';
import { handleArchiveCommand } from '../os/commands/archiveCommands.js';
import { packageManager } from '../os/runtimes/packageManager.js';
import { compileC, runElfBinary } from '../os/runtimes/gccRuntime.js';
import { compileJava, runJavaClass } from '../os/runtimes/jvmRuntime.js';
import { nvmManager, runJsScript } from '../os/runtimes/nodeVersionManager.js';

export function renderTerminal(container, { openCode } = {}) {
  let cwd = '/home/ubuntu';
  const history = [];
  let histIdx = -1;
  let fgPid = null;
  let sudoAuthUntil = 0;
  let isRootShell = false;
  let sshHost = null;
  let isBusy = false;

  container.innerHTML = `<div class="terminal-app" tabindex="0"></div>`;
  const term = container.querySelector('.terminal-app');

  const printLine = (text, cls = '') => {
    const div = document.createElement('div');
    div.className = `term-line ${cls}`;
    div.textContent = text;
    term.appendChild(div);
    term.scrollTop = term.scrollHeight;
  };

  const formatPromptCwd = (dir) => {
    if (dir === '/home/ubuntu') return '~';
    if (dir.startsWith('/home/ubuntu/')) return '~/' + dir.slice('/home/ubuntu/'.length);
    return dir;
  };

  const renderPrompt = () => {
    const existing = term.querySelector('.term-input-row');
    if (existing) existing.remove();

    const row = document.createElement('div');
    row.className = 'term-input-row';
    const userLabel = isRootShell ? 'root@linux-pc' : sshHost ? `ubuntu@${sshHost}` : 'ubuntu@linux-pc';
    const promptChar = isRootShell ? '#' : '$';
    row.innerHTML = `
      <span class="term-prompt"><span class="p-user" style="color:${isRootShell ? '#EF4444' : '#8AE234'}">${userLabel}</span><span class="p-sep">:</span><span class="p-cwd">${formatPromptCwd(cwd)}</span><span class="p-sep">${promptChar}</span></span>
      <input type="text" class="term-input" autocomplete="off" spellcheck="false" />
    `;
    term.appendChild(row);
    const input = row.querySelector('.term-input');
    input.focus();
    term.scrollTop = term.scrollHeight;

    input.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        term.innerHTML = '';
        renderPrompt();
        return;
      }

      if (e.ctrlKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        if (fgPid !== null) {
          networkStack.stopNodeProcess(fgPid);
          fgPid = null;
          printLine('^C', 'warn');
          renderPrompt();
        } else {
          printLine(`ubuntu@linux-pc:${formatPromptCwd(cwd)}$ ${input.value}^C`);
          renderPrompt();
        }
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (history.length > 0 && histIdx < history.length - 1) {
          histIdx++;
          input.value = history[history.length - 1 - histIdx];
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (histIdx > 0) {
          histIdx--;
          input.value = history[history.length - 1 - histIdx];
        } else {
          histIdx = -1;
          input.value = '';
        }
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        const parts = input.value.split(/\s+/);
        const last = parts[parts.length - 1] || '';
        const dirPart = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : '';
        const basePart = last.includes('/') ? last.slice(last.lastIndexOf('/') + 1) : last;
        const targetDir = vfs.normalizePath(dirPart || '.', cwd);
        const entries = vfs.readdir(targetDir) || [];
        const match = entries.find((en) => en.name.startsWith(basePart));
        if (match) {
          parts[parts.length - 1] = dirPart + match.name + (match.type === 'dir' ? '/' : '');
          input.value = parts.join(' ');
        }
        return;
      }

      if (e.key === 'Enter') {
        const cmdLine = input.value.trim();
        row.remove();
        const userLabel = isRootShell ? 'root@linux-pc' : 'ubuntu@linux-pc';
        const promptChar = isRootShell ? '#' : '$';
        printLine(`${userLabel}:${formatPromptCwd(cwd)}${promptChar} ${cmdLine}`);
        if (cmdLine) {
          history.push(cmdLine);
          histIdx = -1;
          executeCommand(cmdLine);
        } else {
          renderPrompt();
        }
      }
    });
  };

  term.addEventListener('click', () => {
    const inp = term.querySelector('.term-input');
    if (inp) inp.focus();
  });

  const tokenize = (str) => {
    const tokens = [];
    let cur = '';
    let quote = null;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (quote) {
        if (ch === quote) quote = null;
        else cur += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (cur) {
          tokens.push(cur);
          cur = '';
        }
      } else {
        cur += ch;
      }
    }
    if (cur) tokens.push(cur);
    return tokens;
  };

  const askPassword = (onSuccess) => {
    let attempts = 0;
    const promptPw = () => {
      const row = document.createElement('div');
      row.className = 'term-input-row';
      row.innerHTML = `<span class="term-prompt">[sudo] password for ubuntu: </span><input type="password" class="term-input" autocomplete="off" />`;
      term.appendChild(row);
      const inp = row.querySelector('input');
      inp.focus();
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const val = inp.value;
          row.remove();
          printLine('[sudo] password for ubuntu: ');
          if (val === 'ubuntu') {
            sudoAuthUntil = Date.now() + 5 * 60 * 1000;
            achiveEngine.emitEvent('sudo_auth');
            onSuccess();
          } else {
            attempts++;
            if (attempts >= 3) {
              printLine('sudo: 3 incorrect password attempts', 'err');
              renderPrompt();
            } else {
              printLine('Sorry, try again.', 'warn');
              promptPw();
            }
          }
        }
      });
    };
    promptPw();
  };

  const executeCommand = (raw) => {
    achiveEngine.emitEvent('terminal_command', { raw });

    // General output redirection (> or >>) for any command
    let redirOp = null;
    let redirFile = null;
    let cmdPart = raw;
    const redirIdx = raw.search(/\s+(>>?)\s+\S+$/);
    if (redirIdx !== -1) {
      const m = raw.slice(redirIdx).match(/^\s+(>>?)\s+(\S+)$/);
      if (m) {
        redirOp = m[1];
        redirFile = m[2];
        cmdPart = raw.slice(0, redirIdx).trim();
      }
    }

    const args = tokenize(cmdPart);
    if (args.length === 0) {
      renderPrompt();
      return;
    }

    let isSudo = isRootShell;
    if (args[0] === 'sudo') {
      args.shift();
      if (args[0] === '-k') {
        sudoAuthUntil = 0;
        renderPrompt();
        return;
      }
      if (args[0] === '-i') {
        const enterRoot = () => {
          isRootShell = true;
          cwd = '/root';
          if (!vfs.exists('/root')) vfs.mkdir('/root', true);
          renderPrompt();
        };
        if (isRootShell || Date.now() < sudoAuthUntil) enterRoot();
        else askPassword(enterRoot);
        return;
      }
      if (args.length === 0) {
        renderPrompt();
        return;
      }
      if (!isRootShell && Date.now() >= sudoAuthUntil) {
        askPassword(() => runParsedCommand(args, true, redirOp, redirFile));
        return;
      }
      isSudo = true;
    }

    runParsedCommand(args, isSudo, redirOp, redirFile);
  };

  const runParsedCommand = (args, isSudo, redirOp = null, redirFile = null) => {
    const cmd = args[0];
    const rest = args.slice(1);
    const origPrint = printLine;
    const captured = [];
    const activePrint = redirOp
      ? (text) => captured.push(text)
      : origPrint;

    switch (cmd) {
      case 'clear':
        term.innerHTML = '';
        break;
      case 'pwd':
        printLine(cwd);
        break;
      case 'whoami':
        printLine(isSudo ? 'root' : 'ubuntu');
        break;
      case 'uname':
        printLine('Linux linux-pc 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux');
        break;
      case 'lsb_release':
        printLine('Description:\tUbuntu 24.04.1 LTS');
        break;
      case 'free':
        printLine('               total        used        free      shared  buff/cache   available\nMem:           7.7Gi       1.4Gi       4.8Gi        42Mi       1.5Gi       6.0Gi\nSwap:          2.0Gi          0B       2.0Gi');
        break;
      case 'df': {
        printLine('Filesystem      Size  Used Avail Use% Mounted on');
        for (const d of diskManager.disks) {
          for (const p of d.partitions) {
            if (p.mounted && p.mount !== '[SWAP]') {
              const avail = (p.sizeGB - p.usedGB).toFixed(1);
              const pct = Math.round((p.usedGB / p.sizeGB) * 100);
              printLine(`${p.name.padEnd(15)} ${String(p.sizeGB + 'G').padEnd(5)} ${String(p.usedGB + 'G').padEnd(5)} ${String(avail + 'G').padEnd(5)} ${String(pct + '%').padEnd(4)} ${p.mount}`);
            }
          }
        }
        break;
      }
      case 'lsblk': {
        printLine('NAME        MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS');
        for (const d of diskManager.disks) {
          const shortD = d.device.replace('/dev/', '');
          printLine(`${shortD.padEnd(11)} 259:0    0  ${String(d.sizeGB + 'G').padEnd(5)} 0 disk`);
          for (const p of d.partitions) {
            const shortP = p.name.replace('/dev/', '');
            printLine(`└─${shortP.padEnd(9)} 259:1    0  ${String(p.sizeGB + 'G').padEnd(5)} 0 part ${p.mounted ? p.mount : ''}`);
          }
        }
        break;
      }
      case 'fdisk': {
        for (const d of diskManager.disks) {
          printLine(`Disk ${d.device}: ${d.sizeGB} GiB, ${d.model}`);
          for (const p of d.partitions) {
            printLine(`  ${p.name.padEnd(16)} ${String(p.sizeGB + 'G').padEnd(8)} ${p.fs}`);
          }
        }
        break;
      }
      case 'chmod': {
        if (rest.length >= 2) {
          vfs.chmod(vfs.normalizePath(rest[1], cwd), rest[0]);
          achiveEngine.emitEvent('chmod', { mode: rest[0] });
        }
        break;
      }
      case 'chown': {
        if (rest.length >= 2) {
          const st = vfs.stat(vfs.normalizePath(rest[1], cwd));
          if (st) {
            const [u, g] = rest[0].split(':');
            st.owner = u || st.owner;
            st.group = g || st.group;
            vfs.notify();
          }
        }
        break;
      }
      case 'fuser': {
        if (rest[0] === '-k' && rest[1]) {
          const port = parseInt(rest[1], 10);
          const proc = networkStack.nodeProcesses.find((p) => p.status === 'online' && p.port === port);
          if (proc) {
            networkStack.stopNodeProcess(proc.pid);
            printLine(`${port}/tcp: ${proc.pid}`);
            achiveEngine.emitEvent('port_inspect');
          }
        }
        break;
      }
      case 'exit': {
        if (isRootShell) {
          isRootShell = false;
          cwd = '/home/ubuntu';
          printLine('logout');
        } else if (sshHost) {
          printLine(`Connection to ${sshHost} closed.`);
          sshHost = null;
          cwd = '/home/ubuntu';
        }
        break;
      }
      case 'ssh': {
        const target = rest.find((a) => a.includes('@'));
        if (!target) {
          printLine('usage: ssh [-i identity_file] user@hostname', 'err');
          break;
        }
        sshHost = 'ip-172-31-12-44';
        achiveEngine.emitEvent('ssh_connect');
        printLine(`Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-1018-aws x86_64)\nConnected to ${target}`, 'ok');
        break;
      }
      case 'aws': {
        if (rest[0] === 'ec2' && rest[1] === 'describe-instances') {
          printLine(JSON.stringify(cloudState.awsInstances, null, 2));
        } else if (rest[0] === 's3' && rest[1] === 'ls') {
          achiveEngine.emitEvent('s3_visit');
          printLine('2026-12-14 23:00:00 my-static-bucket');
        } else {
          printLine('aws: command executed');
        }
        break;
      }
      case 'poweroff':
      case 'shutdown': {
        if (!isSudo) {
          printLine('Must be root (try sudo poweroff)', 'err');
        } else {
          powerManager.powerOff();
        }
        break;
      }
      case 'reboot': {
        if (!isSudo) {
          printLine('Must be root (try sudo reboot)', 'err');
        } else {
          powerManager.reboot();
        }
        break;
      }
      case 'certbot': {
        const dIdx = rest.indexOf('-d');
        const dom = dIdx !== -1 ? rest[dIdx + 1] : 'example.com';
        achiveEngine.emitEvent('certbot_ssl');
        printLine(`Successfully received certificate for ${dom}.\nDeploying certificate to Nginx... Done!`, 'ok');
        break;
      }
      case 'grep': {
        const pat = rest[0];
        const file = rest[1];
        if (pat && file) {
          const txt = vfs.readFile(vfs.normalizePath(file, cwd));
          if (txt !== null) {
            const lines = txt.split('\n').filter((l) => l.includes(pat));
            if (lines.length) printLine(lines.join('\n'));
          } else {
            printLine(`grep: ${file}: No such file or directory`, 'err');
          }
        }
        break;
      }
      case 'which': {
        const target = rest[0];
        if (!target) break;
        if (target === 'code' && !networkStack.vscodeInstalled) break;
        if (target === 'nginx' && !networkStack.nginxInstalled) break;
        printLine(`/usr/bin/${target}`);
        break;
      }
      case 'history': {
        history.forEach((h, i) => printLine(`  ${String(i + 1).padStart(4)}  ${h}`));
        break;
      }
      case 'env': {
        printLine(`USER=${isRootShell ? 'root' : 'ubuntu'}\nHOME=${isRootShell ? '/root' : '/home/ubuntu'}\nPWD=${cwd}\nSHELL=/bin/bash\nPATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`);
        break;
      }
      case 'man': {
        const topic = rest[0];
        if (!topic) {
          printLine('What manual page do you want?\nFor example, try \'man ls\'.');
        } else {
          printLine(`NAME\n       ${topic} - Linux command\n\nSYNOPSIS\n       ${topic} [OPTION]... [FILE]...`);
        }
        break;
      }
      case 'head':
      case 'tail': {
        const nIdx = rest.indexOf('-n');
        const count = nIdx !== -1 ? parseInt(rest[nIdx + 1], 10) || 10 : 10;
        const file = rest.find((a) => !a.startsWith('-') && a !== String(count));
        if (file) {
          const txt = vfs.readFile(vfs.normalizePath(file, cwd));
          if (txt !== null) {
            const lines = txt.split('\n');
            const slice = cmd === 'head' ? lines.slice(0, count) : lines.slice(-count);
            printLine(slice.join('\n'));
          } else {
            printLine(`${cmd}: cannot open '${file}' for reading: No such file or directory`, 'err');
          }
        }
        break;
      }
      case 'wc': {
        const file = rest.find((a) => !a.startsWith('-'));
        if (file) {
          const txt = vfs.readFile(vfs.normalizePath(file, cwd));
          if (txt !== null) printLine(`${txt.split('\n').length} ${file}`);
        }
        break;
      }
      case 'ls': {
        const showAll = rest.some((a) => a.includes('a'));
        const longFmt = rest.some((a) => a.includes('l'));
        const targetArg = rest.find((a) => !a.startsWith('-')) || '.';
        const target = vfs.normalizePath(targetArg, cwd);
        if (target === '/root' && !isSudo) {
          printLine(`ls: cannot open directory '/root': Permission denied`, 'err');
          break;
        }
        const entries = vfs.readdir(target);
        if (!entries) {
          printLine(`ls: cannot access '${targetArg}': No such file or directory`, 'err');
          break;
        }
        if (longFmt) {
          if (showAll) {
            printLine('drwxr-xr-x ubuntu ubuntu .');
            printLine('drwxr-xr-x ubuntu ubuntu ..');
          }
          for (const e of entries) {
            const extra = e.type === 'symlink' ? ` -> ${e.target}` : '';
            printLine(`${e.mode} ${e.owner} ${e.group} ${e.name}${extra}`);
          }
        } else {
          printLine(entries.map((e) => (e.type === 'dir' ? e.name + '/' : e.name)).join('  '));
        }
        break;
      }
      case 'cd': {
        const dest = vfs.normalizePath(rest[0] || '~', cwd);
        const st = vfs.stat(dest);
        if (!st || st.type !== 'dir') {
          printLine(`bash: cd: ${rest[0]}: No such file or directory`, 'err');
        } else {
          cwd = dest;
        }
        break;
      }
      case 'mkdir': {
        const recursive = rest.includes('-p');
        const dirs = rest.filter((a) => a !== '-p');
        for (const d of dirs) {
          const ok = vfs.mkdir(vfs.normalizePath(d, cwd), recursive);
          if (!ok) printLine(`mkdir: cannot create directory '${d}': No such file or directory`, 'err');
        }
        break;
      }
      case 'touch':
        for (const f of rest) {
          const p = vfs.normalizePath(f, cwd);
          if (!vfs.exists(p)) vfs.writeFile(p, '');
        }
        break;
      case 'cat': {
        for (const f of rest) {
          const p = vfs.normalizePath(f, cwd);
          if ((p === '/etc/shadow' || p === '/etc/sudoers') && !isSudo) {
            printLine(`cat: ${f}: Permission denied`, 'err');
            continue;
          }
          const content = vfs.readFile(p);
          if (content === null) printLine(`cat: ${f}: No such file or directory`, 'err');
          else printLine(content.replace(/\n$/, ''));
        }
        break;
      }
      case 'rm': {
        const recursive = rest.some((a) => a.includes('r') || a.includes('R'));
        const targets = rest.filter((a) => !a.startsWith('-'));
        for (const t of targets) {
          if (!vfs.rm(vfs.normalizePath(t, cwd), recursive)) {
            printLine(`rm: cannot remove '${t}': No such file or directory (or is a directory)`, 'err');
          }
        }
        break;
      }
      case 'cp':
        if (rest.length >= 2) {
          if (!vfs.cp(vfs.normalizePath(rest[0], cwd), vfs.normalizePath(rest[1], cwd))) {
            printLine(`cp: cannot stat '${rest[0]}': No such file or directory`, 'err');
          }
        }
        break;
      case 'mv':
        if (rest.length >= 2) {
          if (!vfs.mv(vfs.normalizePath(rest[0], cwd), vfs.normalizePath(rest[1], cwd))) {
            printLine(`mv: cannot stat '${rest[0]}': No such file or directory`, 'err');
          }
        }
        break;
      case 'ln': {
        if (rest[0] === '-s' && rest.length >= 3) {
          const src = vfs.normalizePath(rest[1], cwd);
          const dest = vfs.normalizePath(rest[2], cwd);
          if (!vfs.symlink(src, dest)) {
            printLine(`ln: failed to create symbolic link '${rest[2]}'`, 'err');
          }
        }
        break;
      }
      case 'code': {
        if (!networkStack.vscodeInstalled) {
          printLine("Command 'code' not found, but can be installed with:", 'warn');
          printLine('  sudo snap install code --classic');
          break;
        }
        const target = vfs.normalizePath(rest[0] || '.', cwd);
        if (openCode) openCode(target);
        break;
      }
      case 'snap':
      case 'apt': {
        if (rest[0] === 'update') {
          if (!networkStack.ethConnected) {
            printLine('Err:1 http://archive.ubuntu.com/ubuntu noble InRelease\n  Temporary failure resolving \'archive.ubuntu.com\'', 'err');
            break;
          }
          printLine('Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease');
          printLine('Reading package lists... Done', 'ok');
          break;
        }
        if (rest.includes('install') && rest.includes('code')) {
          if (!networkStack.ethConnected) {
            printLine('E: Failed to fetch packages: Network is unreachable', 'err');
            break;
          }
          networkStack.vscodeInstalled = true;
          networkStack.notify();
          printLine('code (1.95.0) installed successfully.', 'ok');
        } else if (rest.includes('install') && rest.includes('nginx')) {
          if (!networkStack.ethConnected) {
            printLine('E: Failed to fetch packages: Network is unreachable', 'err');
            break;
          }
          vfs.mkdir('/etc/nginx/sites-available', true);
          vfs.mkdir('/etc/nginx/sites-enabled', true);
          vfs.mkdir('/var/log/nginx', true);
          vfs.writeFile('/etc/nginx/nginx.conf', 'user www-data;\nworker_processes auto;\nhttp {\n  include /etc/nginx/sites-enabled/*;\n}\n');
          vfs.writeFile('/var/log/nginx/access.log', '');
          vfs.writeFile('/var/log/nginx/error.log', '');
          networkStack.nginxInstalled = true;
          networkStack.notify();
          printLine('Reading package lists... Done\nUnpacking nginx (1.24.0-2ubuntu7)...\nSetting up nginx (1.24.0-2ubuntu7)...', 'ok');
        } else if (rest.includes('install')) {
          const pkg = rest.find((a) => a !== 'install' && !a.startsWith('-')) || 'package';
          const installed = packageManager.install(pkg);
          if (installed) {
            printLine(`Reading package lists... Done\nUnpacking ${installed.join(', ')}...\nSetting up ${installed.join(', ')}...`, 'ok');
          } else {
            printLine(`Reading package lists... Done\nUnpacking ${pkg}...\nSetting up ${pkg}...`, 'ok');
          }
        } else {
          printLine(`${cmd}: ${rest.join(' ')} completed.`);
        }
        break;
      }
      case 'ip':
      case 'ifconfig':
        printLine(
          `1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <${networkStack.ethConnected ? 'BROADCAST,MULTICAST,UP,LOWER_UP' : 'NO-CARRIER,BROADCAST,MULTICAST,UP'}> mtu 1500\n    link/ether ${networkStack.macAddress.toLowerCase()}\n    ${networkStack.ethConnected ? `inet ${networkStack.lanIp}/24 brd 192.168.1.255 scope global eth0` : '(no carrier)'}`
        );
        break;
      case 'hostname':
        printLine(networkStack.ethConnected ? networkStack.lanIp : '');
        break;
      case 'ping': {
        const host = rest[0];
        if (!host) {
          printLine('ping: usage error: Destination address required', 'err');
          break;
        }
        if (!networkStack.ethConnected && host !== '127.0.0.1' && host !== 'localhost') {
          printLine(`ping: connect: Network is unreachable`, 'err');
          break;
        }
        printLine(`PING ${host} (${host}) 56(84) bytes of data.`);
        printLine(`64 bytes from ${host}: icmp_seq=1 ttl=64 time=0.42 ms`);
        printLine(`64 bytes from ${host}: icmp_seq=2 ttl=64 time=0.39 ms`);
        printLine(`--- ${host} ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss`);
        break;
      }
      case 'ss': {
        achiveEngine.emitEvent('port_inspect');
        printLine('Netid  State   Local Address:Port   Peer Address:Port   Process');
        if (networkStack.nginx.running) {
          printLine(`tcp    LISTEN  0.0.0.0:80           0.0.0.0:*           users:(("nginx",pid=${networkStack.nginx.pid}))`);
        }
        for (const p of networkStack.nodeProcesses.filter((x) => x.status === 'online')) {
          printLine(`tcp    LISTEN  ${p.host}:${p.port}      0.0.0.0:*           users:(("node",pid=${p.pid}))`);
        }
        break;
      }
      case 'curl': {
        const url = rest.find((a) => !a.startsWith('-'));
        if (!url) {
          printLine('curl: try \'curl --help\' for more information', 'err');
          break;
        }
        const res = networkStack.resolveUrl(url);
        if (!res.ok) {
          printLine(`curl: (7) Failed to connect: ${res.code} - ${res.message}`, 'err');
        } else if (res.portal) {
          printLine(`[HTTP 200 OK] (${res.portal} portal HTML)`);
        } else {
          printLine(res.body);
        }
        break;
      }
      case 'dig':
      case 'nslookup': {
        const domain = rest[0];
        if (!domain) break;
        const ip = networkStack.ddnsRecords[domain.toLowerCase()];
        if (ip) {
          achiveEngine.emitEvent('dns_verify');
          printLine(`${domain}.\t\t60\tIN\tA\t${ip}`, 'ok');
        } else printLine(`;; Got answer:\n;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN`, 'warn');
        break;
      }
      case 'node': {
        if (rest[0] === '-v' || rest[0] === '--version') {
          printLine(`v${nvmManager.active}`);
          break;
        }
        const file = rest[0];
        if (!file) break;
        const entry = vfs.normalizePath(file, cwd);
        const rawCode = vfs.readFile(entry) || '';
        if (!/\.listen\s*\(|http\.createServer/.test(rawCode)) {
          const res = runJsScript(rawCode);
          achiveEngine.emitEvent('node_run');
          if (res.ok && res.output) printLine(res.output);
          else if (!res.ok) printLine(res.error, 'err');
          break;
        }
        const res = networkStack.startNodeProcess(entry, { mode: 'fg' });
        if (!res.ok) {
          printLine(res.error, 'err');
        } else {
          fgPid = res.proc.pid;
          printLine(`Server running on http://${res.proc.host}:${res.proc.port} (Press Ctrl+C to stop)`, 'ok');
          // Keep prompt hidden until Ctrl+C
        }
        break;
      }
      case 'npm': {
        if (rest[0] === '-v' || rest[0] === '--version') {
          printLine('10.8.2');
        } else if (rest[0] === 'init') {
          const pkgPath = `${cwd}/package.json`;
          const name = cwd.split('/').pop() || 'app';
          vfs.writeFile(
            pkgPath,
            JSON.stringify({ name, version: '1.0.0', main: 'server.js', type: 'commonjs', dependencies: {} }, null, 2) + '\n'
          );
          printLine(`Wrote to ${pkgPath}`, 'ok');
        } else if (rest[0] === 'install' || rest[0] === 'i') {
          const pkgs = rest.slice(1).filter((a) => !a.startsWith('-'));
          if (pkgs.length === 0) {
            printLine('up to date, audited 1 package in 0.4s');
            break;
          }
          if (!networkStack.ethConnected) {
            printLine('npm ERR! code ENOTFOUND\nnpm ERR! network request failed', 'err');
            break;
          }
          isBusy = true;
          const targetPkg = pkgs[0];
          printLine(`idealTree:${cwd.split('/').pop()}: sill idealTree buildDeps`, 'info');
          setTimeout(() => {
            printLine(`reify:${targetPkg}: timing reifyNode:node_modules/${targetPkg} Completed in 642ms`, 'info');
          }, 800);
          setTimeout(() => {
            const pkgPath = `${cwd}/package.json`;
            let pkgJson = { name: 'app', version: '1.0.0', dependencies: {} };
            const existing = vfs.readFile(pkgPath);
            if (existing) {
              try {
                pkgJson = JSON.parse(existing);
              } catch (_) {}
            }
            pkgJson.dependencies = pkgJson.dependencies || {};
            for (const p of pkgs) {
              pkgJson.dependencies[p] = '^4.21.0';
              vfs.mkdir(`${cwd}/node_modules/${p}`, true);
              vfs.writeFile(`${cwd}/node_modules/${p}/package.json`, JSON.stringify({ name: p, version: '4.21.0' }));
            }
            vfs.writeFile(pkgPath, JSON.stringify(pkgJson, null, 2) + '\n');
            printLine(`added ${pkgs.length} package(s), and audited ${pkgs.length + 12} packages in 2.1s\n\nfound 0 vulnerabilities`, 'ok');
            achiveEngine.emitEvent('npm_install');
            isBusy = false;
            renderPrompt();
          }, 2000);
          return;
        }
        break;
      }
      case 'pm2': {
        const sub = rest[0];
        if (sub === 'start') {
          const file = rest[1];
          const nameIdx = rest.indexOf('--name');
          const name = nameIdx !== -1 ? rest[nameIdx + 1] : undefined;
          const entry = vfs.normalizePath(file, cwd);
          const res = networkStack.startNodeProcess(entry, { mode: 'pm2', name });
          if (!res.ok) printLine(res.error, 'err');
          else printLine(`[PM2] App [${res.proc.name}] launched (pid ${res.proc.pid})`, 'ok');
        } else if (sub === 'list' || sub === 'ls') {
          printLine('┌────┬──────────────┬─────────┬──────┬────────┐\n│ id │ name         │ status  │ pid  │ port   │\n├────┼──────────────┼─────────┼──────┼────────┤');
          networkStack.nodeProcesses.forEach((p, idx) => {
            printLine(`│ ${String(idx).padEnd(2)} │ ${p.name.padEnd(12)} │ ${p.status.padEnd(7)} │ ${String(p.pid).padEnd(4)} │ ${String(p.port).padEnd(6)} │`);
          });
          printLine('└────┴──────────────┴─────────┴──────┴────────┘');
        } else if (sub === 'stop') {
          networkStack.stopNodeProcess(rest[1]);
          printLine(`[PM2] Stopped ${rest[1]}`, 'warn');
        } else if (sub === 'delete') {
          networkStack.deleteNodeProcess(rest[1]);
          printLine(`[PM2] Deleted ${rest[1]}`, 'warn');
        } else if (sub === 'restart') {
          const p = networkStack.nodeProcesses.find((x) => x.name === rest[1]);
          if (p) {
            networkStack.deleteNodeProcess(p.name);
            const r = networkStack.startNodeProcess(p.entryPath, { mode: 'pm2', name: p.name });
            if (r.ok) printLine(`[PM2] Restarted ${p.name}`, 'ok');
            else printLine(r.error, 'err');
          }
        } else if (sub === 'logs') {
          for (const p of networkStack.nodeProcesses) {
            printLine(`[${p.name}] ${p.logs.join('\n')}`);
          }
        }
        break;
      }
      case 'nginx': {
        if (!networkStack.nginxInstalled) {
          printLine("Command 'nginx' not found, but can be installed with:\n  sudo apt install nginx", 'warn');
          break;
        }
        if (rest.includes('-t')) {
          const v = networkStack.validateNginx();
          if (v.ok) {
            printLine('nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful', 'ok');
          } else {
            printLine(v.error, 'err');
          }
        }
        break;
      }
      case 'systemctl': {
        const action = rest[0];
        const service = rest[1];
        if (service === 'nginx') {
          if (!networkStack.nginxInstalled) {
            printLine('Unit nginx.service could not be found.', 'err');
            break;
          }
          if (action === 'start' || action === 'restart' || action === 'reload') {
            const v = networkStack.validateNginx();
            if (!v.ok) {
              printLine(v.error, 'err');
            } else {
              networkStack.nginx.running = true;
              networkStack.notify();
              achiveEngine.emitEvent('nginx_live');
              printLine(`nginx.service ${action}ed.`, 'ok');
            }
          } else if (action === 'stop') {
            networkStack.nginx.running = false;
            networkStack.notify();
            printLine('nginx.service stopped.', 'warn');
          } else if (action === 'status') {
            printLine(`● nginx.service - A high performance web server\n   Active: ${networkStack.nginx.running ? 'active (running)' : 'inactive (dead)'}`);
          }
        }
        break;
      }
      case 'ufw': {
        const sub = rest[0];
        if (sub === 'status') {
          printLine(`Status: ${networkStack.ufw.active ? 'active' : 'inactive'}`);
          if (networkStack.ufw.active) {
            for (const [port, act] of Object.entries(networkStack.ufw.rules)) {
              printLine(`${port}/tcp\t\t${act}\t\tAnywhere`);
            }
          }
        } else if (sub === 'enable') {
          networkStack.ufw.active = true;
          networkStack.notify();
          printLine('Firewall is active and enabled on system startup', 'ok');
        } else if (sub === 'disable') {
          networkStack.ufw.active = false;
          networkStack.notify();
          printLine('Firewall stopped and disabled on system startup', 'warn');
        } else if (sub === 'allow' || sub === 'deny') {
          const port = parseInt(rest[1], 10);
          if (!isNaN(port)) {
            networkStack.ufw.rules[port] = sub.toUpperCase();
            networkStack.notify();
            printLine(`Rule updated: ${sub.toUpperCase()} ${port}/tcp`, 'ok');
          }
        }
        break;
      }
      case 'ps':
        printLine('USER       PID %CPU %MEM COMMAND');
        if (networkStack.nginx.running) printLine(`www-data  ${networkStack.nginx.pid}  0.0  0.2 nginx: worker process`);
        for (const p of networkStack.nodeProcesses.filter((x) => x.status === 'online')) {
          printLine(`ubuntu    ${p.pid}  0.1  0.6 node ${p.entryPath}`);
        }
        break;
      case 'kill':
        if (rest[0]) {
          const ok = networkStack.stopNodeProcess(rest[0]);
          if (!ok) printLine(`bash: kill: (${rest[0]}) - No such process`, 'err');
        }
        break;
      case 'git': {
        const sub = rest[0];
        if (sub === 'init') {
          achiveEngine.emitEvent('git_init');
          printLine(gitEngine.init(cwd), 'ok');
        } else if (sub === 'status') {
          const r = gitEngine.status(cwd);
          printLine(r.text, r.ok ? '' : 'err');
        } else if (sub === 'add') {
          const r = gitEngine.add(cwd, rest[1] || '.');
          if (r.text) printLine(r.text, r.ok ? '' : 'err');
        } else if (sub === 'commit') {
          const mIdx = rest.indexOf('-m');
          const msg = mIdx !== -1 ? rest[mIdx + 1] : 'commit';
          const r = gitEngine.commit(cwd, msg);
          if (r.ok) achiveEngine.emitEvent('git_commit');
          printLine(r.text, r.ok ? 'ok' : 'err');
        } else if (sub === 'log') {
          const r = gitEngine.log(cwd);
          printLine(r.text, r.ok ? '' : 'err');
        } else if (sub === 'branch') {
          const r = gitEngine.branch(cwd);
          printLine(r.text, r.ok ? '' : 'err');
        } else if (sub === 'checkout') {
          const create = rest[1] === '-b';
          const bName = create ? rest[2] : rest[1];
          const r = gitEngine.checkout(cwd, bName, create);
          if (r.ok && create) achiveEngine.emitEvent('git_branch');
          printLine(r.text, r.ok ? 'ok' : 'err');
        } else if (sub === 'remote') {
          if (rest[1] === 'add') {
            const r = gitEngine.remoteAdd(cwd, rest[2], rest[3]);
            if (r.text) printLine(r.text, r.ok ? '' : 'err');
          } else {
            const r = gitEngine.remoteV(cwd);
            printLine(r.text, r.ok ? '' : 'err');
          }
        } else if (sub === 'push') {
          const r = gitEngine.push(cwd, rest[rest.length - 1] !== 'origin' && !rest[rest.length - 1]?.startsWith('-') ? rest[rest.length - 1] : null);
          if (r.ok) achiveEngine.emitEvent('git_push');
          printLine(r.text, r.ok ? 'ok' : 'err');
        } else if (sub === 'pull') {
          const r = gitEngine.pull(cwd);
          printLine(r.text, r.ok ? 'ok' : 'err');
        } else if (sub === 'clone' && rest[1]) {
          const r = gitEngine.clone(rest[1], cwd);
          printLine(r.text, r.ok ? 'ok' : 'err');
        }
        break;
      }
      case 'gh': {
        const sub = rest[0];
        if (sub === 'auth' && rest[1] === 'login') {
          gitEngine.ghAuth.loggedIn = true;
          gitEngine.notify();
          achiveEngine.emitEvent('gh_auth');
          printLine('✓ Logged in to github.com as ubuntu-dev', 'ok');
        } else if (sub === 'auth' && rest[1] === 'status') {
          printLine(gitEngine.ghAuth.loggedIn ? 'github.com\n  ✓ Logged in to github.com as ubuntu-dev' : 'You are not logged into any GitHub hosts.', gitEngine.ghAuth.loggedIn ? 'ok' : 'warn');
        } else if (sub === 'repo' && rest[1] === 'create') {
          const name = rest[2];
          const vis = rest.includes('--private') ? 'private' : 'public';
          const r = gitEngine.createGithubRepo(name, vis);
          printLine(r.text, r.ok ? 'ok' : 'err');
        } else if (sub === 'repo' && rest[1] === 'list') {
          const repos = [...gitEngine.githubRepos.values()];
          printLine(repos.length ? repos.map((r) => `${r.owner}/${r.name}\t${r.visibility}`).join('\n') : 'No repositories found.');
        } else if (sub === 'repo' && rest[1] === 'clone' && rest[2]) {
          const r = gitEngine.clone(rest[2], cwd);
          printLine(r.text, r.ok ? 'ok' : 'err');
        } else if (sub === 'issue') {
          const repoName = cwd.split('/').pop();
          const repo = gitEngine.githubRepos.get(repoName);
          if (!repo) {
            printLine('Could not resolve repository.', 'err');
            break;
          }
          if (rest[1] === 'create') {
            const tIdx = rest.indexOf('--title');
            const title = tIdx !== -1 ? rest[tIdx + 1] : 'New Issue';
            repo.issues.push({ id: repo.issues.length + 1, title, state: 'open' });
            gitEngine.notify();
            printLine(`Created issue #${repo.issues.length}: ${title}`, 'ok');
          } else {
            printLine(repo.issues.map((i) => `#${i.id}\t${i.title}\t(${i.state})`).join('\n') || 'No open issues');
          }
        } else if (sub === 'pr') {
          const repoName = cwd.split('/').pop();
          const repo = gitEngine.githubRepos.get(repoName);
          if (!repo) {
            printLine('Could not resolve repository.', 'err');
            break;
          }
          if (rest[1] === 'create') {
            const tIdx = rest.indexOf('--title');
            const title = tIdx !== -1 ? rest[tIdx + 1] : 'New Pull Request';
            repo.prs.push({ id: repo.prs.length + 1, title, state: 'open' });
            gitEngine.notify();
            achiveEngine.emitEvent('gh_pr_create');
            printLine(`Created pull request #${repo.prs.length}: ${title}`, 'ok');
          } else {
            printLine(repo.prs.map((p) => `#${p.id}\t${p.title}\t(${p.state})`).join('\n') || 'No open pull requests');
          }
        }
        break;
      }
      case 'gcc':
      case 'g++': {
        if (!packageManager.has('gcc')) {
          printLine(`Command '${cmd}' not found, but can be installed with:\n  sudo apt install gcc`, 'warn');
          break;
        }
        if (rest.includes('--version')) {
          printLine(`${cmd} (Ubuntu 13.2.0-17ubuntu2) 13.2.0`);
          break;
        }
        const src = rest.find((a) => a.endsWith('.c') || a.endsWith('.cpp'));
        if (!src) { printLine(`${cmd}: fatal error: no input files`, 'err'); break; }
        const oIdx = rest.indexOf('-o');
        const outName = oIdx !== -1 && rest[oIdx + 1] ? rest[oIdx + 1] : 'a.out';
        const r = compileC(vfs.normalizePath(src, cwd), vfs.normalizePath(outName, cwd));
        if (!r.ok) printLine(r.error, 'err');
        break;
      }
      case 'javac': {
        if (!packageManager.has('java')) {
          printLine("Command 'javac' not found, but can be installed with:\n  sudo apt install default-jdk", 'warn');
          break;
        }
        if (rest.includes('-version')) { printLine(`javac ${packageManager.activeJdk}.0.5`); break; }
        const src = rest.find((a) => a.endsWith('.java'));
        if (src) {
          const r = compileJava(vfs.normalizePath(src, cwd));
          if (!r.ok) printLine(r.error, 'err');
        }
        break;
      }
      case 'java': {
        if (!packageManager.has('java')) {
          printLine("Command 'java' not found, but can be installed with:\n  sudo apt install default-jdk", 'warn');
          break;
        }
        if (rest.includes('-version')) { printLine(`openjdk version "${packageManager.activeJdk}.0.5"`); break; }
        const cls = rest.find((a) => !a.startsWith('-'));
        if (cls) {
          const r = runJavaClass(vfs.normalizePath(`${cls}.class`, cwd));
          if (r.ok) {
            achiveEngine.emitEvent('jvm_run');
            if (r.output) printLine(r.output.replace(/\n$/, ''));
          } else printLine(r.error, 'err');
        }
        break;
      }
      case 'nvm': {
        const sub = rest[0];
        if (sub === '--version') printLine('0.40.1');
        else if (sub === 'ls') printLine([...nvmManager.versions].map((v) => (v === nvmManager.active ? `-> v${v}` : `   v${v}`)).join('\n'));
        else if (sub === 'install' && rest[1]) {
          const v = nvmManager.install(rest[1]);
          printLine(`Downloading and installing node v${v}...\nNow using node v${v}`, 'ok');
        } else if (sub === 'use' && rest[1]) {
          const v = nvmManager.use(rest[1]);
          if (v) {
            achiveEngine.emitEvent('version_switch');
            printLine(`Now using node v${v}`, 'ok');
          } else printLine(`N/A: version "${rest[1]}" is not yet installed.`, 'err');
        }
        break;
      }
      default: {
        if (cmd.startsWith('./')) {
          const r = runElfBinary(vfs.normalizePath(cmd, cwd));
          if (r.ok) {
            achiveEngine.emitEvent('gcc_run');
            if (r.output) printLine(r.output.replace(/\n$/, ''));
          } else printLine(r.error, 'err');
          break;
        }
        const ctx = { cwd, printLine: activePrint, isRootShell };
        const handled =
          handleFsCommand(cmd, rest, ctx) ||
          handleTextCommand(cmd, rest, ctx) ||
          handleSysCommand(cmd, rest, ctx) ||
          handleNetCommand(cmd, rest, ctx) ||
          handleArchiveCommand(cmd, rest, ctx);
        if (!handled) {
          origPrint(`${cmd}: command not found`, 'err');
        }
      }
    }
    if (redirOp && redirFile) {
      const dest = vfs.normalizePath(redirFile, cwd);
      const outText = captured.join('\n') + (captured.length ? '\n' : '');
      if (redirOp === '>>') vfs.appendFile(dest, outText);
      else vfs.writeFile(dest, outText);
    }
    if (fgPid === null && !isBusy) {
      renderPrompt();
    }
  };

  renderPrompt();
}
