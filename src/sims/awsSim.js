export const awsSim = {
  id: 'aws',
  name: 'Sim 4: Cloud Deploy (AWS EC2 & S3)',
  setup({ networkStack }) {
    networkStack.vscodeInstalled = true;
    networkStack.notify();
  },
};
