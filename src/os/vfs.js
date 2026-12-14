import { achiveEngine } from './achiveEngine.js';

// In-memory Linux Virtual Filesystem

const VFS_STORAGE_KEY = 'ubuntu_sim_vfs_v1';

class VirtualFilesystem {
  constructor() {
    this.listeners = new Set();
    if (!this._load()) {
      this.reset();
    }
  }

  _load() {
    try {
      const raw = localStorage.getItem(VFS_STORAGE_KEY);
      if (!raw) return false;
      const entries = JSON.parse(raw);
      if (!Array.isArray(entries) || entries.length === 0) return false;
      this.nodes = new Map(entries);
      return true;
    } catch (_) {
      return false;
    }
  }

  _save() {
    try {
      localStorage.setItem(VFS_STORAGE_KEY, JSON.stringify([...this.nodes.entries()]));
    } catch (_) {}
  }

  reset() {
    const now = Date.now();
    this.nodes = new Map();

    const addDir = (path, mode = 'drwxr-xr-x') => {
      this.nodes.set(path, {
        type: 'dir',
        mode,
        owner: path.startsWith('/home/ubuntu') ? 'ubuntu' : 'root',
        group: path.startsWith('/home/ubuntu') ? 'ubuntu' : 'root',
        mtime: now,
        target: null,
        content: null,
      });
    };

    const addFile = (path, content = '', mode = '-rw-r--r--') => {
      this.nodes.set(path, {
        type: 'file',
        mode,
        owner: path.startsWith('/home/ubuntu') ? 'ubuntu' : 'root',
        group: path.startsWith('/home/ubuntu') ? 'ubuntu' : 'root',
        mtime: now,
        target: null,
        content,
      });
    };

    addDir('/');
    addDir('/bin');
    ['bash','cat','chmod','cp','curl','date','df','echo','grep','ls','mkdir','mv','ping','ps','pwd','rm','sh','ss','tar','touch'].forEach((b) => addFile(`/bin/${b}`, '', '-rwxr-xr-x'));
    addDir('/boot');
    addDir('/boot/grub');
    addDir('/boot/efi');
    addDir('/boot/efi/EFI');
    addDir('/boot/efi/EFI/ubuntu');
    addFile('/boot/vmlinuz-6.8.0-45-generic', '');
    addFile('/boot/initrd.img-6.8.0-45-generic', '');
    addFile('/boot/grub/grub.cfg', 'set default="0"\nset timeout=5\nmenuentry "Ubuntu" {\n  linux /boot/vmlinuz-6.8.0-45-generic root=/dev/nvme0n1p2 ro quiet splash\n}\n');
    addFile('/boot/efi/EFI/ubuntu/grubx64.efi', '');
    addDir('/dev');
    ['null','zero','random','urandom','tty','tty0','sda','sda1','nvme0n1','nvme0n1p1','nvme0n1p2','stdout','stderr','stdin'].forEach((d) => addFile(`/dev/${d}`, '', 'crw-rw-rw-'));
    addDir('/etc');
    addFile('/etc/hostname', 'linux-pc\n');
    addFile('/etc/hosts', '127.0.0.1\tlocalhost\n192.168.1.50\tlinux-pc\n');
    addFile('/etc/resolv.conf', 'nameserver 1.1.1.1\nnameserver 8.8.8.8\n');
    addFile('/etc/os-release', 'PRETTY_NAME="Ubuntu 24.04.2 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nVERSION="24.04.2 LTS (Noble Numbat)"\nID=ubuntu\nID_LIKE=debian\n');
    addFile('/etc/fstab', 'UUID=8f2a-11b0 / ext4 errors=remount-ro 0 1\nUUID=4C1E-9A22 /boot/efi vfat umask=0077 0 1\n/dev/nvme0n1p3 none swap sw 0 0\n');
    addFile('/etc/passwd', 'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nsshd:x:112:65534::/run/sshd:/usr/sbin/nologin\nubuntu:x:1000:1000:Ubuntu:/home/ubuntu:/bin/bash\n');
    addFile('/etc/shadow', 'root:*:19800:0:99999:7:::\nubuntu:$y$j9T$simulated_hash:19800:0:99999:7:::\n', '-rw-r-----');
    addFile('/etc/group', 'root:x:0:\nsudo:x:27:ubuntu\nwww-data:x:33:\nubuntu:x:1000:\ndocker:x:999:ubuntu\n');
    addFile('/etc/sudoers', 'root ALL=(ALL:ALL) ALL\n%sudo ALL=(ALL:ALL) ALL\n', '-r--r-----');
    addDir('/etc/apt');
    addDir('/etc/apt/sources.list.d');
    addFile('/etc/apt/sources.list.d/ubuntu.sources', 'Types: deb\nURIs: http://archive.ubuntu.com/ubuntu\nSuites: noble noble-updates noble-security\nComponents: main restricted universe multiverse\n');
    addDir('/etc/ssh');
    addFile('/etc/ssh/sshd_config', 'Port 22\nPermitRootLogin prohibit-password\nPasswordAuthentication yes\n');
    addDir('/etc/ufw');
    addFile('/etc/ufw/ufw.conf', 'ENABLED=no\nLOGLEVEL=low\n');
    addDir('/etc/systemd');
    addDir('/etc/systemd/system');
    addDir('/home');
    addDir('/home/ubuntu');
    addFile('/home/ubuntu/.bashrc', '# ~/.bashrc: executed by bash(1) for non-login shells.\nexport PS1="\\u@\\h:\\w\\$ "\n');
    addFile('/home/ubuntu/.profile', '# ~/.profile: executed by the command interpreter for login shells.\n');
    addDir('/home/ubuntu/Desktop');
    addDir('/home/ubuntu/Documents');
    addDir('/home/ubuntu/Downloads');
    addDir('/home/ubuntu/Music');
    addDir('/home/ubuntu/Pictures');
    addDir('/home/ubuntu/Public');
    addDir('/home/ubuntu/snap');
    addDir('/home/ubuntu/Templates');
    addDir('/home/ubuntu/Videos');
    addDir('/home/ubuntu/projects');
    addDir('/lib');
    addDir('/lib64');
    addDir('/media');
    addDir('/media/ubuntu');
    addDir('/mnt');
    addDir('/opt');
    addDir('/proc');
    addFile('/proc/cpuinfo', 'processor\t: 0\nmodel name\t: Intel(R) Core(TM) i7-12700H CPU @ 2.30GHz\ncpu cores\t: 8\n');
    addFile('/proc/meminfo', 'MemTotal:        8073216 kB\nMemFree:         4915200 kB\nMemAvailable:    6291456 kB\n');
    addFile('/proc/version', 'Linux version 6.8.0-45-generic (Ubuntu 24.04.2 LTS) #45-Ubuntu SMP\n');
    addFile('/proc/uptime', '6120.42 48120.11\n');
    addDir('/root', 'drwx------');
    addFile('/root/.bashrc', '# ~/.bashrc for root\n');
    addDir('/run');
    addDir('/run/systemd');
    addDir('/sbin');
    ['fdisk','ifconfig','ip','mount','poweroff','reboot','shutdown','ufw','useradd'].forEach((b) => addFile(`/sbin/${b}`, '', '-rwxr-xr-x'));
    addDir('/srv');
    addDir('/srv/www');
    addDir('/sys');
    addDir('/sys/class');
    addDir('/sys/class/net');
    addDir('/sys/class/net/eth0');
    addFile('/sys/class/net/eth0/operstate', 'up\n');
    addDir('/sys/class/power_supply');
    addDir('/sys/class/power_supply/BAT0');
    addFile('/sys/class/power_supply/BAT0/capacity', '100\n');
    addDir('/tmp', 'drwxrwxrwt');
    addDir('/usr');
    addDir('/usr/bin');
    ['node','npm','npx','git','gh','pm2','python3','nano','vim','code','dig','htop','top','ssh','scp','certbot'].forEach((b) => addFile(`/usr/bin/${b}`, '', '-rwxr-xr-x'));
    addDir('/usr/sbin');
    ['nginx','ufw','sshd','visudo','usermod'].forEach((b) => addFile(`/usr/sbin/${b}`, '', '-rwxr-xr-x'));
    addDir('/usr/lib');
    addDir('/usr/local');
    addDir('/usr/local/bin');
    addDir('/usr/local/lib');
    addDir('/usr/local/etc');
    addDir('/usr/local/src');
    addDir('/usr/share');
    addDir('/usr/include');
    addDir('/var');
    addDir('/var/log');
    addFile('/var/log/syslog', 'Dec 15 00:01:01 linux-pc systemd[1]: Started Ubuntu 24.04 LTS.\n');
    addFile('/var/log/auth.log', 'Dec 15 00:01:01 linux-pc sshd[1102]: Server listening on 0.0.0.0 port 22.\n');
    addDir('/var/www');
    addDir('/var/www/html');
    addDir('/var/cache');
    addDir('/var/lib');
    addDir('/var/tmp', 'drwxrwxrwt');

    this.notify();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this._save();
    for (const fn of this.listeners) {
      try {
        fn();
      } catch (_) {}
    }
  }

