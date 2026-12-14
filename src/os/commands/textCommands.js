import { vfs } from '../vfs.js';

export function handleTextCommand(cmd, rest, ctx) {
  const { cwd, printLine, stdin } = ctx;

  const getLines = (fileArg) => {
    if (stdin !== null && stdin !== undefined) return stdin.split('\n');
    if (!fileArg) return null;
    const txt = vfs.readFile(vfs.normalizePath(fileArg, cwd));
    return txt !== null ? txt.split('\n') : null;
  };

  switch (cmd) {
    case 'tac': {
      const lines = getLines(rest[0]);
      if (lines) printLine([...lines].reverse().join('\n'));
      return true;
    }
    case 'nl': {
      const lines = getLines(rest[0]);
      if (lines) printLine(lines.map((l, i) => `${String(i + 1).padStart(6)}  ${l}`).join('\n'));
      return true;
    }
    case 'rev': {
      const lines = getLines(rest[0]);
      if (lines) printLine(lines.map((l) => l.split('').reverse().join('')).join('\n'));
      return true;
    }
    case 'sort': {
      const file = rest.find((a) => !a.startsWith('-'));
      const lines = getLines(file);
      if (!lines) return true;
      let out = [...lines].sort();
      if (rest.includes('-r')) out.reverse();
      if (rest.includes('-u')) out = [...new Set(out)];
      printLine(out.join('\n'));
      return true;
    }
    case 'uniq': {
      const file = rest.find((a) => !a.startsWith('-'));
      const lines = getLines(file);
      if (lines) printLine([...new Set(lines)].join('\n'));
      return true;
    }
    case 'base64': {
      const decode = rest.includes('-d');
      const file = rest.find((a) => !a.startsWith('-'));
      const lines = getLines(file);
      if (lines) {
        const raw = lines.join('\n');
        try {
          printLine(decode ? atob(raw.trim()) : btoa(raw));
        } catch (_) {
          printLine('base64: invalid input', 'err');
        }
      }
      return true;
    }
    case 'diff': {
      if (rest.length >= 2) {
        const a = vfs.readFile(vfs.normalizePath(rest[0], cwd)) || '';
        const b = vfs.readFile(vfs.normalizePath(rest[1], cwd)) || '';
        if (a === b) return true;
        printLine(`--- ${rest[0]}\n+++ ${rest[1]}\n@@ -1 +1 @@\n-${a.split('\n')[0]}\n+${b.split('\n')[0]}`);
      }
      return true;
    }
    case 'printf': {
      if (rest[0]) printLine(rest[0].replace(/\\n/g, '\n'));
      return true;
    }
    default:
      return false;
  }
}
