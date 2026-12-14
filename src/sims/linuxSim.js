export const linuxSim = {
  id: 'linux',
  name: 'Sim 1: Linux Commands & System Admin',
  setup({ vfs }) {
    vfs.writeFile('/var/log/syslog', 'Dec 14 22:01:01 linux-pc systemd[1]: Started Session 1 of User ubuntu.\nDec 14 22:05:12 linux-pc sshd[1102]: Server listening on 0.0.0.0 port 22.\n');
    vfs.writeFile('/var/log/auth.log', 'Dec 14 22:01:01 linux-pc sudo: ubuntu : TTY=pts/0 ; PWD=/home/ubuntu ; USER=root\n');
    vfs.writeFile('/home/ubuntu/Documents/notes.txt', 'Linux System Admin Sandbox\n');
  },
};