  normalizePath(rawPath, cwd = '/home/ubuntu') {
    if (!rawPath) return cwd;
    let p = rawPath.trim();
    if (p === '~') p = '/home/ubuntu';
    else if (p.startsWith('~/')) p = '/home/ubuntu/' + p.slice(2);
    else if (!p.startsWith('/')) p = cwd.replace(/\/+$/, '') + '/' + p;

    const parts = p.split('/');
    const stack = [];
    for (const part of parts) {
      if (!part || part === '.') continue;
      if (part === '..') stack.pop();
      else stack.push(part);
    }
    return '/' + stack.join('/');
  }

  resolve(path) {
    let current = this.normalizePath(path);
    const seen = new Set();
    while (this.nodes.has(current)) {
      const node = this.nodes.get(current);
      if (node.type !== 'symlink') return current;
      if (seen.has(current)) break;
      seen.add(current);
      current = this.normalizePath(node.target, current.split('/').slice(0, -1).join('/') || '/');
    }
    return current;
  }

  exists(path) {
    const p = this.normalizePath(path);
    return this.nodes.has(p);
  }

  stat(path) {
    const p = this.normalizePath(path);
    return this.nodes.get(p) || null;
  }

  readFile(path) {
    const resolved = this.resolve(path);
    const node = this.nodes.get(resolved);
    if (!node || node.type !== 'file') return null;
    return node.content;
  }

