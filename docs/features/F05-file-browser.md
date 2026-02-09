# F05 — File Browser

## Overview
Display project files in a tree view, preview file contents, download individual files or entire project as ZIP.

## File tree builder
Recursively scan project directory. Return:
```typescript
interface FileNode {
  name: string;
  path: string;           // relative to project root
  type: "file" | "directory";
  extension?: string;
  size?: number;
  children?: FileNode[];  // only for directories
}
```

Excluded directories: node_modules, .git, .next, __pycache__
Sort: directories first (alphabetical), then files (alphabetical)

## Icon mapping (file-icon.tsx)
| Extension(s)               | Lucide icon    | Color class      |
|---------------------------|----------------|------------------|
| .md                       | FileText       | text-blue-500    |
| .ts, .tsx, .js, .jsx      | FileCode       | text-yellow-500  |
| .json                     | Braces         | text-orange-500  |
| .yaml, .yml               | FileSliders    | text-purple-500  |
| .mmd, .mermaid            | GitBranch      | text-green-500   |
| .html, .css               | Globe          | text-cyan-500    |
| .png, .jpg, .jpeg, .svg   | Image          | text-pink-500    |
| .sh, .bash                | Terminal        | text-gray-500    |
| directory                 | Folder/FolderOpen | text-gray-400 |
| other                     | File           | text-gray-400    |

## File viewer (file-viewer.tsx)
| Extension(s)          | Renderer                                    |
|----------------------|---------------------------------------------|
| .md                  | react-markdown with remark-gfm + rehype-raw |
| .ts .tsx .js .jsx    | react-syntax-highlighter (oneDark theme)    |
| .json                | react-syntax-highlighter (json)             |
| .yaml .yml           | react-syntax-highlighter (yaml)             |
| .html .css .sh       | react-syntax-highlighter (auto-detect)      |
| .png .jpg .jpeg .svg | <img> with max-width: 100%                  |
| .txt                 | <pre> monospace                             |
| other                | "Preview not available" + download button   |

Read-only. No editing.

## Download
- Single file: stream from filesystem via API
- ZIP: use `archiver` npm package, stream ZIP response
- ZIP excludes: node_modules, .git, .next

## API
- GET /api/projects/[id]/files → { tree: FileNode }
- GET /api/projects/[id]/files/download?path=relative/path → file stream
- GET /api/projects/[id]/files/download?zip=true → ZIP stream

## Tests
- Unit: tree builder (correct structure, exclusions, sorting)
- Unit: path sanitization (reject "..", absolute paths, null bytes)
- Component: FileTree (expand/collapse, icons, click to view)
- Component: FileViewer (markdown rendering, code highlighting)
- E2E: open dashboard → expand folder → click file → viewer opens → content correct → download works
