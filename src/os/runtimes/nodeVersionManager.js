class NodeVersionManager {
  constructor() {
    this.versions = new Set(['20.18.0']);
    this.active = '20.18.0';
  }

  install(ver) {
    const full = ver === '22' ? '22.11.0' : ver === '24' ? '24.19.0' : ver === '26' ? '26.13.1' : ver;
    this.versions.add(full);
    this.active = full;
    return full;
  }

  use(ver) {
    const match = [...this.versions].find((v) => v.startsWith(ver));
    if (!match) return null;
    this.active = match;
    return match;
  }
}

export const nvmManager = new NodeVersionManager();

export function runJsScript(code) {
  const logs = [];
  const fakeConsole = {
    log: (...args) => logs.push(args.map(String).join(' ')),
    error: (...args) => logs.push(args.map(String).join(' ')),
  };
  try {
    const fn = new Function('console', code);
    fn(fakeConsole);
    return { ok: true, output: logs.join('\n') };
  } catch (e) {
    return { ok: false, error: e.stack || e.message };
  }
}
