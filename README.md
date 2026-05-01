# Social Network

A full-stack Facebook-like social network built with Go backend and Next.js frontend.

## Features

- ✅ **Authentication** — Register, login, logout with sessions & cookies
- ✅ **Profiles** — Public/private, edit info, avatar upload
- ✅ **Followers** — Follow requests, accept/decline, unfollow
- ✅ **Posts** — Public / followers-only / selected viewers, images/GIFs, comments
- ✅ **Groups** — Create, invite, join requests, posts, comments
- ✅ **Events** — Create events inside groups, Going/Not Going responses
- ✅ **Real-time Chat** — Private messages & group chat via WebSockets
- ✅ **Emojis** — Emoji picker in chat
- ✅ **Notifications** — Real-time via WebSocket: follow requests, group invites, events
- ✅ **Image uploads** — JPEG, PNG, GIF supported
- ✅ **SQLite + Migrations** — 8 migration files, auto-applied on startup
- ✅ **Docker** — Two separate containers, docker-compose for one-command launch

## Quick Start

### With Docker (recommended)

```bash
git clone <your-repo>
cd social-network

docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080

### Without Docker

**Backend:**
```bash
cd backend
go mod download
go run server.go
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Project Structure

```
social-network/
├── backend/
│   ├── pkg/
│   │   ├── db/
│   │   │   ├── migrations/sqlite/    # 16 SQL migration files
│   │   │   └── sqlite/sqlite.go      # DB init + migration runner
│   │   ├── handlers/                 # HTTP handlers
│   │   │   ├── auth.go               # Register, login, logout
│   │   │   ├── users.go              # Profile, search, privacy
│   │   │   ├── followers.go          # Follow system
│   │   │   ├── posts.go              # Feed, CRUD, comments
│   │   │   ├── groups.go             # Groups, events, chat
│   │   │   ├── messages.go           # Private messages
│   │   │   ├── notifications.go      # Notification management
│   │   │   └── upload.go             # File upload helper
│   │   ├── middleware/
│   │   │   └── auth.go               # Session/cookie middleware
│   │   ├── models/
│   │   │   └── models.go             # All data structs
│   │   └── websocket/
│   │       └── hub.go                # WebSocket hub + message routing
│   ├── server.go                     # Main entry, all routes
│   ├── go.mod
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── index.js              # Home feed
│   │   │   ├── login.js              # Login
│   │   │   ├── register.js           # Register
│   │   │   ├── profile/[id].js       # Profile page
│   │   │   ├── groups/
│   │   │   │   ├── index.js          # Groups list
│   │   │   │   └── [id].js           # Group detail
│   │   │   └── chat/index.js         # Private + group chat
│   │   ├── components/
│   │   │   ├── Layout.js             # Auth guard + navbar wrapper
│   │   │   ├── Navbar.js             # Navigation + notifications
│   │   │   ├── PostCard.js           # Post with comments
│   │   │   └── PostForm.js           # Create post with privacy
│   │   ├── context/
│   │   │   ├── AuthContext.js        # User session state
│   │   │   └── WSContext.js          # WebSocket connection
│   │   └── styles/globals.css        # Tailwind + custom classes
│   ├── Dockerfile
│   └── package.json
│
└── docker-compose.yml
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/check | Check session |
| GET | /api/users/:id | Get profile |
| PUT | /api/users/:id | Update profile |
| PUT | /api/users/:id/privacy | Toggle public/private |
| GET | /api/users/search?q= | Search users |
| POST | /api/follow/:id | Send follow request |
| POST | /api/follow/:id/accept | Accept request |
| POST | /api/follow/:id/decline | Decline request |
| POST | /api/unfollow/:id | Unfollow |
| GET | /api/follow-requests | List pending requests |
| GET | /api/posts | Feed |
| POST | /api/posts | Create post |
| GET | /api/posts/:id | Get post |
| DELETE | /api/posts/:id | Delete post |
| GET | /api/posts/:id/comments | Get comments |
| POST | /api/posts/:id/comments | Add comment |
| GET | /api/groups | List groups |
| POST | /api/groups | Create group |
| GET | /api/groups/:id | Group detail |
| POST | /api/groups/:id/invite | Invite user |
| POST | /api/groups/:id/join | Request to join |
| POST | /api/groups/:id/respond-invite | Accept/decline invite |
| PUT | /api/groups/:id/members/:user_id | Accept/decline join request |
| GET/POST | /api/groups/:id/posts | Group posts |
| GET/POST | /api/groups/:id/posts/:post_id/comments | Group comments |
| GET/POST | /api/groups/:id/events | Group events |
| POST | /api/groups/:id/events/:event_id/respond | RSVP event |
| GET | /api/groups/:id/messages | Group chat history |
| GET | /api/messages | Conversations |
| GET | /api/messages/chatable | Chatable users |
| GET | /api/messages/:user_id | Message history |
| GET | /api/notifications | All notifications |
| GET | /api/notifications/unread | Unread count |
| PUT | /api/notifications/read-all | Mark all read |
| PUT | /api/notifications/:id/read | Mark one read |
| WS | /ws | WebSocket |

## WebSocket Message Types

**Send:**
- `private_message` — `{ recipient_id, content }`
- `group_message` — `{ group_id, content }`

**Receive:**
- `private_message` — incoming DM
- `group_message` — incoming group message
- `notification` — all notification types

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 8080 | Backend port |
| DB_PATH | ./social_network.db | SQLite file path |
| MIGRATIONS_PATH | ./pkg/db/migrations/sqlite | Migrations folder |
| NEXT_PUBLIC_API_URL | http://localhost:8080 | Backend URL for frontend |
