// start.js - Runs both the backend API and frontend dev server
import { spawn } from 'child_process';

console.log('Starting Fixa Backend (Port 5000) and Frontend (Port 5173)...');

const server = spawn('node', ['server/index.js'], { stdio: 'inherit', shell: true });
const client = spawn('npx', ['vite', '--host', '0.0.0.0', '--port', '5173'], { stdio: 'inherit', shell: true });

process.on('SIGINT', () => {
  server.kill();
  client.kill();
  process.exit();
});
