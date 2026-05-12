import fs from 'node:fs';
import path from 'node:path';

const cwd = process.cwd();
const envPath = path.join(cwd, '.env');

if (!fs.existsSync(envPath)) {
  console.error('Missing .env file. Copy .env.postgres.example to .env first.');
  process.exit(1);
}

const envRaw = fs.readFileSync(envPath, 'utf8');
const dbLine = envRaw.split(/\r?\n/).find((line) => line.startsWith('DATABASE_URL='));

if (!dbLine) {
  console.error('DATABASE_URL is missing from .env');
  process.exit(1);
}

if (dbLine.includes('YOUR_POSTGRES_PASSWORD')) {
  console.error('Please replace YOUR_POSTGRES_PASSWORD in .env before continuing.');
  process.exit(1);
}

console.log('Environment file looks ready.');
