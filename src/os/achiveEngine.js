// Achive — Background Achievement & XP Engine

const STORAGE_KEY = 'ubuntu_sim_achive_v1';

export const RARITY_XP = {
  Common: 25,
  Rare: 50,
  Epic: 100,
  Legendary: 200,
};

export const BADGE_CATALOG = [
  // Linux & OS
  { id: 'first_contact', title: 'First Contact', cat: 'Linux & OS', rarity: 'Common', desc: 'Run your first command in Terminal.' },
  { id: 'root_access', title: 'Root Access', cat: 'Linux & OS', rarity: 'Common', desc: 'Successfully authenticate with sudo.' },
  { id: 'permission_keeper', title: 'Permission Keeper', cat: 'Linux & OS', rarity: 'Common', desc: 'Run chmod 600 or chmod 400 on a file.' },
  { id: 'pipe_master', title: 'Pipe Master', cat: 'Linux & OS', rarity: 'Rare', desc: 'Run a piped command using |.' },
  { id: 'port_hunter', title: 'Port Hunter', cat: 'Linux & OS', rarity: 'Common', desc: 'Inspect active ports with ss -tulnp or kill a port.' },
  { id: 'disk_surgeon', title: 'Disk Surgeon', cat: 'Linux & OS', rarity: 'Rare', desc: 'Apply a partition change in GParted or mount/benchmark in Disks.' },

  // Git & GitHub
  { id: 'version_controlled', title: 'Version Controlled', cat: 'Git & GitHub', rarity: 'Common', desc: 'Run git init and make your first git commit.' },
  { id: 'octocat_connected', title: 'Octocat Connected', cat: 'Git & GitHub', rarity: 'Rare', desc: 'Authenticate gh auth login and push a repo to GitHub.' },
  { id: 'branch_manager', title: 'Branch Manager', cat: 'Git & GitHub', rarity: 'Rare', desc: 'Create a branch and open a PR with gh pr create.' },

  // APIs & Backend
  { id: 'dependency_builder', title: 'Dependency Builder', cat: 'APIs & Backend', rarity: 'Common', desc: 'Complete a real-time npm install.' },
  { id: 'cors_conqueror', title: 'CORS Conqueror', cat: 'APIs & Backend', rarity: 'Rare', desc: 'Receive a 200 OK API response in Firefox or API Client.' },
  { id: 'secret_keeper', title: 'Secret Keeper', cat: 'APIs & Backend', rarity: 'Common', desc: 'Configure environment variables in a .env file.' },
  { id: 'redis_speed', title: 'Redis Speed', cat: 'APIs & Backend', rarity: 'Rare', desc: 'Connect Upstash Redis and execute a read/write.' },
  { id: 'media_pipeline', title: 'Media Pipeline', cat: 'APIs & Backend', rarity: 'Rare', desc: 'Trigger a successful ImageKit CDN response.' },
  { id: 'postman_delivered', title: 'Postman Delivered', cat: 'APIs & Backend', rarity: 'Rare', desc: 'Send a transactional email via Resend.' },

  // Web Deploy (PaaS)
  { id: 'render_live', title: 'Render Live', cat: 'Web Deploy', rarity: 'Epic', desc: 'Deploy a Node.js backend to Render.' },
  { id: 'vercel_shipped', title: 'Vercel Shipped', cat: 'Web Deploy', rarity: 'Epic', desc: 'Deploy a frontend to Vercel (.vercel.app).' },
  { id: 'fullstack_bridge', title: 'Full-Stack Bridge', cat: 'Web Deploy', rarity: 'Epic', desc: 'Connect a live Vercel frontend to a live Render backend.' },

  // AWS Cloud
  { id: 'cloud_ssh', title: 'Cloud SSH', cat: 'AWS Cloud', rarity: 'Rare', desc: 'Launch an AWS EC2 instance and SSH into it.' },
  { id: 'reverse_proxy_pro', title: 'Reverse Proxy Pro', cat: 'AWS Cloud', rarity: 'Epic', desc: 'Configure Nginx + PM2 + UFW to serve live traffic on Port 80.' },
  { id: 'static_bucket', title: 'Static Bucket', cat: 'AWS Cloud', rarity: 'Rare', desc: 'Host a public static website on AWS S3.' },

  // Domains & DNS
  { id: 'dns_propagated', title: 'DNS Propagated', cat: 'Domains & DNS', rarity: 'Epic', desc: 'Add an A or CNAME record in GoDaddy and verify with dig or Firefox.' },
  { id: 'padlock_secured', title: 'Padlock Secured', cat: 'Domains & DNS', rarity: 'Epic', desc: 'Enable HTTPS/SSL with certbot on a custom domain.' },
  { id: 'production_architect', title: 'Production Architect', cat: 'Domains & DNS', rarity: 'Legendary', desc: 'Unlock at least 15 badges across all categories.' },

  // Runtimes
  { id: 'c_compiler', title: 'C Compiler', cat: 'Linux & OS', rarity: 'Common', desc: 'Install GCC and compile + run a C/C++ binary.' },
  { id: 'jvm_engineer', title: 'JVM Engineer', cat: 'Linux & OS', rarity: 'Common', desc: 'Install OpenJDK, compile with javac, and run with java.' },
  { id: 'version_switcher', title: 'Version Switcher', cat: 'Linux & OS', rarity: 'Rare', desc: 'Switch runtime versions using nvm use or update-alternatives.' },
  { id: 'polyglot_dev', title: 'Polyglot Dev', cat: 'Linux & OS', rarity: 'Epic', desc: 'Execute code in Node.js, GCC, and JVM in the same session.' },
];

