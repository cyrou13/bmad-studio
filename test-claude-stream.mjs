#!/usr/bin/env node
/**
 * Test standalone pour Claude CLI stream-json
 * Lance Claude et capture les événements en temps réel
 */

import { execa } from 'execa';

console.log('🧪 Test Claude CLI avec stream-json\n');

async function testClaudeStream() {
  console.log('📍 Répertoire de travail:', process.cwd());
  console.log('🚀 Lancement de Claude avec stdbuf...\n');

  const proc = execa(
    '/usr/bin/stdbuf',
    [
      '-o0', // Désactive buffering stdout
      '-e0', // Désactive buffering stderr
      'claude',
      '--output-format',
      'stream-json',
      '--verbose',
      'hello', // Message test
    ],
    {
      cwd: './workspaces/test',
      reject: false,
      all: true,
      buffer: false,
    }
  );

  console.log('✅ Processus lancé, PID:', proc.pid);
  console.log('📊 Streams configurés:');
  console.log('  - proc.all:', !!proc.all);
  console.log('  - proc.stdout:', !!proc.stdout);
  console.log('  - proc.stderr:', !!proc.stderr);
  console.log('\n📥 En attente des données...\n');

  let dataReceived = false;
  let lineCount = 0;

  if (proc.all) {
    proc.all.on('data', (chunk) => {
      dataReceived = true;
      const text = chunk.toString();
      lineCount++;

      console.log(`📦 Chunk ${lineCount} (${text.length} bytes):`);
      console.log('─'.repeat(80));

      // Affiche chaque ligne
      const lines = text.split('\n');
      lines.forEach((line, i) => {
        if (line.trim()) {
          console.log(`Line ${i + 1}:`, line.substring(0, 200));

          // Tente de parser le JSON
          try {
            const event = JSON.parse(line);
            console.log('  ✓ JSON valide, type:', event.type, event.subtype || '');
          } catch (e) {
            console.log('  ✗ Pas du JSON');
          }
        }
      });
      console.log('─'.repeat(80) + '\n');
    });
  }

  proc.on('exit', (code) => {
    console.log(`\n🏁 Processus terminé avec code ${code}`);
    console.log(`📊 Statistiques:`);
    console.log(`  - Données reçues: ${dataReceived ? 'OUI ✅' : 'NON ❌'}`);
    console.log(`  - Nombre de chunks: ${lineCount}`);

    if (!dataReceived) {
      console.log('\n⚠️  PROBLÈME: Aucune donnée reçue du processus!');
      console.log('   Possibilités:');
      console.log('   1. Claude bufferise sa sortie');
      console.log('   2. stdbuf ne fonctionne pas correctement');
      console.log('   3. Les streams ne sont pas configurés correctement');
    }
  });

  try {
    // Attend max 10 secondes
    await Promise.race([
      proc,
      new Promise(resolve => setTimeout(() => {
        console.log('\n⏱️  Timeout 10s atteint, arrêt du processus...');
        proc.kill('SIGTERM');
        resolve();
      }, 10000))
    ]);
  } catch (error) {
    console.error('\n❌ Erreur:', error.message);
  }
}

testClaudeStream().catch(console.error);
