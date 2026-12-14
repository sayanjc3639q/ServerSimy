import { vfs } from './vfs.js';

class GitEngine {
  constructor() {
    this.listeners = new Set();
    this.reset();
  }

  reset() {
    this.ghAuth = {
      loggedIn: false,
      user: 'ubuntu-dev',
    };
    // Map of repoName -> { name, owner, visibility, description, branches: { main: { commits: [], files: {} } }, issues: [], prs: [] }
    this.githubRepos = new Map();
    // Map of localDir -> { branch, branches: Set, staged: Set, commits: [], remoteUrl: null }
    this.localRepos = new Map();
    this.notify();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      try {
        fn();
      } catch (_) {}
    }
  }

  _collectDirFiles(dirPath) {
    const files = {};
    const walk = (curr) => {
      const entries = vfs.readdir(curr) || [];
      for (const e of entries) {
        if (e.name === '.git' || e.name === 'node_modules') continue;
        if (e.type === 'dir') {
          walk(e.path);
        } else if (e.type === 'file') {
          const rel = e.path.slice(dirPath.length + 1);
          files[rel] = vfs.readFile(e.path) || '';
        }
      }
    };
    walk(dirPath);
    return files;
  }

  init(dirPath) {
    if (this.localRepos.has(dirPath)) {
      return `Reinitialized existing Git repository in ${dirPath}/.git/`;
    }
    vfs.mkdir(`${dirPath}/.git`, true);
    this.localRepos.set(dirPath, {
      branch: 'main',
      branches: new Set(['main']),
      staged: new Set(),
      commits: [],
      remoteUrl: null,
    });
    this.notify();
    return `Initialized empty Git repository in ${dirPath}/.git/`;
  }

  status(dirPath) {
    const repo = this.localRepos.get(dirPath);
    if (!repo) return { ok: false, text: 'fatal: not a git repository (or any of the parent directories): .git' };
    const files = Object.keys(this._collectDirFiles(dirPath));
    const staged = [...repo.staged];
    const untracked = files.filter((f) => !repo.staged.has(f));
    let out = `On branch ${repo.branch}\n`;
    if (repo.commits.length === 0) out += '\nNo commits yet\n';
    if (staged.length > 0) {
      out += '\nChanges to be committed:\n' + staged.map((f) => `  modified/new:   ${f}`).join('\n') + '\n';
    }
    if (untracked.length > 0) {
      out += '\nUntracked/unstaged files:\n' + untracked.map((f) => `  ${f}`).join('\n') + '\n';
    }
    if (staged.length === 0 && untracked.length === 0) {
      out += 'nothing to commit, working tree clean';
    }
    return { ok: true, text: out.trimEnd() };
  }

  add(dirPath, target) {
    const repo = this.localRepos.get(dirPath);
    if (!repo) return { ok: false, text: 'fatal: not a git repository' };
    const files = Object.keys(this._collectDirFiles(dirPath));
    if (target === '.' || target === '-A') {
      for (const f of files) repo.staged.add(f);
    } else if (files.includes(target)) {
      repo.staged.add(target);
    } else {
      return { ok: false, text: `fatal: pathspec '${target}' did not match any files` };
    }
    this.notify();
    return { ok: true, text: '' };
  }

  commit(dirPath, message) {
    const repo = this.localRepos.get(dirPath);
    if (!repo) return { ok: false, text: 'fatal: not a git repository' };
    if (repo.staged.size === 0) return { ok: false, text: 'nothing to commit' };
    const hash = Math.random().toString(16).slice(2, 9);
    const snapshot = this._collectDirFiles(dirPath);
    repo.commits.unshift({
      hash,
      message,
      author: this.ghAuth.user,
      date: new Date().toISOString(),
      branch: repo.branch,
      files: snapshot,
    });
    const count = repo.staged.size;
    repo.staged.clear();
    this.notify();
    return { ok: true, text: `[${repo.branch} ${hash}] ${message}\n ${count} file(s) changed` };
  }

  log(dirPath) {
    const repo = this.localRepos.get(dirPath);
    if (!repo) return { ok: false, text: 'fatal: not a git repository' };
    if (repo.commits.length === 0) return { ok: false, text: `fatal: your current branch '${repo.branch}' does not have any commits yet` };
    return {
      ok: true,
      text: repo.commits.map((c) => `${c.hash} ${c.message}`).join('\n'),
    };
  }

  branch(dirPath) {
    const repo = this.localRepos.get(dirPath);
    if (!repo) return { ok: false, text: 'fatal: not a git repository' };
    return {
      ok: true,
      text: [...repo.branches].map((b) => (b === repo.branch ? `* ${b}` : `  ${b}`)).join('\n'),
    };
  }

  checkout(dirPath, branchName, create = false) {
    const repo = this.localRepos.get(dirPath);
    if (!repo) return { ok: false, text: 'fatal: not a git repository' };
    if (create) {
      repo.branches.add(branchName);
      repo.branch = branchName;
      this.notify();
      return { ok: true, text: `Switched to a new branch '${branchName}'` };
    }
    if (!repo.branches.has(branchName)) {
      return { ok: false, text: `error: pathspec '${branchName}' did not match any branch` };
    }
    repo.branch = branchName;
    this.notify();
    return { ok: true, text: `Switched to branch '${branchName}'` };
  }

  remoteAdd(dirPath, name, url) {
    const repo = this.localRepos.get(dirPath);
    if (!repo) return { ok: false, text: 'fatal: not a git repository' };
    repo.remoteUrl = url;
    this.notify();
    return { ok: true, text: '' };
  }

  remoteV(dirPath) {
    const repo = this.localRepos.get(dirPath);
    if (!repo) return { ok: false, text: 'fatal: not a git repository' };
    if (!repo.remoteUrl) return { ok: true, text: '' };
    return { ok: true, text: `origin\t${repo.remoteUrl} (fetch)\norigin\t${repo.remoteUrl} (push)` };
  }

  push(dirPath, branchArg) {
    const repo = this.localRepos.get(dirPath);
    if (!repo) return { ok: false, text: 'fatal: not a git repository' };
    if (!repo.remoteUrl) return { ok: false, text: 'fatal: No configured push destination.' };
    const branch = branchArg || repo.branch;
    const match = repo.remoteUrl.match(/github\.com\/[^/]+\/([^/.]+)/);
    const repoName = match ? match[1] : dirPath.split('/').pop();

    if (!this.githubRepos.has(repoName)) {
      this.createGithubRepo(repoName, 'public');
    }
    const ghRepo = this.githubRepos.get(repoName);
    const latestFiles = repo.commits[0]?.files || this._collectDirFiles(dirPath);
    ghRepo.branches[branch] = {
      commits: [...repo.commits],
      files: { ...latestFiles },
    };
    this.notify();
    return {
      ok: true,
      text: `Enumerating objects: ${Object.keys(latestFiles).length}, done.\nTo ${repo.remoteUrl}\n * [new branch]      ${branch} -> ${branch}`,
    };
  }

  pull(dirPath) {
    const repo = this.localRepos.get(dirPath);
    if (!repo || !repo.remoteUrl) return { ok: false, text: 'fatal: no remote configured' };
    return { ok: true, text: 'Already up to date.' };
  }

  clone(url, destDir) {
    const match = url.match(/github\.com\/[^/]+\/([^/.]+)/) || url.match(/^[^/]+\/([^/.]+)$/);
    const repoName = match ? match[1] : 'repo';
    const targetDir = `${destDir}/${repoName}`;
    vfs.mkdir(targetDir, true);
    this.init(targetDir);
    const local = this.localRepos.get(targetDir);
    local.remoteUrl = url.startsWith('http') ? url : `https://github.com/${url}.git`;

    const ghRepo = this.githubRepos.get(repoName);
    if (ghRepo && ghRepo.branches.main) {
      for (const [rel, content] of Object.entries(ghRepo.branches.main.files)) {
        vfs.writeFile(`${targetDir}/${rel}`, content);
      }
      local.commits = [...ghRepo.branches.main.commits];
    }
    this.notify();
    return { ok: true, text: `Cloning into '${repoName}'...\ndone.` };
  }

  createGithubRepo(name, visibility = 'public') {
    if (this.githubRepos.has(name)) {
      return { ok: false, text: `Repository '${this.ghAuth.user}/${name}' already exists.` };
    }
    this.githubRepos.set(name, {
      name,
      owner: this.ghAuth.user,
      visibility,
      description: '',
      branches: { main: { commits: [], files: {} } },
      issues: [],
      prs: [],
    });
    this.notify();
    return { ok: true, text: `https://github.com/${this.ghAuth.user}/${name}` };
  }
}

export const gitEngine = new GitEngine();
