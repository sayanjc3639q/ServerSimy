// Virtual Block Devices & Partition Manager

class DiskManager {
  constructor() {
    this.listeners = new Set();
    this.reset();
  }

  reset() {
    this.disks = [
      {
        device: '/dev/nvme0n1',
        model: 'Samsung SSD 980 250GB',
        sizeGB: 256,
        tempC: 34,
        smart: 'Disk is OK',
        partitions: [
          {
            name: '/dev/nvme0n1p1',
            fs: 'fat32',
            mount: '/boot/efi',
            sizeGB: 0.5,
            usedGB: 0.05,
            flags: 'boot, esp',
            mounted: true,
          },
          {
            name: '/dev/nvme0n1p2',
            fs: 'ext4',
            mount: '/',
            sizeGB: 251.5,
            usedGB: 18.4,
            flags: '',
            mounted: true,
          },
          {
            name: '/dev/nvme0n1p3',
            fs: 'linux-swap',
            mount: '[SWAP]',
            sizeGB: 4,
            usedGB: 0.2,
            flags: 'swap',
            mounted: true,
          },
        ],
      },
      {
        device: '/dev/sda',
        model: 'WDC WD5000AAKX 500GB',
        sizeGB: 500,
        tempC: 31,
        smart: 'Disk is OK',
        partitions: [
          {
            name: '/dev/sda1',
            fs: 'ext4',
            mount: '/mnt/data',
            sizeGB: 300,
            usedGB: 42.0,
            flags: '',
            mounted: false,
          },
        ],
      },
    ];
    this.notify();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      try {
        fn();
      } catch (_) {}
    }
  }

  getUnallocatedGB(devicePath) {
    const disk = this.disks.find((d) => d.device === devicePath);
    if (!disk) return 0;
    const used = disk.partitions.reduce((sum, p) => sum + p.sizeGB, 0);
    return Math.max(0, Number((disk.sizeGB - used).toFixed(1)));
  }

  toggleMount(partName) {
    for (const disk of this.disks) {
      const p = disk.partitions.find((x) => x.name === partName);
      if (p && p.mount !== '/') {
        p.mounted = !p.mounted;
        this.notify();
        return p.mounted;
      }
    }
    return null;
  }

  createPartition(devicePath, fs, sizeGB, mountPoint = '') {
    const disk = this.disks.find((d) => d.device === devicePath);
    if (!disk) return false;
    const free = this.getUnallocatedGB(devicePath);
    if (sizeGB <= 0 || sizeGB > free) return false;
    const nextNum = disk.partitions.length + 1;
    const prefix = devicePath.includes('nvme') ? `${devicePath}p` : devicePath;
    disk.partitions.push({
      name: `${prefix}${nextNum}`,
      fs,
      mount: mountPoint || `/mnt/part${nextNum}`,
      sizeGB: Number(sizeGB),
      usedGB: 0.1,
      flags: '',
      mounted: false,
    });
    this.notify();
    return true;
  }

  deletePartition(partName) {
    for (const disk of this.disks) {
      const idx = disk.partitions.findIndex((p) => p.name === partName);
      if (idx !== -1 && disk.partitions[idx].mount !== '/') {
        disk.partitions.splice(idx, 1);
        this.notify();
        return true;
      }
    }
    return false;
  }

  resizePartition(partName, newSizeGB) {
    for (const disk of this.disks) {
      const p = disk.partitions.find((x) => x.name === partName);
      if (!p) continue;
      const max = p.sizeGB + this.getUnallocatedGB(disk.device);
      if (newSizeGB < p.usedGB || newSizeGB > max) return false;
      p.sizeGB = Number(newSizeGB);
      this.notify();
      return true;
    }
    return false;
  }
}

export const diskManager = new DiskManager();
