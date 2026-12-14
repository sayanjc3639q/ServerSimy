import { vfs } from '../vfs.js';

class PackageManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.installed = new Set(['nodejs', 'npm']);
    this.activeJdk = '21';
    this.installedJdks = new Set();
  }

  has(pkg) {
    return this.installed.has(pkg);
  }

  install(pkg) {
    if (pkg === 'gcc' || pkg === 'g++' || pkg === 'build-essential') {
      this.installed.add('gcc');
      this.installed.add('g++');
      vfs.writeFile('/usr/bin/gcc', '', '-rwxr-xr-x');
      vfs.writeFile('/usr/bin/g++', '', '-rwxr-xr-x');
      return ['gcc (13.2.0-17ubuntu2)', 'g++ (13.2.0-17ubuntu2)'];
    }
    if (pkg === 'default-jdk' || pkg === 'openjdk-21-jdk') {
      this.installed.add('java');
      this.installedJdks.add('21');
      this.activeJdk = '21';
      vfs.mkdir('/usr/lib/jvm/java-21-openjdk-amd64/bin', true);
      vfs.writeFile('/usr/bin/java', '', '-rwxr-xr-x');
      vfs.writeFile('/usr/bin/javac', '', '-rwxr-xr-x');
      return ['openjdk-21-jdk (21.0.5)'];
    }
    if (pkg === 'openjdk-25-jdk') {
      this.installed.add('java');
      this.installedJdks.add('25');
      this.activeJdk = '25';
      vfs.mkdir('/usr/lib/jvm/java-25-openjdk-amd64/bin', true);
      vfs.writeFile('/usr/bin/java', '', '-rwxr-xr-x');
      vfs.writeFile('/usr/bin/javac', '', '-rwxr-xr-x');
      return ['openjdk-25-jdk (25.0.1)'];
    }
    return null;
  }
}

export const packageManager = new PackageManager();
