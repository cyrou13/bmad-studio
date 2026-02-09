# F01 — Project CRUD

## User Stories
- US01: See list of projects on home page
- US02: Create new project with name, description, BMAD options, languages, user name
- US03: Delete project with confirmation (type name to confirm)
- US04: Navigate to project dashboard

## Form fields
| Field | Type | Validation | Required |
|-------|------|-----------|----------|
| name | text input | unique, 3-50 chars, alphanumeric + spaces + hyphens | yes |
| description | textarea | 10-500 chars | yes |
| hasBmad | checkbox | at least one of hasBmad/hasBmadMd must be true | yes* |
| hasBmadMd | checkbox | see above | yes* |
| userName | text input | 2-50 chars | yes |
| dialogLang | select | "en" or "fr" | yes |
| outputLang | select | "en" or "fr" | yes |

## API contracts

### GET /api/projects
Response: `{ projects: Project[] }`

### POST /api/projects
Body: `{ name, description, hasBmad, hasBmadMd, userName, dialogLang, outputLang }`
Response: `{ project: Project }` (status: "creating")
Side effects: creates workspace dir, triggers BMAD install (F02)

### GET /api/projects/[id]
Response: `{ project: Project }`

### DELETE /api/projects/[id]
Response: `{ success: true }`
Side effects: deletes DB record (cascade sessions), deletes workspace directory

## UI states
- Empty state: illustration + "Create your first project" CTA
- Loading: skeleton cards
- Error: toast notification
- Success create: redirect to dashboard
- Success delete: toast + remove from list

## Tests
- Unit: Zod schema (valid + 8 invalid cases)
- Unit: slugify and sanitizePath
- Component: ProjectCard (renders name, description, badges, delete button)
- Component: ProjectForm (validation, submit, loading state)
- E2E desktop: create → verify in list → open → delete → verify gone
- E2E mobile: same flow at 375px width
