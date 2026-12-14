import { vfs } from './vfs.js';
import { networkStack } from './networkStack.js';
import { diskManager } from './diskManager.js';
import { gitEngine } from './gitEngine.js';
import { cloudState } from './cloudState.js';
import { linuxSim } from '../sims/linuxSim.js';
import { apiSim } from '../sims/apiSim.js';
import { webDeploySim } from '../sims/webDeploySim.js';
import { awsSim } from '../sims/awsSim.js';
import { domainSim } from '../sims/domainSim.js';

export const SIMULATIONS = [linuxSim, apiSim, webDeploySim, awsSim, domainSim];

class SimManager {
  constructor() {
    this.activeSimId = 'linux';
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      try {
        fn(this.getActiveSim());
      } catch (_) {}
    }
  }

  getActiveSim() {
    return SIMULATIONS.find((s) => s.id === this.activeSimId) || SIMULATIONS[0];
  }

  switchSim(simId) {
    const sim = SIMULATIONS.find((s) => s.id === simId);
    if (!sim) return;
    this.activeSimId = sim.id;
    this.resetActiveSim();
  }

  resetActiveSim() {
    vfs.reset();
    networkStack.reset();
    diskManager.reset();
    gitEngine.reset();
    cloudState.reset();
    const sim = this.getActiveSim();
    if (typeof sim.setup === 'function') {
      sim.setup({ vfs, networkStack, diskManager, gitEngine, cloudState });
    }
    this.notify();
  }
}

export const simManager = new SimManager();
