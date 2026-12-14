import { vfs } from '../vfs.js';

export function compileC(srcPath, outPath) {
  const code = vfs.readFile(srcPath);
  if (code === null) {
    return { ok: false, error: `gcc: error: ${srcPath}: No such file or directory` };
  }
  if (!/main\s*\(/.test(code)) {
    return { ok: false, error: `${srcPath}: error: undefined reference to 'main'` };
  }
  const openBraces = (code.match(/\{/g) || []).length;
  const closeBraces = (code.match(/\}/g) || []).length;
  if (openBraces !== closeBraces) {
    return { ok: false, error: `${srcPath}: error: expected '}' at end of input` };
  }
  vfs.writeFile(outPath, JSON.stringify({ __elf: true, srcPath, code }), '-rwxr-xr-x');
  return { ok: true };
}

export function runElfBinary(binPath) {
  const raw = vfs.readFile(binPath);
  if (!raw) return { ok: false, error: `bash: ${binPath}: No such file or directory` };
  let meta;
  try {
    meta = JSON.parse(raw);
  } catch (_) {
    return { ok: false, error: `bash: ${binPath}: cannot execute binary file` };
  }
  const code = meta.code || '';
  const outputs = [];
  const printfRe = /(?:printf|puts)\s*\(\s*"([^"]*)"/g;
  let m;
  while ((m = printfRe.exec(code)) !== null) {
    outputs.push(m[1].replace(/\\n/g, '\n'));
  }
  const coutRe = /std::cout\s*<<\s*"([^"]*)"/g;
  while ((m = coutRe.exec(code)) !== null) {
    outputs.push(m[1].replace(/\\n/g, '\n'));
  }
  return { ok: true, output: outputs.join('') };
}
