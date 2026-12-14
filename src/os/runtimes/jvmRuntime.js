import { vfs } from '../vfs.js';

export function compileJava(srcPath) {
  const code = vfs.readFile(srcPath);
  if (code === null) {
    return { ok: false, error: `error: file not found: ${srcPath}` };
  }
  const fileName = srcPath.split('/').pop().replace(/\.java$/, '');
  const classMatch = code.match(/public\s+class\s+([A-Za-z0-9_]+)/);
  if (classMatch && classMatch[1] !== fileName) {
    return { ok: false, error: `${srcPath}:1: error: class ${classMatch[1]} is public, should be declared in a file named ${classMatch[1]}.java` };
  }
  if (!/static\s+void\s+main\s*\(/.test(code)) {
    return { ok: false, error: `${srcPath}: error: Main method not found in class ${fileName}` };
  }
  const classPath = srcPath.replace(/\.java$/, '.class');
  vfs.writeFile(classPath, JSON.stringify({ __jvm: true, className: fileName, code }), '-rw-r--r--');
  return { ok: true, classPath };
}

export function runJavaClass(classPath) {
  const raw = vfs.readFile(classPath);
  if (!raw) return { ok: false, error: `Error: Could not find or load main class ${classPath}` };
  let meta;
  try {
    meta = JSON.parse(raw);
  } catch (_) {
    return { ok: false, error: `Error: Invalid class file` };
  }
  const code = meta.code || '';
  const outputs = [];
  const printRe = /System\.out\.print(ln)?\s*\(\s*"([^"]*)"\s*\)/g;
  let m;
  while ((m = printRe.exec(code)) !== null) {
    outputs.push(m[2] + (m[1] ? '\n' : ''));
  }
  return { ok: true, output: outputs.join('') };
}
