import { vfs } from './vfs.js';
import { parseNodeApp, handleNodeRequest } from './nodeRuntime.js';

class NetworkStack {
  constructor() {
    this.listeners = new Set();
    this.packetListeners = new Set();
    this.reset();
  }

  reset() {
    this.ethConnected = true;
    this.cgnatEnabled = false;
    this.vscodeInstalled = false;
    this.nginxInstalled = false;
    this.installedApps = new Set();
    this.macAddress = 'B4:2E:99:1A:4C:08';
    this.lanIp = '192.168.1.50';
    this.gatewayIp = '192.168.1.1';
    this.wanIp = '103.42.88.14';

    this.dhcpReservations = [];
    this.portForwards = [];
    this.ddnsRecords = {};

    this.ufw = {
      active: false,
      defaultIncoming: 'deny',
      rules: {},
    };

    this.nginx = {
      running: false,
      pid: 1420,
    };

    this.nodeProcesses = [];
    this.nextPid = 2100;
    this.notify();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onPacket(fn) {
    this.packetListeners.add(fn);
    return () => this.packetListeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      try {
        fn();
      } catch (_) {}
    }
  }

  emitPacket(trace) {
    for (const fn of this.packetListeners) {
      try {
        fn(trace);
      } catch (_) {}
    }
  }

  startNodeProcess(entryPath, opts = {}) {
    const parsed = parseNodeApp(entryPath);
    if (!parsed.ok) return parsed;

    // Check port conflict
    const existing = this.nodeProcesses.find((p) => p.status === 'online' && p.port === parsed.port);
    if (existing) {
      return {
        ok: false,
        error: `Error: listen EADDRINUSE: address already in use :::${parsed.port}`,
      };
    }

    const proc = {
      pid: this.nextPid++,
      name: opts.name || entryPath.split('/').pop().replace(/\.js$/, ''),
      entryPath,
      port: parsed.port,
      host: parsed.host,
      mode: opts.mode || 'fg',
      status: 'online',
      meta: parsed,
      startedAt: Date.now(),
      logs: [`Server listening on http://${parsed.host}:${parsed.port}`],
    };
    this.nodeProcesses.push(proc);
    this.notify();
    return { ok: true, proc };
  }

  stopNodeProcess(idOrName) {
    const proc = this.nodeProcesses.find(
      (p) => p.status === 'online' && (String(p.pid) === String(idOrName) || p.name === idOrName)
    );
    if (!proc) return false;
    proc.status = 'stopped';
    this.notify();
    return true;
  }

  deleteNodeProcess(idOrName) {
    const idx = this.nodeProcesses.findIndex(
      (p) => String(p.pid) === String(idOrName) || p.name === idOrName
    );
    if (idx === -1) return false;
    this.nodeProcesses.splice(idx, 1);
    this.notify();
    return true;
  }

  parseNginxConfigs() {
    const enabled = vfs.readdir('/etc/nginx/sites-enabled') || [];
    const sites = [];
    for (const entry of enabled) {
      const content = vfs.readFile(entry.path);
      if (!content) continue;
      const listenMatch = content.match(/listen\s+(\d+)/);
      const serverNameMatch = content.match(/server_name\s+([^;]+);/);
      const proxyMatch = content.match(/proxy_pass\s+http:\/\/([^;]+);/);
      sites.push({
        file: entry.name,
        listen: listenMatch ? parseInt(listenMatch[1], 10) : 80,
        serverName: serverNameMatch ? serverNameMatch[1].trim().split(/\s+/) : ['_'],
        proxyPass: proxyMatch ? proxyMatch[1].trim() : null,
        raw: content,
      });
    }
    return sites;
  }

  validateNginx() {
    const sites = this.parseNginxConfigs();
    for (const s of sites) {
      if (!s.raw.includes('server') || !s.raw.includes('{') || !s.raw.includes('}')) {
        return { ok: false, error: `nginx: [emerg] unexpected end of file in /etc/nginx/sites-enabled/${s.file}` };
      }
    }
    return { ok: true };
  }

  isUfwAllowed(port) {
    if (!this.ufw.active) return true;
    const rule = this.ufw.rules[port];
    if (rule === 'ALLOW') return true;
    if (rule === 'DENY') return false;
    return this.ufw.defaultIncoming === 'allow';
  }

