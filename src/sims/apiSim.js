export const apiSim = {
  id: 'api',
  name: 'Sim 2: Website & API Connect',
  setup({ networkStack }) {
    networkStack.vscodeInstalled = true;
    networkStack.notify();
  },
};