  writeFile(path, content = '') {
    const p = this.normalizePath(path);
    const parent = p.split('/').slice(0, -1).join('/') || '/';
    if (!this.nodes.has(parent)) {
      this.mkdir(parent, true);
    }
    const existing = this.nodes.get(p);
    this.nodes.set(p, {
      type: 'file',
      mode: existing ? existing.mode : '-rw-r--r--',
      owner: p.startsWith('/home/ubuntu') ? 'ubuntu' : 'root',
      group: p.startsWith('/home/ubuntu') ? 'ubuntu' : 'root',
      mtime: Date.now(),
      target: null,
      content: String(content),
    });
    this.notify();
    if (p.endsWith('/.env') || p === '/.env') {
      achiveEngine.emitEvent('env_file');
    }
    return true;
  }

  appendFile(path, text) {
    const prev = this.readFile(path) ?? '';
    return this.writeFile(path, prev + text);
  }

  mkdir(path, recursive = false) {
    const p = this.normalizePath(path);
    if (this.nodes.has(p)) return true;
    const parts = p.split('/').filter(Boolean);
    let curr = '';
    for (let i = 0; i < parts.length; i++) {
      curr += '/' + parts[i];
      if (!this.nodes.has(curr)) {
        if (!recursive && i < parts.length - 1) {
          return false;
        }
        this.nodes.set(curr, {
          type: 'dir',
          mode: 'drwxr-xr-x',
          owner: curr.startsWith('/home/ubuntu') ? 'ubuntu' : 'root',
          group: curr.startsWith('/home/ubuntu') ? 'ubuntu' : 'root',
          mtime: Date.now(),
          target: null,
          content: null,
        });
      }
    }
    this.notify();
    if (p.endsWith('/.env') || p === '/.env') {
      achiveEngine.emitEvent('env_file');
    }
    return true;
  }

