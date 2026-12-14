# Sim 3: Web Deploy (GitHub + Vercel + Render + Upstash)

Switch to **Sim 3: Web Deploy** in the top-right System Menu.

## Workflow
1. Authenticate and create a repo:
   ```bash
   gh auth login
   gh repo create myapp --public
   ```
2. Initialize Git and push:
   ```bash
   git init && git add . && git commit -m "Initial commit"
   git remote add origin https://github.com/ubuntu-dev/myapp.git
   git push -u origin main
   ```
3. Open **Firefox** and visit `https://github.com`, `https://vercel.com`, or `https://render.com` to deploy your repository.
