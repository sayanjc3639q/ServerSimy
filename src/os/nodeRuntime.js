import { vfs } from './vfs.js';

export function parseNodeApp(entryPath) {
  const code = vfs.readFile(entryPath);
  if (code === null) {
    return { ok: false, error: `Error: Cannot find module '${entryPath}'` };
  }

  const dir = entryPath.split('/').slice(0, -1).join('/') || '/';

  // Check if express is imported/required and whether node_modules/express exists
  const usesExpress = /(?:require\s*\(\s*['"]express['"]\s*\)|from\s+['"]express['"])/.test(code);
  if (usesExpress) {
    const hasExpress = vfs.exists(`${dir}/node_modules/express`);
    if (!hasExpress) {
      return {
        ok: false,
        error: `Error: Cannot find module 'express'\nRequire stack:\n- ${entryPath}\nRun 'npm install express' first.`,
      };
    }
  }

  // Detect PORT
  let port = 3000;
  const portVarMatch = code.match(/(?:const|let|var)\s+PORT\s*=\s*(?:process\.env\.PORT\s*\|\|\s*)?(\d+)/);
  if (portVarMatch) {
    port = parseInt(portVarMatch[1], 10);
  } else {
    const listenPortMatch = code.match(/\.listen\s*\(\s*(\d+)/);
    if (listenPortMatch) port = parseInt(listenPortMatch[1], 10);
  }

  // Detect HOST
  let host = '0.0.0.0';
  const hostVarMatch = code.match(/(?:const|let|var)\s+HOST\s*=\s*['"]([^'"]+)['"]/);
  if (hostVarMatch) {
    host = hostVarMatch[1];
  } else {
    const listenHostMatch = code.match(/\.listen\s*\(\s*[^,]+,\s*['"]([^'"]+)['"]/);
    if (listenHostMatch) host = listenHostMatch[1];
  }

  // Detect static directory
  let staticDir = null;
  const staticMatch = code.match(/express\.static\s*\(\s*(?:path\.join\s*\(\s*__dirname\s*,\s*)?['"]([^'"]+)['"]/);
  if (staticMatch) {
    staticDir = vfs.normalizePath(staticMatch[1], dir);
  }

  // Parse app.get(...) routes
  const routes = [];
  const routeRegex = /app\.get\s*\(\s*['"]([^'"]+)['"]\s*,\s*(?:\([^)]*\)|[a-zA-Z0-9_]+)\s*=>\s*\{([\s\S]*?)\}\s*\)/g;
  let m;
  while ((m = routeRegex.exec(code)) !== null) {
    routes.push({ path: m[1], body: m[2] });
  }

  return {
    ok: true,
    entryPath,
    dir,
    port,
    host,
    staticDir,
    routes,
    code,
  };
}

export function handleNodeRequest(appMeta, reqPath = '/') {
  const cleanPath = reqPath.split('?')[0] || '/';

  // 1. Check explicit routes
  const route = appMeta.routes.find((r) => r.path === cleanPath);
  if (route) {
    const body = route.body;
    const jsonMatch = body.match(/res\.json\s*\(\s*(\{[\s\S]*?\})\s*\)/);
    if (jsonMatch) {
      return {
        status: 200,
        contentType: 'application/json',
        body: jsonMatch[1],
      };
    }

    const sendFileMatch = body.match(/res\.sendFile\s*\(\s*(?:path\.join\s*\(\s*__dirname\s*,\s*)?['"]([^'"]+)['"]/);
    if (sendFileMatch) {
      const target = vfs.normalizePath(sendFileMatch[1], appMeta.dir);
      const html = vfs.readFile(target);
      if (html !== null) {
        return { status: 200, contentType: 'text/html', body: html };
      }
      return { status: 404, contentType: 'text/plain', body: `ENOENT: no such file or directory '${target}'` };
    }

    const sendMatch = body.match(/res\.send\s*\(\s*(['"`])([\s\S]*?)\1\s*\)/);
    if (sendMatch) {
      return { status: 200, contentType: 'text/html', body: sendMatch[2] };
    }

    return { status: 200, contentType: 'text/plain', body: 'OK' };
  }

  // 2. Check static directory
  if (appMeta.staticDir) {
    const rel = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
    const filePath = `${appMeta.staticDir}/${rel}`;
    const content = vfs.readFile(filePath);
    if (content !== null) {
      const ct = filePath.endsWith('.json')
        ? 'application/json'
        : filePath.endsWith('.css')
        ? 'text/css'
        : 'text/html';
      return { status: 200, contentType: ct, body: content };
    }
  }

  // 3. Fallback if raw http.createServer
  if (/http\.createServer/.test(appMeta.code)) {
    const endMatch = appMeta.code.match(/res\.end\s*\(\s*(['"`])([\s\S]*?)\1\s*\)/);
    if (endMatch) {
      return { status: 200, contentType: 'text/html', body: endMatch[2] };
    }
  }

  return {
    status: 404,
    contentType: 'text/html',
    body: `<pre>Cannot GET ${cleanPath}</pre>`,
  };
}
