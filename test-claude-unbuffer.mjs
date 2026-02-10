#!/usr/bin/env node
/**
 * Test avec unbuffer (from expect package)
 * Force unbuffered output sans créer un vrai TTY
 */

import { execa } from 'execa';

console.log('🧪 Test Claude CLI avec unbuffer\n');

async function testClaudeUnbuffer() {
  console.log('📍 Répertoire de travail:', process.cwd());
  console.log('🚀 Lancement de Claude avec unbuffer...\n');

  const proc = execa(
    'unbuffer',
    [
      'claude',
      '--output-format',
      'stream-json',
      '--verbose',
      'hello',
    ],
    {
      cwd: './workspaces/test',
      reject: false,
      all: true,
      buffer: false,
    }
  );

  console.log('✅ Processus lancé, PID:', proc.pid);
  console.log('📥 En attente des données...\n');

  let dataReceived = false;
  let lineCount = 0;

  if (proc.all) {
    proc.all.on('data', (chunk) => {
      dataReceived = true;
      const text = chunk.toString();
      lineCount++;

      console.log(`📦 Chunk ${lineCount} (${text.length} bytes):`);
      console.log('─'.repeat(80));

      const lines = text.split('\n');
      lines.forEach((line, i) => {
        if (line.trim()) {
          console.log(`Line ${i + 1}:`, line.substring(0, 200));

          try {
            const event = JSON.parse(line);
            console.log('  ✅ JSON valide! Type:', event.type, event.subtype || '');
            if (event.type === 'system' && event.subtype === 'init') {
              console.log('  🎉 INIT EVENT reçu!');
            }
          } catch (e) {
            console.log('  ℹ️  Pas du JSON');
          }
        }
      });
      console.log('─'.repeat(80) + '\n');
    });
  }

  proc.on('exit', (code) => {
    console.log(`\n🏁 Processus terminé avec code ${code}`);
    console.log(`📊 Résultat: ${dataReceived ? 'SUCCÈS ✅' : 'ÉCHEC ❌'}`);
    console.log(`  - Chunks reçus: ${lineCount}`);
  });

  try {
    await Promise.race([
      proc,
      new Promise(resolve => setTimeout(() => {
        console.log('\n⏱️  Timeout, arrêt...');
        proc.kill('SIGTERM');
        resolve();
      }, 10000))
    ]);
  } catch (error) {
    console.error('\n❌ Erreur:', error.message);
  }
}

testClaudeUnbuffer().catch(console.error);
