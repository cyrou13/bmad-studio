#!/usr/bin/env node
/**
 * Test en lisant stdout et stderr séparément
 */

import { spawn } from 'child_process';

console.log('🧪 Test Claude CLI avec streams séparés\n');

function testClaudeSeparateStreams() {
  console.log('🚀 Lancement de Claude...\n');

  const proc = spawn('claude', [
    '--output-format',
    'stream-json',
    '--verbose',
    'hello'
  ], {
    cwd: './workspaces/test',
    stdio: ['ignore', 'pipe', 'pipe']  // stdin ignored, stdout piped, stderr piped
  });

  console.log('✅ Processus lancé, PID:', proc.pid);
  console.log('📥 En attente des données...\n');

  let stdoutData = false;
  let stderrData = false;
  let stdoutCount = 0;
  let stderrCount = 0;

  proc.stdout.on('data', (chunk) => {
    stdoutData = true;
    stdoutCount++;
    const text = chunk.toString();

    console.log(`📦 STDOUT chunk ${stdoutCount} (${text.length} bytes):`);
    console.log('─'.repeat(80));

    const lines = text.split('\n');
    lines.forEach((line, i) => {
      if (line.trim()) {
        console.log(`  Line ${i + 1}:`, line.substring(0, 150));

        try {
          const event = JSON.parse(line);
          console.log(`    ✅ JSON! type: ${event.type}, subtype: ${event.subtype || 'none'}`);
        } catch (e) {
          console.log('    ℹ️  Not JSON');
        }
      }
    });
    console.log('─'.repeat(80) + '\n');
  });

  proc.stderr.on('data', (chunk) => {
    stderrData = true;
    stderrCount++;
    const text = chunk.toString();

    console.log(`📦 STDERR chunk ${stderrCount} (${text.length} bytes):`);
    console.log(`  ${text.substring(0, 200)}\n`);
  });

  proc.on('close', (code) => {
    console.log(`\n🏁 Processus terminé avec code ${code}\n`);
    console.log('📊 Résultats:');
    console.log(`  - STDOUT: ${stdoutData ? `✅ ${stdoutCount} chunks` : '❌ aucune donnée'}`);
    console.log(`  - STDERR: ${stderrData ? `✅ ${stderrCount} chunks` : '❌ aucune donnée'}`);

    if (stdoutData || stderrData) {
      console.log('\n🎉 Des données ont été reçues!');
    } else {
      console.log('\n❌ Aucune donnée reçue du tout');
    }
  });

  // Timeout
  setTimeout(() => {
    console.log('\n⏱️  Timeout 10s, arrêt...');
    proc.kill('SIGTERM');
  }, 10000);
}

testClaudeSeparateStreams();
