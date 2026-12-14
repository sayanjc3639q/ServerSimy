import { vfs } from '../vfs.js';

export function handleFsCommand(cmd, rest, ctx) {
  const { cwd, printLine } = ctx;

  switch (cmd) {
    case 'rmdir': {
      const target = rest[0];
      if (!target) return true;
      const p = vfs.normalizePath(target, cwd);
      if (!vfs.rm(p, false)) printLine(`rmdir: failed to remove '${target}': Directory not empty or not found`, 'err');
      return true;
    }
    case 'tree': {
      const target = vfs.normalizePath(rest[0] || '.', cwd);
      const walk = (dir, prefix = '') => {
        const entries = vfs.readdir(dir) || [];
        entries.forEach((e, idx) => {
          const isLast = idx === entries.length - 1;
          printLine(`${prefix}${isLast ? '└── ' : '├── '}${e.name}`);
          if (e.type === 'dir') walk(e.path, prefix + (isLast ? '    ' : '│   '));
        });
      };
      printLine(target);
      walk(target);
      return true;
    }
    case 'readlink':
    case 'realpath': {
      const target = rest[0];
      if (target) printLine(vfs.resolve(vfs.normalizePath(target, cwd)));
      return true;
    }
    case 'basename': {
      if (rest[0]) printLine(rest[0].split('/').filter(Boolean).pop() || '/');
      return true;
    }
    case 'dirname': {
      if (rest[0]) {
        const parts = rest[0].split('/').filter(Boolean);
        parts.pop();
        printLine('/' + parts.join('/'));
      }
      return true;
    }
    case 'stat': {
      const target = rest[0];
      if (!target) return true;
      const p = vfs.normalizePath(target, cwd);
      const st = vfs.stat(p);
      if (!st) { printLine(`stat: cannot stat '${target}': No such file or directory`, 'err'); return true; }
      const size = st.content ? st.content.length : 4096;
      printLine(`  File: ${p}\n  Size: ${size}\tType: ${st.type}\nAccess: (${st.mode})  Uid: (${st.owner})  Gid: (${st.group})`);
      return true;
    }
    case 'file': {
      const target = rest[0];
      if (!target) return true;
      const p = vfs.normalizePath(target, cwd);
      const st = vfs.stat(p);
      if (!st) { printLine(`${target}: cannot open (No such file or directory)`, 'err'); return true; }
      if (st.type === 'dir') printLine(`${target}: directory`);
      else if (p.endsWith('.json')) printLine(`${target}: JSON data`);
      else if (p.endsWith('.js')) printLine(`${target}: JavaScript source, ASCII text`);
      else if (!st.content) printLine(`${target}: empty`);
      else printLine(`${target}: ASCII text`);
      return true;
    }
    case 'du': {
      const target = vfs.normalizePath(rest.find((a) => !a.startsWith('-')) || '.', cwd);
      printLine(`16K\t${target}`);
      return true;
    }
    case 'find': {
      const base = vfs.normalizePath(rest[0] && !rest[0].startsWith('-') ? rest[0] : '.', cwd);
      const nIdx = rest.indexOf('-name');
      const pat = nIdx !== -1 ? rest[nIdx + 1]?.replace(/\*/g, '') : '';
      const walk = (dir) => {
        for (const e of vfs.readdir(dir) || []) {
          if (!pat || e.name.includes(pat)) printLine(e.path);
          if (e.type === 'dir') walk(e.path);
        }
      };
      walk(base);
      return true;
    }
    case 'whereis':
    case 'type': {
      if (rest[0]) printLine(`${rest[0]}: /usr/bin/${rest[0]}`);
      return true;
    }
    default:
      return false;
  }
}
