#!/usr/bin/env node
/**
 * Test avec node-pty (pseudo-terminal)
 * Force le line buffering pour Claude CLI
 */

import pty from 'node-pty';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('🧪 Test Claude CLI avec node-pty (pseudo-terminal)\n');

async function testClaudePty() {
  const cwd = path.join(__dirname, 'workspaces/test');
  console.log('📍 Répertoire de travail:', cwd);
  console.log('🚀 Lancement de Claude dans un pseudo-terminal...\n');

  const ptyProcess = pty.spawn('claude', [
    '--output-format',
    'stream-json',
    '--verbose',
    'hello'
  ], {
    name: 'xterm-color',
    cols: 80,
    rows: 30,
    cwd: cwd,
    env: process.env
  });

  console.log('✅ Pseudo-terminal créé, PID:', ptyProcess.pid);
  console.log('📥 En attente des données...\n');

  let dataReceived = false;
  let lineCount = 0;
  let buffer = '';

  ptyProcess.onData((data) => {
    dataReceived = true;
    buffer += data;

    console.log(`📦 Data chunk ${++lineCount} (${data.length} bytes):`);
    console.log('─'.repeat(80));

    // Affiche les données brutes
    console.log('Raw:', data.substring(0, 200));

    // Tente de parser ligne par ligne
    const lines = buffer.split('\n');
    // Garde la dernière ligne incomplète dans le buffer
    buffer = lines.pop() || '';

    lines.forEach((line, i) => {
      if (line.trim()) {
        console.log(`\nLine ${i + 1}:`, line.substring(0, 200));

        // Tente de parser le JSON
        try {
          const event = JSON.parse(line);
          console.log('  ✅ JSON valide!');
          console.log('  📌 Type:', event.type);
          if (event.subtype) console.log('  📌 Subtype:', event.subtype);
          if (event.type === 'system' && event.subtype === 'init') {
            console.log('  🎉 Événement INIT reçu!');
          }
        } catch (e) {
          console.log('  ℹ️  Pas du JSON (peut-être texte brut)');
        }
      }
    });
    console.log('─'.repeat(80) + '\n');
  });

  ptyProcess.onExit(({ exitCode, signal }) => {
    console.log(`\n🏁 Processus terminé`);
    console.log(`  - Exit code: ${exitCode}`);
    console.log(`  - Signal: ${signal}`);
    console.log(`\n📊 Statistiques:`);
    console.log(`  - Données reçues: ${dataReceived ? 'OUI ✅' : 'NON ❌'}`);
    console.log(`  - Nombre de chunks: ${lineCount}`);

    if (dataReceived) {
      console.log('\n🎉 SUCCÈS! node-pty fonctionne et capture les données!');
    } else {
      console.log('\n❌ ÉCHEC: Aucune donnée reçue même avec node-pty');
    }

    process.exit(0);
  });

  // Timeout de sécurité
  setTimeout(() => {
    console.log('\n⏱️  Timeout 10s atteint, arrêt du processus...');
    ptyProcess.kill();
  }, 10000);
}

testClaudePty().catch(console.error);
