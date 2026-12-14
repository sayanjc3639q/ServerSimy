// GNOME 4-Workspace State Manager

class WorkspaceManager {
  constructor() {
    this.activeWorkspace = 1;
    this.total = 4;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      try {
        fn(this.activeWorkspace);
      } catch (_) {}
    }
  }

  switchTo(num) {
    const n = Math.max(1, Math.min(this.total, num));
    if (n === this.activeWorkspace) return;
    this.activeWorkspace = n;
    this.notify();
  }

  next() {
    if (this.activeWorkspace < this.total) {
      this.switchTo(this.activeWorkspace + 1);
    }
  }

  prev() {
    if (this.activeWorkspace > 1) {
      this.switchTo(this.activeWorkspace - 1);
    }
  }
}

export const workspaceManager = new WorkspaceManager();
