export function handleSysCommand(cmd, rest, ctx) {
  const { printLine, isRootShell } = ctx;
  const user = isRootShell ? 'root' : 'ubuntu';

  switch (cmd) {
    case 'id':
      printLine(isRootShell ? 'uid=0(root) gid=0(root) groups=0(root)' : 'uid=1000(ubuntu) gid=1000(ubuntu) groups=1000(ubuntu),27(sudo)');
      return true;
    case 'groups':
      printLine(isRootShell ? 'root' : 'ubuntu sudo adm cdrom dip plugdev');
      return true;
    case 'who':
    case 'w':
      printLine(`${user}   pts/0        ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`);
      return true;
    case 'last':
      printLine(`${user}   pts/0        192.168.1.1      still logged in`);
      return true;
    case 'date':
      printLine(new Date().toString());
      return true;
    case 'cal':
      printLine('   December 2026\nSu Mo Tu We Th Fr Sa\n       1  2  3  4  5\n 6  7  8  9 10 11 12\n13 14 15 16 17 18 19\n20 21 22 23 24 25 26\n27 28 29 30 31');
      return true;
    case 'uptime':
      printLine(` ${new Date().toTimeString().slice(0, 8)} up 1:42,  1 user,  load average: 0.12, 0.08, 0.05`);
      return true;
    case 'hostnamectl':
      printLine('   Static hostname: linux-pc\n  Operating System: Ubuntu 24.04.2 LTS\n            Kernel: Linux 6.8.0-45-generic\n      Architecture: x86-64');
      return true;
    case 'timedatectl':
      printLine(`Local time: ${new Date().toLocaleString()}\nTime zone: UTC\nSystem clock synchronized: yes`);
      return true;
    case 'neofetch':
    case 'fastfetch':
      printLine(
        `        .-/+oossssoo+/-.\n` +
        `    \`:+ssssssssssssssssss+:\`\n` +
        `  -+ssssssssssssssssssyyssss+-\n` +
        `.ossssssssssssssssssdMMMNysssso.\n` +
        `/ssssssssssshdmmNNmmyNMMMMhssssss/\n` +
        `+ssssssssshmydMMMMMMMNddddyssssssss+\n` +
        `/sssssssshNMMMyhhyyyyhmNMMMNhssssssss/\n` +
        `.ssssssssdMMMNhsssssssssshNMMMdssssssss.\n` +
        `+sssshhhyNMMNyssssssssssssyNMMMysssssss+\n` +
        `ossyNMMMNyMMhsssssssssssssshmmmhssssssso\n` +
        `\n${user}@linux-pc\nOS: Ubuntu 24.04.2 LTS x86_64\nKernel: 6.8.0-45-generic\nShell: bash 5.2.21\nDE: GNOME 46\nMemory: 1.4 GiB / 7.7 GiB`,
        'info'
      );
      return true;
    case 'lscpu':
      printLine('Architecture:        x86_64\nCPU(s):              8\nModel name:          Intel(R) Core(TM) i7-12700H');
      return true;
    case 'lsmem':
      printLine('RANGE                                 SIZE  STATE REMOVABLE\n0x0000000000000000-0x00000001ffffffff   8G online       yes');
      return true;
    case 'lspci':
      printLine('00:00.0 Host bridge: Intel Corporation\n00:02.0 VGA compatible controller: Virtio GPU\n00:03.0 Ethernet controller: Intel I219-V');
      return true;
    case 'lsusb':
      printLine('Bus 001 Device 001: ID 1d6b:0002 Linux Foundation 2.0 root hub');
      return true;
    case 'blkid':
      printLine('/dev/nvme0n1p1: TYPE="vfat"\n/dev/nvme0n1p2: TYPE="ext4"\n/dev/nvme0n1p3: TYPE="swap"');
      return true;
    case 'swapon':
      printLine('NAME           TYPE      SIZE USED PRIO\n/dev/nvme0n1p3 partition   4G   0B   -2');
      return true;
    case 'dmesg':
      printLine('[    0.000000] Linux version 6.8.0-45-generic\n[    1.204112] eth0: Link is Up - 1Gbps/Full');
      return true;
    case 'whatis':
      if (rest[0]) printLine(`${rest[0]} (1) - Linux command`);
      return true;
    default:
      return false;
  }
}
