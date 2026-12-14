import { networkStack } from '../networkStack.js';
import { vfs } from '../vfs.js';

export function handleNetCommand(cmd, rest, ctx) {
  const { cwd, printLine } = ctx;

  switch (cmd) {
    case 'netstat':
      printLine('Proto Recv-Q Send-Q Local Address           Foreign Address         State');
      if (networkStack.nginx.running) printLine('tcp        0      0 0.0.0.0:80              0.0.0.0:*               LISTEN');
      for (const p of networkStack.nodeProcesses.filter((x) => x.status === 'online')) {
        printLine(`tcp        0      0 ${p.host}:${p.port}           0.0.0.0:*               LISTEN`);
      }
      return true;
    case 'traceroute': {
      const host = rest[0] || '8.8.8.8';
      if (!networkStack.ethConnected) { printLine('connect: Network is unreachable', 'err'); return true; }
      printLine(`traceroute to ${host}, 30 hops max\n 1  192.168.1.1  0.45 ms\n 2  ${host}  12.4 ms`);
      return true;
    }
    case 'arp':
      printLine(`? (${networkStack.gatewayIp}) at 00:1a:2b:3c:4d:5e [ether] on eth0`);
      return true;
    case 'nc':
    case 'netcat': {
      const host = rest.find((a) => !a.startsWith('-'));
      const port = parseInt(rest[rest.length - 1], 10);
      if (host && port) {
        const res = networkStack.resolveUrl(`http://${host}:${port}`);
        printLine(res.ok ? `Connection to ${host} ${port} port [tcp/*] succeeded!` : `nc: connect to ${host} port ${port} failed`, res.ok ? 'ok' : 'err');
      }
      return true;
    }
    case 'wget': {
      const url = rest.find((a) => !a.startsWith('-'));
      if (!url) return true;
      const res = networkStack.resolveUrl(url);
      if (!res.ok) { printLine(`wget: ${res.message}`, 'err'); return true; }
      const fname = url.split('/').pop() || 'index.html';
      vfs.writeFile(vfs.normalizePath(fname, cwd), res.body || '');
      printLine(`Saving to: '${fname}'\n'${fname}' saved`, 'ok');
      return true;
    }
    case 'host': {
      const dom = rest[0];
      const ip = dom ? networkStack.ddnsRecords[dom.toLowerCase()] : null;
      printLine(ip ? `${dom} has address ${ip}` : `Host ${dom} not found: 3(NXDOMAIN)`);
      return true;
    }
    case 'nmcli':
      printLine(`eth0: ${networkStack.ethConnected ? 'connected to Wired connection 1' : 'disconnected'}`);
      return true;
    case 'ssh-keygen': {
      vfs.mkdir('/home/ubuntu/.ssh', true);
      vfs.writeFile('/home/ubuntu/.ssh/id_rsa', '-----BEGIN OPENSSH PRIVATE KEY-----\nSIMULATED_KEY\n-----END OPENSSH PRIVATE KEY-----\n');
      vfs.writeFile('/home/ubuntu/.ssh/id_rsa.pub', 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAISIMULATED ubuntu@linux-pc\n');
      printLine('Your identification has been saved in /home/ubuntu/.ssh/id_rsa\nYour public key has been saved in /home/ubuntu/.ssh/id_rsa.pub', 'ok');
      return true;
    }
    case 'scp':
    case 'rsync':
      printLine(`${cmd}: transfer completed (100%)`, 'ok');
      return true;
    default:
      return false;
  }
}
