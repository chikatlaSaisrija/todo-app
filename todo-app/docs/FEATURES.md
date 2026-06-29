# Features & Functionality

## Page 1 — Todo List (`/`)

The main landing page displays all your todos and provides tools to manage them at a glance.

---

### Stats Bar

Located at the top of the list. Shows:
- **Total** — total number of todos currently visible.
- **Done** — count of completed todos.
- **Remaining** — count of active (incomplete) todos.
- **Clear completed** button — appears when at least one todo is completed. Clicking it bulk-deletes all completed todos after confirmation.

---

### Search

A text input that filters todos in real time (on submit/re-render). The search matches against:
- Todo **title**
- Todo **description**
- Todo **tags**

Search is case-insensitive.

---

### Filter by Status

A dropdown with three options:
- **All status** — show every todo.
- **Active** — show only incomplete todos.
- **Completed** — show only completed todos.

---

### Filter by Priority

A dropdown to narrow the list by priority level:
- **All priorities**
- **🔴 High**
- **🟡 Medium**
- **🟢 Low**

---

### Add New Todo (Modal)

Clicking **+ New Todo** opens a modal form with:

| Field | Type | Notes |
|---|---|---|
| Title | Text input | Required |
| Description | Textarea | Optional detail/notes |
| Priority | Dropdown | High / Medium / Low (default: Medium) |
| Due Date | Date picker | Optional |
| Tags | Text input | Press Enter or comma to add; displayed as chips; removable |

Submitting creates the todo via `POST /api/todos` and prepends it to the list without a full page reload.

---

### Todo List Items

Each todo card shows:
- **Priority dot** — colored indicator (red/yellow/green) with tooltip.
- **Title** — truncated with ellipsis if long.
- **Description** — one line preview, truncated.
- **Due date label** — relative (e.g., "Due today", "Overdue", "Due Dec 31") with color coding.
- **Tags** — displayed as small accent chips.
- **Checkbox** — click to toggle completion; completed items appear struck through and dimmed.
- **→ View button** — navigates to the detail page for that todo.
- **✕ Delete button** — deletes with confirmation dialog.

---

## Page 2 — Todo Detail (`/todo?id=<uuid>`)

Accessed by clicking the **→** arrow on any list item, or by direct URL with `?id=<uuid>` query parameter.

---

### Information Displayed

| Field | Description |
|---|---|
| Title | Large heading; struck through if completed |
| Completed badge | Green badge shown when the todo is done |
| Description | Full text in a readable block |
| Priority | Colored label (e.g., 🔴 High) |
| Due Date | Full formatted date + relative status (e.g., "3 days away", "Overdue") |
| Created At | Exact timestamp |
| Last Updated | Exact timestamp of most recent change |
| Tags | Tag chips |
| ID | Full UUID displayed in monospace |

---

### Toggle Complete

The large checkbox next to the title toggles the `completed` state. Calls `PATCH /api/todos/:id/toggle`.

---

### Edit Mode

Clicking **Edit** in the header switches the card to an inline edit form with all fields editable:
- Title
- Description
- Priority
- Due Date
- Tags (add with Enter, remove with ×)

Clicking **Save Changes** calls `PUT /api/todos/:id` and returns to view mode. Clicking **Cancel** discards changes.

---

### Delete

The **Delete** button in the header deletes the todo after confirmation and redirects back to the list page.

---

### Back Navigation

The **← All Todos** link in the header uses `history.pushState` to return to the list page without a full browser reload.

---

## Routing

The app uses a lightweight custom client-side router built on `window.history.pushState` and the `popstate` event — no external routing library.

| URL Pattern | Page |
|---|---|
| `/` | Todo List |
| `/todo?id=<uuid>` | Todo Detail |

The `?id` query parameter on the detail page is the mechanism for communicating which todo to display, as specified by the project requirements.

---

## Data Persistence

The backend stores all todos in `backend/src/data/todos.json`. This file is auto-created on first run. Data is read and written synchronously per request using Node's `fs` module.

Each todo is stored with full metadata: `id`, `title`, `description`, `completed`, `priority`, `dueDate`, `tags`, `createdAt`, `updatedAt`.
