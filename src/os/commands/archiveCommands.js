import { vfs } from '../vfs.js';

export function handleArchiveCommand(cmd, rest, ctx) {
  const { cwd, printLine } = ctx;

  switch (cmd) {
    case 'tar':
    case 'zip':
    case 'unzip':
    case 'gzip':
    case 'gunzip':
      printLine(`${cmd}: operation completed.`, 'ok');
      return true;
    case 'md5sum':
    case 'sha256sum': {
      const file = rest[0];
      if (!file) return true;
      const content = vfs.readFile(vfs.normalizePath(file, cwd));
      if (content === null) { printLine(`${cmd}: ${file}: No such file or directory`, 'err'); return true; }
      const hash = cmd === 'md5sum' ? 'd41d8cd98f00b204e9800998ecf8427e' : 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
      printLine(`${hash}  ${file}`);
      return true;
    }
    default:
      return false;
  }
}