class AchiveEngine {
  constructor() {
    this.listeners = new Set();
    this.unlockListeners = new Set();
    this.state = { unlocked: {}, flags: {} };
    this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          this.state = {
            unlocked: parsed.unlocked || {},
            flags: parsed.flags || {},
          };
        }
      }
    } catch (_) {}
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (_) {}
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onUnlock(fn) {
    this.unlockListeners.add(fn);
    return () => this.unlockListeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      try {
        fn(this.state);
      } catch (_) {}
    }
  }

  getTotalXP() {
    let xp = 0;
    for (const b of BADGE_CATALOG) {
      if (this.state.unlocked[b.id]) {
        xp += RARITY_XP[b.rarity] || 25;
      }
    }
    return xp;
  }

  getRank(xp) {
    if (xp >= 1200) return 'DevOps Master';
    if (xp >= 700) return 'Cloud Architect';
    if (xp >= 350) return 'Full-Stack Builder';
    if (xp >= 125) return 'Terminal Operator';
    return 'Linux Novice';
  }

  unlock(badgeId) {
    if (this.state.unlocked[badgeId]) return false;
    const badge = BADGE_CATALOG.find((b) => b.id === badgeId);
    if (!badge) return false;
    this.state.unlocked[badgeId] = Date.now();
    this._save();
    for (const fn of this.unlockListeners) {
      try {
        fn({ badge, xp: RARITY_XP[badge.rarity] || 25 });
      } catch (_) {}
    }
    if (Object.keys(this.state.unlocked).length >= 15) {
      this.unlock('production_architect');
    }
    this.notify();
    return true;
  }

  emitEvent(eventName, payload = {}) {
    switch (eventName) {
      case 'terminal_command':
        this.unlock('first_contact');
        if (payload.raw && payload.raw.includes('|')) {
          this.unlock('pipe_master');
        }
        break;
      case 'sudo_auth':
        this.unlock('root_access');
        break;
      case 'chmod':
        if (payload.mode === '600' || payload.mode === '400') {
          this.unlock('permission_keeper');
        }
        break;
      case 'port_inspect':
        this.unlock('port_hunter');
        break;
      case 'disk_action':
        this.unlock('disk_surgeon');
        break;
      case 'git_init':
        this.state.flags.gitInit = true;
        this._save();
        break;
      case 'git_commit':
        if (this.state.flags.gitInit) this.unlock('version_controlled');
        else this.unlock('version_controlled');
        break;
      case 'gh_auth':
        this.state.flags.ghAuth = true;
        this._save();
        break;
      case 'git_push':
        if (this.state.flags.ghAuth) this.unlock('octocat_connected');
        break;
      case 'git_branch':
        this.state.flags.branched = true;
        this._save();
        break;
      case 'gh_pr_create':
        if (this.state.flags.branched) this.unlock('branch_manager');
        else this.unlock('branch_manager');
        break;
      case 'npm_install':
        this.unlock('dependency_builder');
        break;
      case 'api_ok':
        this.unlock('cors_conqueror');
        break;
      case 'env_file':
        this.unlock('secret_keeper');
        break;
      case 'upstash_visit':
        this.unlock('redis_speed');
        break;
      case 'imagekit_visit':
        this.unlock('media_pipeline');
        break;
      case 'resend_visit':
        this.unlock('postman_delivered');
        break;
      case 'render_deploy':
        this.state.flags.renderLive = true;
        this.unlock('render_live');
        if (this.state.flags.vercelLive) this.unlock('fullstack_bridge');
        break;
      case 'vercel_deploy':
        this.state.flags.vercelLive = true;
        this.unlock('vercel_shipped');
        if (this.state.flags.renderLive) this.unlock('fullstack_bridge');
        break;
      case 'ec2_launch':
        this.state.flags.ec2Launched = true;
        this._save();
        break;
      case 'ssh_connect':
        this.unlock('cloud_ssh');
        break;
      case 'nginx_live':
        this.unlock('reverse_proxy_pro');
        break;
      case 's3_visit':
        this.unlock('static_bucket');
        break;
      case 'godaddy_record':
        this.state.flags.godaddyRecord = true;
        this._save();
        break;
      case 'dns_verify':
        if (this.state.flags.godaddyRecord) this.unlock('dns_propagated');
        break;
      case 'certbot_ssl':
        this.unlock('padlock_secured');
        break;
      case 'gcc_run':
        this.state.flags.ranGcc = true;
        this.unlock('c_compiler');
        if (this.state.flags.ranJvm && this.state.flags.ranNode) this.unlock('polyglot_dev');
        break;
      case 'jvm_run':
        this.state.flags.ranJvm = true;
        this.unlock('jvm_engineer');
        if (this.state.flags.ranGcc && this.state.flags.ranNode) this.unlock('polyglot_dev');
        break;
      case 'node_run':
        this.state.flags.ranNode = true;
        this._save();
        if (this.state.flags.ranGcc && this.state.flags.ranJvm) this.unlock('polyglot_dev');
        break;
      case 'version_switch':
        this.unlock('version_switcher');
        break;
    }
  }

  resetAchievements() {
    this.state = { unlocked: {}, flags: {} };
    this._save();
    this.notify();
  }
}

export const achiveEngine = new AchiveEngine();
