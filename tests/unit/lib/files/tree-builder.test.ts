import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { buildFileTree, sanitizePath } from '@/lib/files/tree-builder';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

describe('sanitizePath', () => {
  it('should allow valid relative paths', () => {
    expect(sanitizePath('foo/bar.txt')).toBe('foo/bar.txt');
    expect(sanitizePath('dir/subdir/file.js')).toBe('dir/subdir/file.js');
  });

  it('should normalize paths', () => {
    expect(sanitizePath('foo//bar.txt')).toBe('foo/bar.txt');
    expect(sanitizePath('./foo/bar.txt')).toBe('foo/bar.txt');
  });

  it('should reject paths with null bytes', () => {
    expect(sanitizePath('foo\0bar.txt')).toBeNull();
  });

  it('should reject absolute paths', () => {
    expect(sanitizePath('/etc/passwd')).toBeNull();
    expect(sanitizePath('/home/user/file.txt')).toBeNull();
  });

  it('should reject paths with parent directory traversal', () => {
    expect(sanitizePath('../etc/passwd')).toBeNull();
    expect(sanitizePath('foo/../../bar')).toBeNull();
    expect(sanitizePath('foo/../bar')).toBe('bar'); // This is normalized and safe
  });
});

describe('buildFileTree', () => {
  let tempDir: string;

  beforeEach(async () => {
    // Create temporary directory for testing
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'file-tree-test-'));

    // Create test file structure
    await fs.mkdir(path.join(tempDir, 'src'));
    await fs.mkdir(path.join(tempDir, 'src/components'));
    await fs.mkdir(path.join(tempDir, 'src/lib'));
    await fs.mkdir(path.join(tempDir, 'node_modules')); // Should be excluded
    await fs.mkdir(path.join(tempDir, '.git')); // Should be excluded
    await fs.mkdir(path.join(tempDir, '.claude')); // Should be included

    await fs.writeFile(path.join(tempDir, 'README.md'), '# Test');
    await fs.writeFile(path.join(tempDir, 'package.json'), '{}');
    await fs.writeFile(path.join(tempDir, 'src/index.ts'), 'export {}');
    await fs.writeFile(path.join(tempDir, 'src/components/Button.tsx'), 'export {}');
    await fs.writeFile(path.join(tempDir, 'src/lib/utils.ts'), 'export {}');
    await fs.writeFile(path.join(tempDir, '.claude/commands.json'), '[]');
    await fs.writeFile(path.join(tempDir, 'node_modules/package.json'), '{}'); // Should be excluded
    await fs.writeFile(path.join(tempDir, '.git/config'), ''); // Should be excluded
  });

  afterEach(async () => {
    // Clean up
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('should build correct file tree structure', async () => {
    const tree = await buildFileTree(tempDir);

    // Should have directories and files at root level
    expect(tree.length).toBeGreaterThan(0);

    // Check that files and directories are present
    const names = tree.map((node) => node.name);
    expect(names).toContain('README.md');
    expect(names).toContain('package.json');
    expect(names).toContain('src');
    expect(names).toContain('.claude');

    // Check that excluded directories are not present
    expect(names).not.toContain('node_modules');
    expect(names).not.toContain('.git');
  });

  it('should sort directories before files', async () => {
    const tree = await buildFileTree(tempDir);

    let lastWasDirectory = true;
    for (const node of tree) {
      if (node.type === 'file' && lastWasDirectory) {
        lastWasDirectory = false;
      } else if (node.type === 'directory' && !lastWasDirectory) {
        throw new Error('Files should not come before directories');
      }
    }
  });

  it('should sort items alphabetically within their type', async () => {
    const tree = await buildFileTree(tempDir);

    const directories = tree.filter((n) => n.type === 'directory');
    const files = tree.filter((n) => n.type === 'file');

    // Check directories are sorted
    for (let i = 1; i < directories.length; i++) {
      expect(directories[i].name.localeCompare(directories[i - 1].name)).toBeGreaterThanOrEqual(0);
    }

    // Check files are sorted
    for (let i = 1; i < files.length; i++) {
      expect(files[i].name.localeCompare(files[i - 1].name)).toBeGreaterThanOrEqual(0);
    }
  });

  it('should recursively build tree for subdirectories', async () => {
    const tree = await buildFileTree(tempDir);

    const srcDir = tree.find((n) => n.name === 'src');
    expect(srcDir).toBeDefined();
    expect(srcDir?.type).toBe('directory');
    expect(srcDir?.children).toBeDefined();
    expect(srcDir?.children?.length).toBeGreaterThan(0);

    const srcNames = srcDir?.children?.map((n) => n.name) || [];
    expect(srcNames).toContain('components');
    expect(srcNames).toContain('lib');
    expect(srcNames).toContain('index.ts');
  });

  it('should include file metadata', async () => {
    const tree = await buildFileTree(tempDir);

    const readme = tree.find((n) => n.name === 'README.md');
    expect(readme).toBeDefined();
    expect(readme?.type).toBe('file');
    expect(readme?.extension).toBe('md');
    expect(readme?.size).toBeGreaterThan(0);
    expect(readme?.path).toBe('README.md');
  });

  it('should handle nested paths correctly', async () => {
    const tree = await buildFileTree(tempDir);

    const srcDir = tree.find((n) => n.name === 'src');
    const componentsDir = srcDir?.children?.find((n) => n.name === 'components');
    const buttonFile = componentsDir?.children?.find((n) => n.name === 'Button.tsx');

    expect(buttonFile).toBeDefined();
    expect(buttonFile?.path).toBe('src/components/Button.tsx');
    expect(buttonFile?.extension).toBe('tsx');
  });

  it('should exclude hidden files except .claude', async () => {
    await fs.writeFile(path.join(tempDir, '.hidden'), 'hidden');

    const tree = await buildFileTree(tempDir);
    const names = tree.map((n) => n.name);

    expect(names).toContain('.claude');
    expect(names).not.toContain('.hidden');
    expect(names).not.toContain('.git');
  });

  it('should handle empty directories', async () => {
    await fs.mkdir(path.join(tempDir, 'empty'));

    const tree = await buildFileTree(tempDir);
    const emptyDir = tree.find((n) => n.name === 'empty');

    expect(emptyDir).toBeDefined();
    expect(emptyDir?.type).toBe('directory');
    expect(emptyDir?.children).toEqual([]);
  });

  it('should exclude all specified patterns', async () => {
    await fs.mkdir(path.join(tempDir, '.next'));
    await fs.mkdir(path.join(tempDir, '__pycache__'));
    await fs.mkdir(path.join(tempDir, 'dist'));
    await fs.mkdir(path.join(tempDir, 'build'));

    const tree = await buildFileTree(tempDir);
    const names = tree.map((n) => n.name);

    expect(names).not.toContain('.next');
    expect(names).not.toContain('__pycache__');
    expect(names).not.toContain('dist');
    expect(names).not.toContain('build');
  });
});
