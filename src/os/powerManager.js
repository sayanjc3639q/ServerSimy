// Ubuntu 24.04 Power Lifecycle Manager (Boot -> Lock -> Desktop -> Shutdown)

class PowerManager {
  constructor() {
    this.state = 'desktop'; // 'powered-off' | 'booting' | 'locked' | 'desktop'
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      try {
        fn(this.state);
      } catch (_) {}
    }
  }

  setState(newState) {
    this.state = newState;
    this.notify();
  }

  lock() {
    this.setState('locked');
  }

  suspend() {
    this.setState('locked');
  }

  boot() {
    this.setState('booting');
    setTimeout(() => {
      if (this.state === 'booting') {
        this.setState('locked');
      }
    }, 2200);
  }

  powerOff() {
    this.setState('shutting-down');
    setTimeout(() => {
      if (this.state === 'shutting-down') {
        this.setState('powered-off');
      }
    }, 1400);
  }

  reboot() {
    this.setState('shutting-down');
    setTimeout(() => {
      this.boot();
    }, 1200);
  }
}

export const powerManager = new PowerManager();
