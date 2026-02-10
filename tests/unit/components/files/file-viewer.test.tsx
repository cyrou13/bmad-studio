import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { FileViewer } from '@/components/files/file-viewer';
import type { FileNode } from '@/types/file';

// Mock fetch
global.fetch = vi.fn();

describe('FileViewer', () => {
  const mockOnDownload = vi.fn();
  const projectId = 'test-project-id';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show loading state initially', () => {
    const file: FileNode = {
      name: 'test.md',
      path: 'test.md',
      type: 'file',
      extension: 'md',
    };

    (global.fetch as any).mockImplementation(() => new Promise(() => {})); // Never resolves

    const { container } = render(<FileViewer file={file} projectId={projectId} />);

    // Check for loader icon (SVG element)
    const loader = container.querySelector('svg.lucide-loader-circle');
    expect(loader).toBeInTheDocument();
  });

  it('should fetch and display markdown content', async () => {
    const file: FileNode = {
      name: 'README.md',
      path: 'README.md',
      type: 'file',
      extension: 'md',
    };

    const markdownContent = '# Hello World\n\nThis is a test.';

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      headers: {
        get: () => 'text/markdown',
      },
      text: async () => markdownContent,
    });

    render(<FileViewer file={file} projectId={projectId} />);

    await waitFor(() => {
      expect(screen.getByText('Hello World')).toBeInTheDocument();
    });

    expect(screen.getByText('This is a test.')).toBeInTheDocument();
  });

  it('should display code with syntax highlighting', async () => {
    const file: FileNode = {
      name: 'test.ts',
      path: 'test.ts',
      type: 'file',
      extension: 'ts',
    };

    const codeContent = 'const hello = "world";';

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      headers: {
        get: () => 'application/typescript',
      },
      text: async () => codeContent,
    });

    render(<FileViewer file={file} projectId={projectId} />);

    await waitFor(() => {
      expect(screen.getByText(/const/)).toBeInTheDocument();
    });
  });

  it('should render images without fetching text', async () => {
    const file: FileNode = {
      name: 'image.png',
      path: 'images/image.png',
      type: 'file',
      extension: 'png',
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      headers: {
        get: () => 'image/png',
      },
    });

    render(<FileViewer file={file} projectId={projectId} />);

    await waitFor(() => {
      const img = screen.getByRole('img');
      expect(img).toHaveAttribute(
        'src',
        `/api/projects/${projectId}/files/download?path=${encodeURIComponent(file.path)}`
      );
    });
  });

  it('should display plain text for txt files', async () => {
    const file: FileNode = {
      name: 'notes.txt',
      path: 'notes.txt',
      type: 'file',
      extension: 'txt',
    };

    const textContent = 'Plain text content';

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      headers: {
        get: () => 'text/plain',
      },
      text: async () => textContent,
    });

    render(<FileViewer file={file} projectId={projectId} />);

    await waitFor(() => {
      expect(screen.getByText(textContent)).toBeInTheDocument();
    });

    // Should be in a <pre> tag
    const pre = screen.getByText(textContent).closest('pre');
    expect(pre).toBeInTheDocument();
  });

  it('should show error message on fetch failure', async () => {
    const file: FileNode = {
      name: 'error.txt',
      path: 'error.txt',
      type: 'file',
      extension: 'txt',
    };

    (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

    render(<FileViewer file={file} projectId={projectId} onDownload={mockOnDownload} />);

    await waitFor(() => {
      expect(screen.getByText(/Network error/)).toBeInTheDocument();
    });

    // Should show download button
    expect(screen.getByRole('button', { name: /Download File/i })).toBeInTheDocument();
  });

  it('should show unsupported file type message for unknown extensions', async () => {
    const file: FileNode = {
      name: 'binary.bin',
      path: 'binary.bin',
      type: 'file',
      extension: 'bin',
    };

    const binaryContent = 'Binary content';

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      headers: {
        get: () => 'application/octet-stream',
      },
      text: async () => binaryContent,
    });

    render(<FileViewer file={file} projectId={projectId} onDownload={mockOnDownload} />);

    await waitFor(() => {
      expect(screen.getByText(/Preview not available/i)).toBeInTheDocument();
    });

    // Should show download button
    expect(screen.getByRole('button', { name: /Download File/i })).toBeInTheDocument();
  });

  it('should handle JSON files', async () => {
    const file: FileNode = {
      name: 'package.json',
      path: 'package.json',
      type: 'file',
      extension: 'json',
    };

    const jsonContent = '{"name": "test", "version": "1.0.0"}';

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      headers: {
        get: () => 'application/json',
      },
      text: async () => jsonContent,
    });

    render(<FileViewer file={file} projectId={projectId} />);

    await waitFor(() => {
      expect(screen.getByText(/"name"/)).toBeInTheDocument();
    });
  });

  it('should handle YAML files', async () => {
    const file: FileNode = {
      name: 'config.yml',
      path: 'config.yml',
      type: 'file',
      extension: 'yml',
    };

    const yamlContent = 'name: test\nversion: 1.0.0';

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      headers: {
        get: () => 'text/yaml',
      },
      text: async () => yamlContent,
    });

    render(<FileViewer file={file} projectId={projectId} />);

    await waitFor(() => {
      expect(screen.getByText(/name/)).toBeInTheDocument();
    });
  });

  it('should reload content when file changes', async () => {
    const file1: FileNode = {
      name: 'file1.md',
      path: 'file1.md',
      type: 'file',
      extension: 'md',
    };

    const file2: FileNode = {
      name: 'file2.md',
      path: 'file2.md',
      type: 'file',
      extension: 'md',
    };

    (global.fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        headers: { get: () => 'text/markdown' },
        text: async () => '# File 1',
      })
      .mockResolvedValueOnce({
        ok: true,
        headers: { get: () => 'text/markdown' },
        text: async () => '# File 2',
      });

    const { rerender } = render(<FileViewer file={file1} projectId={projectId} />);

    await waitFor(() => {
      expect(screen.getByText('File 1')).toBeInTheDocument();
    });

    // Change to file2
    rerender(<FileViewer file={file2} projectId={projectId} />);

    await waitFor(() => {
      expect(screen.getByText('File 2')).toBeInTheDocument();
    });

    expect(screen.queryByText('File 1')).not.toBeInTheDocument();
  });
});
