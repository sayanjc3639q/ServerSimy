export const domainSim = {
  id: 'domain',
  name: 'Sim 5: Domain Connect (GoDaddy + SSL)',
  setup({ networkStack, cloudState }) {
    networkStack.vscodeInstalled = true;
    cloudState.godaddyDomains.push({ domain: 'myproject.com', ip: networkStack.wanIp });
    networkStack.ddnsRecords['myproject.com'] = networkStack.wanIp;
    networkStack.notify();
  },
};