  resolveUrl(rawUrl) {
    let urlStr = rawUrl.trim();
    if (!/^https?:\/\//i.test(urlStr)) {
      urlStr = 'http://' + urlStr;
    }

    let parsed;
    try {
      parsed = new URL(urlStr);
    } catch (_) {
      return { ok: false, code: 'ERR_INVALID_URL', message: 'Invalid URL' };
    }

    const hostname = parsed.hostname.toLowerCase();
    const port = parsed.port ? parseInt(parsed.port, 10) : 80;
    const path = parsed.pathname + parsed.search;

    // Built-in portals
    if (hostname === '192.168.1.1') {
      if (!this.ethConnected) {
        this.emitPacket({ target: hostname, stage: 'eth0', ok: false });
        return { ok: false, code: 'ERR_ADDRESS_UNREACHABLE', message: 'Network is unreachable (eth0 link down).' };
      }
      this.emitPacket({ target: hostname, stage: 'router', ok: true });
      return { ok: true, portal: 'router' };
    }

    if (hostname === 'ddns.local') {
      if (!this.ethConnected) {
        this.emitPacket({ target: hostname, stage: 'eth0', ok: false });
        return { ok: false, code: 'ERR_ADDRESS_UNREACHABLE', message: 'Network is unreachable (eth0 link down).' };
      }
      this.emitPacket({ target: hostname, stage: 'internet', ok: true });
      return { ok: true, portal: 'ddns' };
    }

    if (hostname === 'code.visualstudio.com') {
      if (!this.ethConnected) {
        this.emitPacket({ target: hostname, stage: 'eth0', ok: false });
        return { ok: false, code: 'ERR_ADDRESS_UNREACHABLE', message: 'Network is unreachable (eth0 link down).' };
      }
      return { ok: true, portal: 'vscode-download' };
    }

    if (hostname === 'github.com') {
      if (!this.ethConnected) {
        this.emitPacket({ target: hostname, stage: 'eth0', ok: false });
        return { ok: false, code: 'ERR_ADDRESS_UNREACHABLE', message: 'Network is unreachable (eth0 link down).' };
      }
      return { ok: true, portal: 'github', path };
    }

    const webPortals = {
      'google.com': 'google',
      'www.google.com': 'google',
      'aws.amazon.com': 'aws',
      'console.aws.amazon.com': 'aws',
      'console.cloud.google.com': 'gcp',
      'vercel.com': 'vercel',
      'render.com': 'render',
      'dashboard.render.com': 'render',
      'godaddy.com': 'godaddy',
      'www.godaddy.com': 'godaddy',
      'dcc.godaddy.com': 'godaddy',
      'dash.cloudflare.com': 'cloudflare',
      'cloudflare.com': 'cloudflare',
      'platform.openai.com': 'openai',
      'imagekit.io': 'imagekit',
      'resend.com': 'resend',
      'upstash.com': 'upstash',
      'console.upstash.com': 'upstash',
      'cloud.mongodb.com': 'mongodb',
      'neon.tech': 'neon',
      'prisma.io': 'prisma',
      'jenkins.io': 'jenkins',
      'jestjs.io': 'jest',
      'explainshell.com': 'explainshell',
      'dnschecker.org': 'dnschecker',
      'developer.mozilla.org': 'devdocs',
      'stackoverflow.com': 'devdocs',
      'npmjs.com': 'devdocs',
      'expressjs.com': 'devdocs',
      'nodejs.org': 'devdocs',
    };

    if (webPortals[hostname]) {
      if (!this.ethConnected) {
        this.emitPacket({ target: hostname, stage: 'eth0', ok: false });
        return { ok: false, code: 'ERR_ADDRESS_UNREACHABLE', message: 'Network is unreachable (eth0 link down).' };
      }
      return { ok: true, portal: 'cloud', service: webPortals[hostname], host: hostname, path, search: parsed.search };
    }

    // 1. Localhost / Loopback
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return this._deliverToHost(port, path, true, hostname);
    }

    // 2. LAN IP
    if (hostname === this.lanIp) {
      if (!this.ethConnected) {
        this.emitPacket({ target: hostname, stage: 'eth0', ok: false });
        return { ok: false, code: 'ERR_ADDRESS_UNREACHABLE', message: 'No route to host (eth0 disconnected).' };
      }
      return this._deliverToHost(port, path, false, hostname);
    }

