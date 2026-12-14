export const webDeploySim = {
  id: 'webdeploy',
  name: 'Sim 3: Web Deploy (GitHub + Vercel + Render)',
  setup({ networkStack }) {
    networkStack.vscodeInstalled = true;
    networkStack.notify();
  },
};
