# Ubuntu 24.04 LTS — Node.js Self-Hosting Sandbox

A client-side **Ubuntu 24.04 LTS Desktop OS Replica** for practicing end-to-end Node.js self-hosting over Ethernet and a home Internet Router—without any in-app hints or pre-written application code.

---

## 1. Overview & Architecture Diagram

```text
External Client (Public Internet)
       │
       ▼  DNS Lookup (mysite.ddns.net -> 103.42.88.14)
Home Router WAN (103.42.88.14)
       │
       ▼  NAT Port Forwarding (External :80 -> 192.168.1.50:80)
Ethernet Cable (eth0: 192.168.1.50)
       │
       ▼  UFW Firewall (ALLOW 80/tcp, 22/tcp)
Nginx Reverse Proxy (0.0.0.0:80)
       │
       ▼  proxy_pass http://127.0.0.1:3000
Node.js / Express (127.0.0.1:3000, managed by PM2)
```

---

## 2. Pre-Lab Environment Specs

| Parameter | Value |
| :--- | :--- |
| **OS** | Ubuntu 24.04.1 LTS (`ubuntu@linux-pc`) |
| **Interface** | `eth0` |
| **Local LAN IP** | `192.168.1.50/24` |
| **MAC Address** | `B4:2E:99:1A:4C:08` |
| **Gateway (Router)** | `192.168.1.1` |
| **Public WAN IP** | `103.42.88.14` |
| **Router Admin Portal** | `http://192.168.1.1` |
| **DDNS Portal** | `http://ddns.local` |

---

## 3. Step-by-Step Practical Hosting Guide

### Phase 1: Hardware & Network Discovery
1. Open **Terminal** from the left Ubuntu Dock.
2. Inspect your network interfaces and confirm `eth0` has `192.168.1.50`:
   ```bash
   ip a
   ```
3. Verify connectivity to your home router:
   ```bash
   ping 192.168.1.1
   ```
**Why:** Before hosting any service, you must confirm the physical Ethernet link is up and the host has a valid LAN IP and gateway reachability.

---

### Phase 2: Writing Your Node.js Website in VS Code
1. Create your project directory and initialize `package.json`:
   ```bash
   mkdir -p ~/projects/myapp
   cd ~/projects/myapp
   npm init -y
   npm install express
   ```
2. Open the folder in VS Code:
   ```bash
   code ~/projects/myapp
   ```
3. Create `server.js` in `/home/ubuntu/projects/myapp/server.js`:
   ```js
   const express = require('express');
   const path = require('path');

   const app = express();
   const PORT = 3000;
   const HOST = '127.0.0.1';

   app.use(express.static(path.join(__dirname, 'public')));

   app.get('/api/status', (req, res) => {
     res.json({ status: 'online', host: 'ubuntu-24.04' });
   });

   app.listen(PORT, HOST, () => {
     console.log(`Server running at http://${HOST}:${PORT}`);
   });
   ```
4. Create `public/index.html` in `/home/ubuntu/projects/myapp/public/index.html`:
   ```html
   <!DOCTYPE html>
   <html>
   <head><title>My Self-Hosted Site</title></head>
   <body>
     <h1>Hello from Ubuntu 24.04!</h1>
     <p>Served via Nginx + PM2 + Node.js</p>
   </body>
   </html>
   ```
**Why:** Binding Node.js to `127.0.0.1` keeps the app private on loopback so only Nginx (the reverse proxy) can talk to it, rather than exposing port `3000` directly on `0.0.0.0`.

---

### Phase 3: Running & Managing the Backend with PM2
1. Test foreground execution first:
   ```bash
   node server.js
   ```
   Press `Ctrl+C` to stop it.
2. Start it as a managed background daemon with PM2:
   ```bash
   pm2 start server.js --name myapp
   pm2 list
   ```
3. Verify the listening socket and test locally:
   ```bash
   ss -tulnp
   curl http://localhost:3000
   ```
**Why:** `node server.js` exits when your terminal closes. PM2 keeps your Node.js process alive in the background.

---

### Phase 4: Configuring Nginx as a Reverse Proxy
1. In VS Code or Terminal, create `/etc/nginx/sites-available/myapp`:
   ```nginx
   server {
       listen 80;
       server_name mysite.ddns.net _;

       location / {
           proxy_pass http://127.0.0.1:3000;
       }
   }
   ```
2. Enable the site by symlinking into `sites-enabled`:
   ```bash
   sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/myapp
   ```
3. Test syntax and start Nginx:
   ```bash
   sudo nginx -t
   sudo systemctl start nginx
   ```
**Why:** Standard HTTP traffic arrives on port `80`. Nginx listens on `0.0.0.0:80` and forwards requests to your internal Node.js app on `127.0.0.1:3000`.

---

### Phase 5: Securing Ubuntu with UFW Firewall
1. Allow SSH and HTTP, then enable UFW:
   ```bash
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw enable
   sudo ufw status
   ```
**Why:** Enabling UFW blocks all unsolicited inbound traffic by default. Explicitly allowing `80/tcp` permits web traffic while keeping port `3000` closed to the LAN/WAN.

---

### Phase 6: Router Configuration (`http://192.168.1.1`)
1. Open **Web Browser** and visit `http://192.168.1.1`.
2. Under **DHCP Static IP Reservations**, bind MAC `B4:2E:99:1A:4C:08` to `192.168.1.50`.
3. Under **NAT Port Forwarding**, add a rule:
   - **External Port:** `80`
   - **Internal IP:** `192.168.1.50`
   - **Internal Port:** `80`
   - **Protocol:** `TCP`
