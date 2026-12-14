import { cloudState } from '../os/cloudState.js';
import { networkStack } from '../os/networkStack.js';
import { gitEngine } from '../os/gitEngine.js';
import { achiveEngine } from '../os/achiveEngine.js';

export function renderCloudPortal(viewport, service, onNavigate) {
  if (service === 'google') {
    viewport.innerHTML = `
      <div style="min-height:100%;background:#FFFFFF;color:#202124;padding:48px 24px;font-family:var(--font-sans);">
        <div style="max-width:580px;margin:0 auto;text-align:center;">
          <div style="font-size:44px;font-weight:700;letter-spacing:-1px;margin-bottom:20px;">
            <span style="color:#4285F4;">G</span><span style="color:#EA4335;">o</span><span style="color:#FBBC05;">o</span><span style="color:#4285F4;">g</span><span style="color:#34A853;">l</span><span style="color:#EA4335;">e</span>
          </div>
          <input id="g-search-inp" type="text" placeholder="Search Google or type a URL" style="width:100%;padding:11px 18px;border:1px solid #DFE1E5;border-radius:24px;font-size:14px;outline:none;" />
          <div id="g-results" style="text-align:left;margin-top:24px;display:flex;flex-direction:column;gap:14px;"></div>
        </div>
      </div>
    `;
    const sites = [
      { title: 'AWS Management Console', url: 'https://console.aws.amazon.com', desc: 'Launch EC2 instances, configure security groups, and host cloud servers.' },
      { title: 'Google Cloud Console', url: 'https://console.cloud.google.com', desc: 'Compute Engine VMs and Cloud Run services.' },
      { title: 'Vercel', url: 'https://vercel.com', desc: 'Deploy frontend & Node.js repositories from GitHub.' },
      { title: 'Render', url: 'https://render.com', desc: 'Cloud application hosting for Node.js web services.' },
      { title: 'GoDaddy', url: 'https://godaddy.com', desc: 'Buy domains and connect DNS A-records.' },
      { title: 'Cloudflare Dashboard', url: 'https://dash.cloudflare.com', desc: 'DNS proxy, DDoS protection, and SSL/TLS.' },
      { title: 'GitHub', url: 'https://github.com', desc: 'Code hosting, Git repositories, Issues, and Pull Requests.' },
      { title: 'OpenAI Platform', url: 'https://platform.openai.com', desc: 'Manage OpenAI API keys.' },
      { title: 'ImageKit.io', url: 'https://imagekit.io', desc: 'Image & media CDN keys.' },
      { title: 'Resend', url: 'https://resend.com', desc: 'Email API for developers.' },
      { title: 'Upstash', url: 'https://upstash.com', desc: 'Serverless Redis & Kafka.' },
      { title: 'MongoDB Atlas', url: 'https://cloud.mongodb.com', desc: 'Managed MongoDB clusters & connection strings.' },
      { title: 'Neon Postgres', url: 'https://neon.tech', desc: 'Serverless Postgres databases.' },
      { title: 'Prisma', url: 'https://prisma.io', desc: 'Next-generation Node.js & TypeScript ORM.' },
      { title: 'Jenkins', url: 'https://jenkins.io', desc: 'Open source automation & CI/CD server.' },
      { title: 'Jest', url: 'https://jestjs.io', desc: 'Delightful JavaScript testing framework.' },
    ];
    const renderRes = (q) => {
      const list = q ? sites.filter((s) => (s.title + s.url + s.desc).toLowerCase().includes(q.toLowerCase())) : sites.slice(0, 6);
      viewport.querySelector('#g-results').innerHTML = list.map((s) => `
        <div>
          <a href="#" class="g-res-link" data-url="${s.url}" style="color:#1A0DAB;font-size:16px;text-decoration:none;font-weight:500;">${s.title}</a>
          <div style="color:#006621;font-size:12px;">${s.url}</div>
          <div style="color:#4D5156;font-size:13px;">${s.desc}</div>
        </div>
      `).join('');
      viewport.querySelectorAll('.g-res-link').forEach((a) => {
        a.addEventListener('click', (e) => { e.preventDefault(); onNavigate(a.dataset.url); });
      });
    };
    viewport.querySelector('#g-search-inp').addEventListener('input', (e) => renderRes(e.target.value));
    renderRes('');
    return;
  }

  if (service === 'aws') {
    viewport.innerHTML = `
      <div class="portal-page" style="background:#F2F3F3;">
        <div class="portal-header" style="background:#232F3E;color:#fff;padding:14px 18px;border-radius:8px;">
          <div><strong>AWS Management Console</strong> — EC2</div>
          <button class="portal-btn" id="aws-launch" style="background:#FF9900;color:#111;font-weight:700;">Launch EC2 Instance</button>
        </div>
        <div class="portal-card">
          <h3>Running Instances</h3>
          <table class="portal-table">
            <thead><tr><th>Instance ID</th><th>Name</th><th>Public IPv4</th><th>State</th><th>Security Group Ports</th></tr></thead>
            <tbody id="aws-body"></tbody>
          </table>
        </div>
      </div>
    `;
    const refresh = () => {
      viewport.querySelector('#aws-body').innerHTML = cloudState.awsInstances.length
        ? cloudState.awsInstances.map((i) => `<tr><td>${i.id}</td><td>${i.name}</td><td>${i.ip}</td><td style="color:#16A34A;font-weight:600;">${i.status}</td><td>${i.sgPorts.join(', ')}</td></tr>`).join('')
        : '<tr><td colspan="5" style="color:#6B7280;">No EC2 instances running</td></tr>';
    };
    viewport.querySelector('#aws-launch').addEventListener('click', () => {
      cloudState.awsInstances.push({
        id: 'i-' + Math.random().toString(16).slice(2, 10),
        name: `ubuntu-ec2-${cloudState.awsInstances.length + 1}`,
        ip: `54.182.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 200)}`,
        status: 'running',
        sgPorts: [22, 80, 443],
      });
      achiveEngine.emitEvent('ec2_launch');
      refresh();
    });
    refresh();
    return;
  }

  if (service === 'godaddy') {
    viewport.innerHTML = `
      <div class="portal-page">
        <div class="portal-header">
          <div><h2 style="font-size:18px;">GoDaddy — Domain &amp; DNS Manager</h2></div>
        </div>
        <div class="portal-card">
          <h3>Register &amp; Connect Domain</h3>
          <div class="portal-form-row">
            <input class="portal-input" id="gd-domain" placeholder="e.g. mystartup.com" value="mystartup.com" style="width:200px;" />
            <input class="portal-input" id="gd-ip" placeholder="Target IPv4" value="${networkStack.wanIp}" style="width:150px;" />
            <button class="portal-btn" id="gd-buy" style="background:#00A4A6;">Buy &amp; Connect DNS</button>
          </div>
          <table class="portal-table" style="margin-top:12px;">
            <thead><tr><th>Domain</th><th>A-Record IPv4</th><th>Status</th></tr></thead>
            <tbody id="gd-body"></tbody>
          </table>
        </div>
      </div>
    `;
    const refresh = () => {
      viewport.querySelector('#gd-body').innerHTML = cloudState.godaddyDomains.length
        ? cloudState.godaddyDomains.map((d) => `<tr><td>${d.domain}</td><td>${d.ip}</td><td style="color:#16A34A;">Active</td></tr>`).join('')
        : '<tr><td colspan="3" style="color:#6B7280;">No domains registered</td></tr>';
    };
    viewport.querySelector('#gd-buy').addEventListener('click', () => {
      const domain = viewport.querySelector('#gd-domain').value.trim().toLowerCase();
      const ip = viewport.querySelector('#gd-ip').value.trim();
      if (domain && ip) {
        cloudState.godaddyDomains.push({ domain, ip });
        networkStack.ddnsRecords[domain] = ip;
        networkStack.notify();
        achiveEngine.emitEvent('godaddy_record');
        refresh();
      }
    });
    refresh();
    return;
  }

  if (service === 'vercel' || service === 'render') {
    const isVercel = service === 'vercel';
    const repos = [...gitEngine.githubRepos.values()];
    const deploys = isVercel ? cloudState.vercelDeploys : cloudState.renderDeploys;
    viewport.innerHTML = `
      <div class="portal-page" style="background:#0A0A0A;color:#EDEDED;">
        <div class="portal-header" style="border-color:#27272A;">
          <h2 style="font-size:18px;">${isVercel ? 'Vercel' : 'Render'} — Deployments</h2>
        </div>
        <div class="portal-card" style="background:#141414;border-color:#27272A;color:#EDEDED;">
          <h3 style="color:#fff;">Import GitHub Repository</h3>
          <div class="portal-form-row">
            <select id="dep-repo" class="portal-select" style="background:#1F1F23;color:#fff;border-color:#3F3F46;">
              ${repos.length ? repos.map((r) => `<option value="${r.name}">${r.owner}/${r.name}</option>`).join('') : '<option value="myapp">ubuntu-dev/myapp</option>'}
            </select>
            <button class="portal-btn" id="dep-btn" style="background:#fff;color:#000;font-weight:600;">Deploy</button>
          </div>
          <div id="dep-list" style="margin-top:14px;display:flex;flex-direction:column;gap:8px;"></div>
        </div>
      </div>
    `;
    const refresh = () => {
      viewport.querySelector('#dep-list').innerHTML = deploys.map((d) => `
        <div style="background:#1F1F23;padding:10px;border-radius:6px;font-size:13px;display:flex;justify-content:space-between;">
          <span><strong>${d.repo}</strong> → ${d.url}</span>
          <span style="color:#4ADE80;">${d.status}</span>
        </div>
      `).join('') || '<div style="color:#71717A;font-size:12.5px;">No deployments yet.</div>';
    };
    viewport.querySelector('#dep-btn').addEventListener('click', () => {
      const repo = viewport.querySelector('#dep-repo').value;
      const url = isVercel ? `https://${repo}.vercel.app` : `https://${repo}.onrender.com`;
      deploys.push({ repo, url, status: 'Ready' });
      achiveEngine.emitEvent(isVercel ? 'vercel_deploy' : 'render_deploy');
      refresh();
    });
    refresh();
    return;
  }

  // Generic developer/cloud/database portals (GCP, Cloudflare, OpenAI, ImageKit, Resend, Upstash, MongoDB, Neon, Prisma, Jenkins, Jest)
  const infoMap = {
    gcp: { title: 'Google Cloud Console', sub: 'Compute Engine & Cloud Run', detail: 'Project: ubuntu-selfhost-lab | Region: us-central1' },
    cloudflare: { title: 'Cloudflare Dashboard', sub: 'DNS Proxy & SSL/TLS', detail: 'SSL Mode: Full (Strict) | DDoS Protection: Active' },
    openai: { title: 'OpenAI API Platform', sub: 'API Keys', detail: `OPENAI_API_KEY=${cloudState.apiKeys.openai}` },
    imagekit: { title: 'ImageKit.io', sub: 'Media CDN & Optimization', detail: `IMAGEKIT_PUBLIC_KEY=${cloudState.apiKeys.imagekit}` },
    resend: { title: 'Resend', sub: 'Email API for Developers', detail: `RESEND_API_KEY=${cloudState.apiKeys.resend}` },
    upstash: { title: 'Upstash', sub: 'Serverless Redis', detail: `UPSTASH_REDIS_REST_URL=${cloudState.apiKeys.upstashUrl}\nUPSTASH_REDIS_REST_TOKEN=${cloudState.apiKeys.upstashToken}` },
    mongodb: { title: 'MongoDB Atlas', sub: 'Cluster0 (M0 Sandbox)', detail: `MONGODB_URI=${cloudState.apiKeys.mongoUri}` },
    neon: { title: 'Neon Serverless Postgres', sub: 'Database Connection', detail: `DATABASE_URL=${cloudState.apiKeys.neonUri}` },
    prisma: { title: 'Prisma ORM', sub: 'Schema & Migrations', detail: 'Run `npx prisma generate` or `npx prisma migrate dev` in Terminal.' },
    jenkins: { title: 'Jenkins CI/CD', sub: 'Build Pipelines', detail: `Latest Build: #${cloudState.jenkinsBuilds[0].id} (${cloudState.jenkinsBuilds[0].job}) — ${cloudState.jenkinsBuilds[0].status}` },
    jest: { title: 'Jest Testing Framework', sub: 'Unit & Integration Tests', detail: 'Run `npx jest` or `npm test` in Terminal.' },
  };
  if (service === 'upstash') achiveEngine.emitEvent('upstash_visit');
  if (service === 'imagekit') achiveEngine.emitEvent('imagekit_visit');
  if (service === 'resend') achiveEngine.emitEvent('resend_visit');

  const info = infoMap[service] || { title: service, sub: 'Web Portal', detail: 'Connected' };
  viewport.innerHTML = `
    <div class="portal-page" style="background:#111827;color:#F9FAFB;">
      <div class="portal-header" style="border-color:#374151;">
        <div><h2 style="font-size:18px;">${info.title}</h2><div style="font-size:12px;color:#9CA3AF;">${info.sub}</div></div>
      </div>
      <div class="portal-card" style="background:#1F2937;border-color:#374151;color:#E5E7EB;">
        <pre style="font-family:var(--font-mono);font-size:12.5px;white-space:pre-wrap;">${info.detail}</pre>
      </div>
    </div>
  `;
}
