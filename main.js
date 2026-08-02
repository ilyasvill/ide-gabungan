import 'xterm/css/xterm.css';
import { Terminal } from 'xterm';
import ace from 'ace-builds';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/mode-javascript';

// Setup Editor Teks
const editor = ace.edit("editor-container");
editor.setTheme("ace/theme/monokai");
editor.session.setMode("ace/mode/javascript");
editor.setValue("// Tulis kodemu di sini...\n");

// Setup Terminal
const term = new Terminal({ theme: { background: '#000000' } });
term.open(document.getElementById('terminal-container'));

// Sambungkan ke Server
const ws = new WebSocket('ws://localhost:3000');

ws.onmessage = (event) => {
  // Tampilkan hasil dari Linux
  term.write(event.data); 
};

// Menangani ketikan keyboard
let currentCommand = '';
term.onData(data => {
  if (data === '\r') {
    term.write('\r\n');
    ws.send(currentCommand + '\n'); // Kirim seluruh baris ke Linux saat di-enter
    currentCommand = '';
  } else if (data === '\u007f') { // Backspace
    if (currentCommand.length > 0) {
      currentCommand = currentCommand.slice(0, -1);
      term.write('\b \b');
    }
  } else {
    currentCommand += data;
    term.write(data);
  }
});