    // 3. Public WAN IP or DDNS domain
    let targetIp = hostname;
    if (!/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
      if (!this.ddnsRecords[hostname]) {
        this.emitPacket({ target: hostname, stage: 'dns', ok: false });
        return { ok: false, code: 'DNS_PROBE_FINISHED_NXDOMAIN', message: `${hostname}'s server IP address could not be found.` };
      }
      targetIp = this.ddnsRecords[hostname];
    }

    if (targetIp !== this.wanIp) {
      this.emitPacket({ target: hostname, stage: 'internet', ok: false });
      return { ok: false, code: 'ERR_CONNECTION_TIMED_OUT', message: `${targetIp} took too long to respond.` };
    }

    if (this.cgnatEnabled) {
      this.emitPacket({ target: hostname, stage: 'isp', ok: false });
      return { ok: false, code: 'ERR_CONNECTION_TIMED_OUT', message: `Connection timed out (ISP CGNAT blocked inbound packet).` };
    }

    // Router NAT Port Forward
    const fwd = this.portForwards.find((f) => f.enabled && Number(f.extPort) === port);
    if (!fwd) {
      this.emitPacket({ target: hostname, stage: 'router', ok: false });
      return { ok: false, code: 'ERR_CONNECTION_REFUSED', message: `Router (${this.wanIp}) refused connection on port ${port} (no NAT Port Forward).` };
    }

    if (!this.ethConnected) {
      this.emitPacket({ target: hostname, stage: 'eth0', ok: false });
      return { ok: false, code: 'ERR_CONNECTION_TIMED_OUT', message: `Router forwarded to ${fwd.intIp}:${fwd.intPort}, but eth0 is unplugged.` };
    }

    if (fwd.intIp !== this.lanIp) {
      this.emitPacket({ target: hostname, stage: 'eth0', ok: false });
      return { ok: false, code: 'ERR_CONNECTION_TIMED_OUT', message: `No host at ${fwd.intIp}.` };
    }

    return this._deliverToHost(Number(fwd.intPort), path, false, hostname);
  }

  _deliverToHost(port, path, isLoopback, hostLabel) {
    // UFW check (loopback bypasses UFW)
    if (!isLoopback && !this.isUfwAllowed(port)) {
      this.emitPacket({ target: hostLabel, stage: 'ufw', ok: false });
      return { ok: false, code: 'ERR_CONNECTION_TIMED_OUT', message: `UFW Firewall dropped inbound packet on port ${port}/tcp.` };
    }

    // Check Nginx first if running
    if (this.nginx.running) {
      const sites = this.parseNginxConfigs();
      const site = sites.find((s) => s.listen === port);
      if (site) {
        if (site.proxyPass) {
          const [pHost, pPortStr] = site.proxyPass.split(':');
          const pPort = parseInt(pPortStr || '80', 10);
          const proc = this.nodeProcesses.find((p) => p.status === 'online' && p.port === pPort);
          if (!proc) {
            this.emitPacket({ target: hostLabel, stage: 'nginx', ok: false });
            vfs.appendFile('/var/log/nginx/error.log', `[error] connect() failed (111: Connection refused) while connecting to upstream ${site.proxyPass}\n`);
            return { ok: false, status: 502, code: '502 Bad Gateway', message: `Nginx could not reach upstream http://${site.proxyPass}` };
          }
          const res = handleNodeRequest(proc.meta, path);
          vfs.appendFile('/var/log/nginx/access.log', `127.0.0.1 - - "${path}" ${res.status}\n`);
          this.emitPacket({ target: hostLabel, stage: 'node', ok: true });
          return { ok: true, ...res };
        }
      }
    }

    // Direct Node.js process check
    const proc = this.nodeProcesses.find((p) => p.status === 'online' && p.port === port);
    if (proc) {
      if (!isLoopback && (proc.host === '127.0.0.1' || proc.host === 'localhost')) {
        this.emitPacket({ target: hostLabel, stage: 'node', ok: false });
        return { ok: false, code: 'ERR_CONNECTION_REFUSED', message: `Node.js is bound to ${proc.host}:${port} only (loopback).` };
      }
      const res = handleNodeRequest(proc.meta, path);
      this.emitPacket({ target: hostLabel, stage: 'node', ok: true });
      return { ok: true, ...res };
    }

    this.emitPacket({ target: hostLabel, stage: 'host', ok: false });
    return { ok: false, code: 'ERR_CONNECTION_REFUSED', message: `Connection refused on port ${port}.` };
  }
}

export const networkStack = new NetworkStack();
