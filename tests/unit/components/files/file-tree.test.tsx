import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FileTree } from '@/components/files/file-tree';
import type { FileNode } from '@/types/file';

describe('FileTree', () => {
  const mockOnFileSelect = vi.fn();

  const sampleTree: FileNode[] = [
    {
      name: 'src',
      path: 'src',
      type: 'directory',
      children: [
        {
          name: 'components',
          path: 'src/components',
          type: 'directory',
          children: [
            {
              name: 'Button.tsx',
              path: 'src/components/Button.tsx',
              type: 'file',
              extension: 'tsx',
              size: 1024,
            },
          ],
        },
        {
          name: 'index.ts',
          path: 'src/index.ts',
          type: 'file',
          extension: 'ts',
          size: 512,
        },
      ],
    },
    {
      name: 'README.md',
      path: 'README.md',
      type: 'file',
      extension: 'md',
      size: 2048,
    },
  ];

  beforeEach(() => {
    mockOnFileSelect.mockClear();
  });

  it('should render all top-level nodes', () => {
    render(<FileTree nodes={sampleTree} onFileSelect={mockOnFileSelect} />);

    expect(screen.getByText('src')).toBeInTheDocument();
    expect(screen.getByText('README.md')).toBeInTheDocument();
  });

  it('should display file sizes', () => {
    render(<FileTree nodes={sampleTree} onFileSelect={mockOnFileSelect} />);

    // README.md should show "2 KB"
    expect(screen.getByText('2 KB')).toBeInTheDocument();
  });

  it('should start with first-level directories open', () => {
    render(<FileTree nodes={sampleTree} onFileSelect={mockOnFileSelect} />);

    // src directory children should be visible
    expect(screen.getByText('components')).toBeInTheDocument();
    expect(screen.getByText('index.ts')).toBeInTheDocument();
  });

  it('should toggle directory open/closed on click', () => {
    render(<FileTree nodes={sampleTree} onFileSelect={mockOnFileSelect} />);

    const srcDir = screen.getByText('src');

    // Initially open, children visible
    expect(screen.getByText('components')).toBeInTheDocument();

    // Click to close
    fireEvent.click(srcDir);

    // Children should be hidden
    expect(screen.queryByText('components')).not.toBeInTheDocument();

    // Click to open again
    fireEvent.click(srcDir);

    // Children should be visible again
    expect(screen.getByText('components')).toBeInTheDocument();
  });

  it('should call onFileSelect when clicking a file', () => {
    render(<FileTree nodes={sampleTree} onFileSelect={mockOnFileSelect} />);

    const readmeFile = screen.getByText('README.md');
    fireEvent.click(readmeFile);

    expect(mockOnFileSelect).toHaveBeenCalledTimes(1);
    expect(mockOnFileSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'README.md',
        type: 'file',
      })
    );
  });

  it('should not call onFileSelect when clicking a directory', () => {
    render(<FileTree nodes={sampleTree} onFileSelect={mockOnFileSelect} />);

    const srcDir = screen.getByText('src');
    fireEvent.click(srcDir);

    expect(mockOnFileSelect).not.toHaveBeenCalled();
  });

  it('should render nested directories correctly', () => {
    render(<FileTree nodes={sampleTree} onFileSelect={mockOnFileSelect} />);

    // Expand components directory
    const componentsDir = screen.getByText('components');
    fireEvent.click(componentsDir);

    // Should show nested file
    expect(screen.getByText('Button.tsx')).toBeInTheDocument();
  });

  it('should display correct icons for different file types', () => {
    const { container } = render(<FileTree nodes={sampleTree} onFileSelect={mockOnFileSelect} />);

    // Each node should have an icon (FileIcon component renders SVG elements)
    const icons = container.querySelectorAll('svg.lucide');
    expect(icons.length).toBeGreaterThan(0);
  });

  it('should handle empty tree', () => {
    render(<FileTree nodes={[]} onFileSelect={mockOnFileSelect} />);

    // Should render without errors
    expect(screen.queryByText('src')).not.toBeInTheDocument();
  });

  it('should format file sizes correctly', () => {
    const nodes: FileNode[] = [
      {
        name: 'tiny.txt',
        path: 'tiny.txt',
        type: 'file',
        size: 100,
      },
      {
        name: 'small.txt',
        path: 'small.txt',
        type: 'file',
        size: 1536, // 1.5 KB
      },
      {
        name: 'medium.txt',
        path: 'medium.txt',
        type: 'file',
        size: 1048576, // 1 MB
      },
    ];

    render(<FileTree nodes={nodes} onFileSelect={mockOnFileSelect} />);

    expect(screen.getByText('100 B')).toBeInTheDocument();
    expect(screen.getByText('2 KB')).toBeInTheDocument(); // Rounded
    expect(screen.getByText('1 MB')).toBeInTheDocument();
  });

  it('should handle deeply nested structures', () => {
    const deepTree: FileNode[] = [
      {
        name: 'level1',
        path: 'level1',
        type: 'directory',
        children: [
          {
            name: 'level2',
            path: 'level1/level2',
            type: 'directory',
            children: [
              {
                name: 'level3',
                path: 'level1/level2/level3',
                type: 'directory',
                children: [
                  {
                    name: 'deep.txt',
                    path: 'level1/level2/level3/deep.txt',
                    type: 'file',
                    size: 100,
                  },
                ],
              },
            ],
          },
        ],
      },
    ];

    render(<FileTree nodes={deepTree} onFileSelect={mockOnFileSelect} />);

    // Level 1 should be open by default
    expect(screen.getByText('level2')).toBeInTheDocument();

    // Expand level 2
    fireEvent.click(screen.getByText('level2'));
    expect(screen.getByText('level3')).toBeInTheDocument();

    // Expand level 3
    fireEvent.click(screen.getByText('level3'));
    expect(screen.getByText('deep.txt')).toBeInTheDocument();
  });
});
