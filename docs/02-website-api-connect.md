# Sim 2: Website & API Connect (Frontend + Backend + Upstash)

Switch to **Sim 2: Website & API Connect** in the top-right System Menu.

## Workflow
1. Create a Node.js backend in `~/projects/api`:
   ```bash
   mkdir -p ~/projects/api && cd ~/projects/api
   npm init -y && npm install express cors @upstash/redis
   ```
2. Write `server.js` in VS Code and run `node server.js` or `pm2 start server.js`.
3. Test endpoints using the **API Client** app in the dock or `curl http://localhost:3000/api/status`.
4. Visit `https://console.upstash.com` in Firefox to view your Redis REST credentials.
