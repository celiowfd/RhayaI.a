import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const winVenv = path.resolve('services/sharkia/.venv/Scripts/python.exe');
const nixVenv = path.resolve('services/sharkia/.venv/bin/python');
const pythonBin = fs.existsSync(winVenv) ? winVenv : fs.existsSync(nixVenv) ? nixVenv : 'python';

const args = ['-B', ...process.argv.slice(2)];
const result = spawnSync(pythonBin, args, {
  stdio: 'inherit',
  env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' }
});

process.exit(result.status ?? 1);
