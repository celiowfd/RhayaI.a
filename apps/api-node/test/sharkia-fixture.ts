import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface RunningSharkia {
  proc: ChildProcess;
  url: string;
}

export function findRepoRoot(metaUrl: string): string {
  let current = path.dirname(fileURLToPath(metaUrl));
  while (true) {
    if (fs.existsSync(path.join(current, 'services', 'sharkia', 'app.py'))) return current;
    const parent = path.dirname(current);
    if (parent === current) throw new Error('repo_root_not_found');
    current = parent;
  }
}

function resolvePythonBin(repoRoot: string): string {
  const winVenv = path.join(repoRoot, 'services', 'sharkia', '.venv', 'Scripts', 'python.exe');
  if (fs.existsSync(winVenv)) return winVenv;
  const nixVenv = path.join(repoRoot, 'services', 'sharkia', '.venv', 'bin', 'python');
  if (fs.existsSync(nixVenv)) return nixVenv;
  return 'python';
}

export async function startFastApiSharkia(
  metaUrl: string,
  extraEnv: Record<string, string> = {}
): Promise<RunningSharkia> {
  const repoRoot = findRepoRoot(metaUrl);
  const pythonBin = resolvePythonBin(repoRoot);

  return new Promise((resolve, reject) => {
    const proc = spawn(pythonBin, ['-B', '-m', 'services.sharkia.app'], {
      cwd: repoRoot,
      env: { ...process.env, PORT: '0', PYTHONDONTWRITEBYTECODE: '1', ...extraEnv },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error(`Timeout starting FastAPI SHARKIA: ${output}`));
    }, 25000);

    proc.stdout.on('data', (chunk: Buffer) => {
      output += chunk.toString('utf8');
      const match = output.match(/SHARKIA_LISTENING=(http:\/\/127\.0\.0\.1:\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve({ proc, url: match[1] });
      }
    });
    proc.stderr.on('data', (chunk: Buffer) => {
      output += chunk.toString('utf8');
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`SHARKIA exited early (${code ?? 'null'}): ${output}`));
    });
  });
}
