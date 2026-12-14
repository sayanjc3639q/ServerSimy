// Client-side Search Index for Firefox Google Search & Omnibox

export const SEARCH_INDEX = [
  // Cloud & Deploy Portals
  { title: 'GitHub', url: 'https://github.com', cat: 'Cloud & Deploy', snippet: 'Code hosting, Git repositories, branches, Issues, and Pull Requests.', tags: 'git github repo push clone gh' },
  { title: 'Vercel', url: 'https://vercel.com', cat: 'Cloud & Deploy', snippet: 'Deploy frontend and Node.js repositories from GitHub.', tags: 'vercel deploy frontend nextjs' },
  { title: 'Render Dashboard', url: 'https://dashboard.render.com', cat: 'Cloud & Deploy', snippet: 'Cloud application hosting for Node.js web services and APIs.', tags: 'render deploy backend api node' },
  { title: 'AWS Management Console', url: 'https://console.aws.amazon.com', cat: 'Cloud & Deploy', snippet: 'Launch EC2 instances, configure Security Groups, and host S3 buckets.', tags: 'aws ec2 s3 cloud ssh' },
  { title: 'Cloudflare Dashboard', url: 'https://dash.cloudflare.com', cat: 'Cloud & Deploy', snippet: 'DNS proxy, DDoS protection, and SSL/TLS.', tags: 'cloudflare dns ssl cdn' },
  { title: 'GoDaddy DNS Manager', url: 'https://dcc.godaddy.com', cat: 'Cloud & Deploy', snippet: 'Register domains and configure A, CNAME, TXT, and MX DNS records.', tags: 'godaddy domain dns a record cname' },
  { title: 'Home Router Admin (192.168.1.1)', url: 'http://192.168.1.1', cat: 'Cloud & Deploy', snippet: 'Configure DHCP static IP reservations and NAT Port Forwarding.', tags: 'router nat port forward 192.168.1.1' },
  { title: 'DDNS Portal (ddns.local)', url: 'http://ddns.local', cat: 'Cloud & Deploy', snippet: 'Dynamic DNS A-record management.', tags: 'ddns dns local' },

  // APIs & DB
  { title: 'Upstash Console', url: 'https://console.upstash.com', cat: 'APIs & DB', snippet: 'Serverless Redis database URL and REST token.', tags: 'upstash redis cache database' },
  { title: 'ImageKit.io', url: 'https://imagekit.io', cat: 'APIs & DB', snippet: 'Image & media CDN endpoint and API keys.', tags: 'imagekit media cdn upload' },
  { title: 'Resend', url: 'https://resend.com', cat: 'APIs & DB', snippet: 'Email API for developers, API keys, and domain verification.', tags: 'resend email api smtp' },
  { title: 'MongoDB Atlas', url: 'https://cloud.mongodb.com', cat: 'APIs & DB', snippet: 'Managed MongoDB clusters and connection strings.', tags: 'mongodb atlas nosql database' },
  { title: 'Neon Postgres', url: 'https://neon.tech', cat: 'APIs & DB', snippet: 'Serverless Postgres database connection strings.', tags: 'neon postgres sql database' },

  // Dev Tools
  { title: 'ExplainShell', url: 'https://explainshell.com', cat: 'Dev Tools', snippet: 'Paste any Linux command to see a breakdown of every flag and argument.', tags: 'explainshell linux bash command chmod ss ufw nginx' },
  { title: 'DNS Checker', url: 'https://dnschecker.org', cat: 'Dev Tools', snippet: 'Check live A, CNAME, TXT, and MX DNS propagation.', tags: 'dns checker dig nslookup propagation' },

  // Docs & Q&A
  { title: 'Stack Overflow: Fix CORS policy blocked in Express', url: 'https://stackoverflow.com/questions/cors-express', cat: 'Learn & Q&A', snippet: 'Access to fetch has been blocked by CORS policy. Install cors middleware and call app.use(cors()).', tags: 'cors error express fetch blocked' },
  { title: 'Stack Overflow: 502 Bad Gateway Nginx + Node.js', url: 'https://stackoverflow.com/questions/502-bad-gateway', cat: 'Learn & Q&A', snippet: '502 Bad Gateway means Nginx cannot reach proxy_pass http://127.0.0.1:3000. Check pm2 list and ss -tulnp.', tags: '502 bad gateway nginx node pm2' },
  { title: 'Stack Overflow: EADDRINUSE port 3000 already in use', url: 'https://stackoverflow.com/questions/eaddrinuse', cat: 'Learn & Q&A', snippet: 'Find the process with ss -tulnp and stop it with sudo fuser -k 3000/tcp or pm2 delete.', tags: 'eaddrinuse port 3000 kill fuser' },
  { title: 'Stack Overflow: SSH Permissions 0644 for key.pem are too open', url: 'https://stackoverflow.com/questions/ssh-chmod-400', cat: 'Learn & Q&A', snippet: 'Run chmod 400 ~/Downloads/key.pem before connecting with ssh -i.', tags: 'ssh pem permission 0644 chmod 400' },
  { title: 'MDN Web Docs: HTTP Status Codes', url: 'https://developer.mozilla.org/http-status', cat: 'Docs', snippet: 'Reference for 200 OK, 201 Created, 400 Bad Request, 403 Forbidden, 404 Not Found, 502 Bad Gateway.', tags: 'mdn http status 200 201 400 403 404 500 502' },
  { title: 'Express.js Documentation', url: 'https://expressjs.com', cat: 'Docs', snippet: 'Fast, unopinionated, minimalist web framework for Node.js.', tags: 'express nodejs server app.get' },
  { title: 'npm Registry', url: 'https://npmjs.com', cat: 'Docs', snippet: 'Search and install Node.js packages with npm install.', tags: 'npm install express cors dotenv resend' },
];

export const COMMAND_ANSWERS = {
  'ss -tulnp': 'Lists all listening TCP/UDP sockets with process names and PIDs.',
  'chmod 400': 'Sets read-only permission for the owner (required for SSH .pem keys).',
  'ufw allow 80': 'Opens TCP port 80 in Ubuntu UFW firewall for HTTP traffic.',
  'sudo nginx -t': 'Tests Nginx configuration syntax before reloading.',
};

export const HTTP_ANSWERS = {
  '200': '200 OK — The request succeeded.',
  '201': '201 Created — A new resource was created.',
  '400': '400 Bad Request — The server could not understand the request.',
  '403': '403 Forbidden — Server understood the request but refuses to authorize it.',
  '404': '404 Not Found — The requested resource could not be found.',
  '502': '502 Bad Gateway — Nginx/proxy received an invalid response from the upstream Node.js server.',
};