  symlink(target, linkPath) {
    const lp = this.normalizePath(linkPath);
    const parent = lp.split('/').slice(0, -1).join('/') || '/';
    if (!this.nodes.has(parent)) return false;
    this.nodes.set(lp, {
      type: 'symlink',
      mode: 'lrwxrwxrwx',
      owner: 'root',
      group: 'root',
      mtime: Date.now(),
      target: this.normalizePath(target),
      content: null,
    });
    this.notify();
    if (p.endsWith('/.env') || p === '/.env') {
      achiveEngine.emitEvent('env_file');
    }
    return true;
  }

  chmod(path, modeStr) {
    const p = this.normalizePath(path);
    const node = this.nodes.get(p);
    if (!node) return false;
    if (/^[0-7]{3}$/.test(modeStr)) {
      const prefix = node.type === 'dir' ? 'd' : node.type === 'symlink' ? 'l' : '-';
      const map = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
      node.mode = prefix + modeStr.split('').map((d) => map[Number(d)]).join('');
    } else {
      node.mode = modeStr;
    }
    node.mtime = Date.now();
    this.notify();
    return true;
  }

  rm(path, recursive = false) {
    const p = this.normalizePath(path);
    if (p === '/' || !this.nodes.has(p)) return false;
    const node = this.nodes.get(p);
    if (node.type === 'dir') {
      const prefix = p + '/';
      const children = [...this.nodes.keys()].filter((k) => k.startsWith(prefix));
      if (children.length > 0 && !recursive) return false;
      for (const c of children) this.nodes.delete(c);
    }
    this.nodes.delete(p);
    this.notify();
    if (p.endsWith('/.env') || p === '/.env') {
      achiveEngine.emitEvent('env_file');
    }
    return true;
  }

  mv(src, dest) {
    const s = this.normalizePath(src);
    let d = this.normalizePath(dest);
    if (!this.nodes.has(s)) return false;
    if (this.nodes.get(d)?.type === 'dir') {
      d = d.replace(/\/+$/, '') + '/' + s.split('/').pop();
    }
    const entries = [...this.nodes.entries()].filter(([k]) => k === s || k.startsWith(s + '/'));
    for (const [k, v] of entries) {
      const newKey = d + k.slice(s.length);
      this.nodes.set(newKey, { ...v, mtime: Date.now() });
      this.nodes.delete(k);
    }
    this.notify();
    if (p.endsWith('/.env') || p === '/.env') {
      achiveEngine.emitEvent('env_file');
    }
    return true;
  }

  cp(src, dest) {
    const s = this.normalizePath(src);
    let d = this.normalizePath(dest);
    if (!this.nodes.has(s)) return false;
    if (this.nodes.get(d)?.type === 'dir') {
      d = d.replace(/\/+$/, '') + '/' + s.split('/').pop();
    }
    const node = this.nodes.get(s);
    if (node.type === 'file') {
      this.writeFile(d, node.content);
      return true;
    }
    return false;
  }

  readdir(dirPath) {
    const p = this.normalizePath(dirPath);
    const node = this.nodes.get(p);
    if (!node || node.type !== 'dir') return null;
    const prefix = p === '/' ? '/' : p + '/';
    const results = [];
    for (const [key, val] of this.nodes.entries()) {
      if (key === p) continue;
      if (key.startsWith(prefix)) {
        const rest = key.slice(prefix.length);
        if (!rest.includes('/')) {
          results.push({ name: rest, path: key, ...val });
        }
      }
    }
    return results.sort((a, b) => {
      if (a.type === 'dir' && b.type !== 'dir') return -1;
      if (a.type !== 'dir' && b.type === 'dir') return 1;
      return a.name.localeCompare(b.name);
    });
  }
}

export const vfs = new VirtualFilesystem();
