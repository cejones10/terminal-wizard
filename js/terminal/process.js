// Simulated process table for ps, kill, jobs

export class ProcessTable {
  constructor() {
    this.processes = [
      { pid: 1, name: 'init', status: 'running', user: 'root' },
      { pid: 42, name: 'bash', status: 'running', user: 'user' },
      { pid: 100, name: 'sshd', status: 'running', user: 'root' },
      { pid: 201, name: 'node', status: 'running', user: 'user' },
      { pid: 305, name: 'vim', status: 'stopped', user: 'user' },
      { pid: 412, name: 'python3', status: 'running', user: 'user' },
      { pid: 500, name: 'cron', status: 'running', user: 'root' },
    ];
    this.nextPid = 600;
    this.jobs = [];
    this.nextJobId = 1;
  }

  ps(showAll = false) {
    const list = showAll
      ? this.processes
      : this.processes.filter(p => p.user === 'user');
    return list.map(p => ({
      pid: p.pid,
      name: p.name,
      status: p.status,
      user: p.user,
    }));
  }

  kill(pid, signal = 'TERM') {
    const idx = this.processes.findIndex(p => p.pid === pid);
    if (idx === -1) return { error: `kill: (${pid}) - No such process` };

    const proc = this.processes[idx];
    if (proc.pid === 1) return { error: `kill: (1) - Operation not permitted` };
    if (proc.pid === 42) return { error: `kill: cannot kill current shell` };

    if (signal === 'STOP' || signal === '19') {
      proc.status = 'stopped';
      return { success: true, message: `Process ${pid} (${proc.name}) stopped` };
    }

    if (signal === 'CONT' || signal === '18') {
      proc.status = 'running';
      return { success: true, message: `Process ${pid} (${proc.name}) continued` };
    }

    this.processes.splice(idx, 1);
    // Also remove from jobs
    this.jobs = this.jobs.filter(j => j.pid !== pid);
    return { success: true, message: `Process ${pid} (${proc.name}) terminated` };
  }

  addProcess(name) {
    const pid = this.nextPid++;
    const proc = { pid, name, status: 'running', user: 'user' };
    this.processes.push(proc);
    return proc;
  }

  addJob(name) {
    const proc = this.addProcess(name);
    const jobId = this.nextJobId++;
    const job = { id: jobId, pid: proc.pid, name, status: 'running' };
    this.jobs.push(job);
    return job;
  }

  getJobs() {
    return this.jobs.map(j => {
      const proc = this.processes.find(p => p.pid === j.pid);
      return {
        id: j.id,
        pid: j.pid,
        name: j.name,
        status: proc ? proc.status : 'terminated',
      };
    });
  }
}
