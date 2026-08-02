import express from 'express';
import { WebSocketServer } from 'ws';
import { spawn } from 'child_process'; // Menggunakan bawaan Node.js

const app = express();
const port = 3000;
const server = app.listen(port, () => console.log(`Backend Terminal menyala di port ${port}`));

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  // Membuka bash tanpa perlu node-pty
  const shell = spawn('bash', [], {
    cwd: process.env.HOME || '/',
    env: process.env
  });

  // Tampilkan prompt awal ke layar web
  ws.send('Berhasil terhubung ke sistem Alpine!\r\n$ ');

    // Tangkap output sukses dari Linux
  shell.stdout.on('data', (data) => {
    // Ubah format enter Linux menjadi format enter Terminal Web
    let teks = data.toString().replace(/\n/g, '\r\n');
    ws.send(teks + '\r\n$ ');
  });

  // Tangkap output error dari Linux
  shell.stderr.on('data', (data) => {
    let teks = data.toString().replace(/\n/g, '\r\n');
    ws.send(teks + '\r\n$ ');
  });

  // Terima perintah (ketikan) dari Web dan kirim ke Linux
  ws.on('message', (msg) => {
    shell.stdin.write(msg.toString());
  });
});
