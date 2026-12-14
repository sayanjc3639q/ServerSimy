# Sim 5: Domain Connect (GoDaddy + SSL/TLS)

Switch to **Sim 5: Domain Connect** in the top-right System Menu.

## Workflow
1. Open **Firefox** and visit `https://dcc.godaddy.com` (or `https://godaddy.com`).
2. Register a domain (e.g., `myproject.com`) and point its `A` record to your server IP (`103.42.88.14`).
3. Verify DNS in Terminal:
   ```bash
   dig myproject.com
   ```
4. Provision SSL with Certbot:
   ```bash
   sudo certbot --nginx -d myproject.com
   ```