**Why:** Your router's WAN IP (`103.42.88.14`) receives public traffic. NAT Port Forwarding tells the router which LAN device (`192.168.1.50`) should receive port `80` packets.

---

### Phase 7: Dynamic DNS (`http://ddns.local`)
1. In **Web Browser**, visit `http://ddns.local`.
2. Add an A-Record:
   - **Hostname:** `mysite.ddns.net`
   - **IPv4 Address:** `103.42.88.14`
3. Verify DNS resolution in Terminal:
   ```bash
   dig mysite.ddns.net
   ```
**Why:** DNS translates human-readable domain names into your router's public WAN IP.

---

### Phase 8: Live Public Verification & Failure Drills
1. Visit `http://mysite.ddns.net` in **Web Browser** to see your live site.
2. Open **Server & Network Monitor** from the dock and test real-world failure modes:
   - **Unplug Ethernet (`eth0`):** Observe `ERR_ADDRESS_UNREACHABLE` / `ERR_CONNECTION_TIMED_OUT`.
   - **Enable ISP CGNAT:** Observe inbound WAN traffic timing out at the ISP layer.
   - **Run `sudo ufw deny 80/tcp`:** Observe UFW dropping inbound port `80` packets.

---

## 4. Command Reference & Troubleshooting Matrix

| Symptom / Error | Likely Root Cause | Diagnostic Command |
| :--- | :--- | :--- |
| `DNS_PROBE_FINISHED_NXDOMAIN` | Domain A-record not configured in `ddns.local` | `dig mysite.ddns.net` |
| `ERR_CONNECTION_TIMED_OUT` | ISP CGNAT active, UFW blocking port 80, or `eth0` unplugged | `sudo ufw status`, `ip a` |
| `ERR_CONNECTION_REFUSED` | No NAT Port Forward on router, or Nginx/Node not listening | `ss -tulnp` |
| `502 Bad Gateway` | Nginx is running, but Node.js (`127.0.0.1:3000`) is stopped | `pm2 list`, `cat /var/log/nginx/error.log` |
| `ERR_ADDRESS_UNREACHABLE` | Physical Ethernet cable (`eth0`) is unplugged | `ip a`, `ping 192.168.1.1` |

---

## 5. Desktop, `sudo`, Disks & Git/GitHub Reference

- **Default `sudo` Password:** `ubuntu` (cached for 5 minutes; use `sudo -k` to clear cache, `sudo -i` to open a root shell).
- **Workspaces:** Click **Activities** (or `Ctrl+Alt+ArrowLeft` / `Ctrl+Alt+ArrowRight`) to switch between Workspaces 1–4.
- **Show Applications:** Click the 9-dot icon at the bottom of the dock to search and launch **Disks**, **GParted**, **System Monitor**, **Power Statistics**, **Text Editor**, **Calculator**, **Logs**, and **Settings**.
- **Git & GitHub CLI (`gh`):**
  ```bash
  gh auth login
  gh repo create myapp --public
  git init
  git add .
  git commit -m "Initial commit"
  git remote add origin https://github.com/ubuntu-dev/myapp.git
  git push -u origin main
  ```
  Visit `https://github.com` in **Firefox** to view your pushed repositories, files, and commits.

---

## 6. Multi-Simulation Lab Guides (`/docs/`)
- [Sim 1: Linux Commands & System Admin](docs/01-linux-commands.md)
- [Sim 2: Website & API Connect](docs/02-website-api-connect.md)
- [Sim 3: Web Deploy (GitHub + Vercel + Render + Upstash)](docs/03-web-deploy-vercel-render-upstash.md)
- [Sim 4: Cloud Deploy (AWS EC2 & S3)](docs/04-cloud-deploy-aws.md)
- [Sim 5: Domain Connect (GoDaddy + SSL/TLS)](docs/05-domain-connect-godaddy.md)

---

## 7. Runtimes: GCC (C/C++), OpenJDK (JVM) & NVM
- **GCC / G++:** `sudo apt install gcc` → `gcc hello.c -o hello` → `./hello`
- **Java (JVM):** `sudo apt install default-jdk` → `javac Main.java` → `java Main`
- **NVM (Node.js):** `nvm install 24` → `nvm use 24` → `node -v`
