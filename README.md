# Assignment 1 — Events API in pure Node.js

| | |
|---|---|
| **Student** | Amir Kudaibergen |
| **Group** | SE-2536 |
| **Last digit of student ID** | 5 |
| **Variant** | 5 — Events, `/api/events`, filter by `city` |

A small REST-style JSON API built with Node.js built-in modules only (`http`, `fs/promises`, `path`, `url`, `crypto`). No Express, no runtime dependencies. Data is stored in `data/events.json`.

## Event fields

| Field | Type | Required | Rules |
|---|---|---|---|
| `title` | string | yes | non-empty |
| `city` | string | yes | non-empty |
| `date` | string | yes | real date in `YYYY-MM-DD` format |
| `capacity` | integer | no | greater than 0 |
| `id`, `createdAt`, `updatedAt` | string | — | set by the server only; client values are ignored |

## Install and run

Requires Node.js 22 or newer.

```bash
npm install      # nothing to download, there are no dependencies
npm start        # node src/server.js
npm run dev      # node --watch src/server.js (restarts on file changes)
```

The server listens on `process.env.PORT`, or on `3000` if it is not set:

```bash
PORT=4000 npm start
```

## Project structure

```
src/
  server.js    creates the HTTP server, request logger, top-level error handling
  router.js    parses the URL, matches method + path (including :id), 404 / 405
  handlers.js  one function per endpoint
  storage.js   readAll() / writeAll() with fs/promises, creates the data file if missing
  validate.js  validation rules for the Events variant
  utils.js     sendJson(), sendError(), parseBody(), HttpError
  config.js    student info, resource name, filter field, port
data/events.json                          sample data (5 records)
postman/assignment1.postman_collection.json
```

## Endpoints

| Method | Path | Action | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | — |
| GET | `/api/events` | List all events, optional `?city=<value>` | 200 | — |
| GET | `/api/events/:id` | Get one event | 200 | 404 |
| POST | `/api/events` | Create an event | 201 + `Location` | 400 |
| PUT | `/api/events/:id` | Replace an event (all required fields) | 200 | 400, 404 |
| PATCH | `/api/events/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/events/:id` | Delete an event | 204 | 404 |

Unknown path → `404`. Known path with an unsupported method → `405` with an `Allow` header. Unexpected error → `500` with a generic message.

### curl examples

```bash
# API info
curl http://localhost:3000/

# List all events
curl http://localhost:3000/api/events

# Filter by city (case-insensitive exact match)
curl "http://localhost:3000/api/events?city=almaty"

# Get one event
curl http://localhost:3000/api/events/54f7e37d-3091-4020-8634-b3d731894c8a

# Create an event
curl -i -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{"title":"Astana Tech Meetup","city":"Astana","date":"2027-01-28","capacity":150}'

# Replace an event
curl -X PUT http://localhost:3000/api/events/54f7e37d-3091-4020-8634-b3d731894c8a \
  -H "Content-Type: application/json" \
  -d '{"title":"Astana Tech Meetup 2","city":"Astana","date":"2027-02-04"}'

# Update only capacity
curl -X PATCH http://localhost:3000/api/events/54f7e37d-3091-4020-8634-b3d731894c8a \
  -H "Content-Type: application/json" \
  -d '{"capacity":200}'

# Delete an event
curl -i -X DELETE http://localhost:3000/api/events/54f7e37d-3091-4020-8634-b3d731894c8a
```

## Response format

```json
{ "data": { "id": "...", "title": "...", "city": "...", "date": "2027-01-28", "capacity": 150, "createdAt": "...", "updatedAt": "..." } }
{ "count": 2, "data": [ ... ] }
{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }
```

Every JSON response has the header `Content-Type: application/json; charset=utf-8`. `204` has an empty body.

## Logging

Every request is logged when the response finishes:

```
[2027-01-20T10:15:30.000Z] POST /api/events 201 - 3ms
```

## Postman

Import `postman/assignment1.postman_collection.json` (Collection v2.1). It contains one request per endpoint (plus a filtered list) and 4 error cases: invalid JSON, validation error, not found, unsupported method. Run the "Endpoints" folder in order: "Create event" saves the new id into the `eventId` collection variable used by the next requests.

## AI usage statement

Claude (Anthropic) was used to generate the initial version of the code, the Postman collection and this README. I reviewed the code, ran and tested every endpoint myself, and can explain how each module works.
