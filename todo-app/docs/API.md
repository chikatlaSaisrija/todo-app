# API Documentation

Base URL: `http://localhost:5000/api`

---

## Health Check

### `GET /health`

Returns server status.

**Response**
```json
{ "status": "ok", "message": "Todo API is running" }
```

---

## Todos

### Todo Object Shape

```json
{
  "id": "3f1b9c4a-...",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "priority": "medium",
  "dueDate": "2025-12-31",
  "tags": ["personal", "errands"],
  "createdAt": "2025-01-01T10:00:00.000Z",
  "updatedAt": "2025-01-01T10:00:00.000Z"
}
```

| Field | Type | Values |
|---|---|---|
| `id` | string | UUID v4, auto-generated |
| `title` | string | Required, non-empty |
| `description` | string | Optional, defaults to `""` |
| `completed` | boolean | `true` / `false` |
| `priority` | string | `"high"` / `"medium"` / `"low"` |
| `dueDate` | string \| null | ISO date string or `null` |
| `tags` | string[] | Array of tag strings |
| `createdAt` | string | ISO timestamp, set on creation |
| `updatedAt` | string | ISO timestamp, updated on every write |

---

### `GET /api/todos`

Returns all todos. Supports optional query filters.

**Query Parameters**

| Param | Type | Description |
|---|---|---|
| `search` | string | Filter by title, description, or tags (case-insensitive) |
| `priority` | string | Filter by `high`, `medium`, or `low` |
| `status` | string | `active` (incomplete) or `completed` |

**Example**
```
GET /api/todos?search=groceries&priority=medium&status=active
```

**Response** `200 OK` — Array of todo objects.

---

### `GET /api/todos/:id`

Returns a single todo by ID.

**Response**
- `200 OK` — Todo object.
- `404 Not Found` — `{ "error": "Todo not found" }`

---

### `POST /api/todos`

Creates a new todo.

**Request Body**
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "medium",
  "dueDate": "2025-12-31",
  "tags": ["personal"]
}
```

| Field | Required | Notes |
|---|---|---|
| `title` | ✅ Yes | Must be non-empty |
| `description` | No | Defaults to `""` |
| `priority` | No | Defaults to `"medium"` if omitted or invalid |
| `dueDate` | No | ISO date string or omit for no due date |
| `tags` | No | Array of strings; defaults to `[]` |

**Response**
- `201 Created` — Newly created todo object.
- `400 Bad Request` — `{ "error": "Title is required" }`

---

### `PUT /api/todos/:id`

Fully updates an existing todo. Only include fields you want to update; omitted fields keep their current values.

**Request Body** (all fields optional)
```json
{
  "title": "Updated title",
  "description": "New description",
  "completed": true,
  "priority": "high",
  "dueDate": "2026-01-15",
  "tags": ["work"]
}
```

**Response**
- `200 OK` — Updated todo object.
- `400 Bad Request` — Validation error.
- `404 Not Found` — Todo doesn't exist.

---

### `PATCH /api/todos/:id/toggle`

Toggles the `completed` status (true → false, false → true).

**Response**
- `200 OK` — Updated todo object.
- `404 Not Found` — Todo doesn't exist.

---

### `DELETE /api/todos/:id`

Deletes a single todo by ID.

**Response**
- `200 OK` — `{ "message": "Todo deleted" }`
- `404 Not Found` — Todo doesn't exist.

---

### `DELETE /api/todos?completed=true`

Bulk-deletes all completed todos.

**Query Parameter**: `completed=true` (required)

**Response**
- `200 OK` — `{ "message": "Completed todos cleared", "deleted": 3 }`
- `400 Bad Request` — Missing query param.

---

## Error Format

All errors return JSON:

```json
{ "error": "Description of the error" }
```
