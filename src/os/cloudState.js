// Cloud, Domain, Database & Dev Platforms State

class CloudState {
  constructor() {
    this.reset();
  }

  reset() {
    this.awsInstances = []; // { id, name, ip, status, sgPorts: [22, 80] }
    this.gcpVms = [];
    this.vercelDeploys = []; // { repo, url, status }
    this.renderDeploys = []; // { repo, url, status }
    this.godaddyDomains = []; // { domain, ip }
    this.cloudflareZones = []; // { domain, proxied }
    this.apiKeys = {
      openai: 'sk-proj-' + Math.random().toString(36).slice(2, 18),
      imagekit: 'public_' + Math.random().toString(36).slice(2, 14),
      resend: 're_' + Math.random().toString(36).slice(2, 16),
      upstashUrl: 'https://us1-redis.upstash.io',
      upstashToken: 'AX_' + Math.random().toString(36).slice(2, 16),
      mongoUri: 'mongodb+srv://ubuntu:pass@cluster0.mongodb.net/app',
      neonUri: 'postgres://ubuntu:pass@ep-cool-rain.us-east-2.aws.neon.tech/neondb',
    };
    this.jenkinsBuilds = [
      { id: 1, job: 'myapp-ci', status: 'SUCCESS', time: '12s' },
    ];
  }
}

export const cloudState = new CloudState();
