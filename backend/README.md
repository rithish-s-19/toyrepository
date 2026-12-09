# ToyJoy backend

The frontend and backend use native ES modules (`import`/`export`). The Express API stores toys, users, tasks, workspace activity, and chat messages in MongoDB through Mongoose.

## Run locally

1. Create `backend/.env` and set `MONGO_URI` (or `MONGODB_URI`) to your MongoDB connection string and `JWT_SECRET` to a long, random value. Set `GEMINI_API_KEY` to enable the chatbot.
2. From the repository root, run `npm install --prefix backend`.
3. Start the API with `npm --prefix backend run dev`.
4. Start the React app with `npm --prefix frontend run dev`. Vite proxies `/api` and Socket.IO requests to `http://localhost:5000`.

The server does not start if MongoDB is not configured or cannot be reached.
The backend and Vite proxy use port `5000` by default. To use a custom backend port, set `PORT` for the backend and `VITE_API_PROXY_TARGET` (for example, `http://localhost:5002`) before starting Vite. If the selected backend port is already in use, startup reports the conflict and exits cleanly instead of throwing an unhandled `EADDRINUSE` error.

## API

| Resource | Routes |
| --- | --- |
| Toys | Authenticated: `GET /api/toys`, `GET /api/toys/:id`; admin-only: `POST /api/toys`, `PUT/PATCH /api/toys/:id`, `DELETE /api/toys/:id` |
| Users | Public: `POST /api/users/register`, `POST /api/users/login`; authenticated: `GET /api/users/profile`, `POST /api/users/logout`; admin-only: remaining user routes |
| Tasks | Admin-only: all task routes, including `POST /api/tasks/:id/attachment` |
| Assistant | Authenticated: `POST /api/ai/chat` |
| Workspace | Authenticated: `GET /api/workspace`; Socket.IO chat events |

Request bodies are restricted to each resource's supported fields and validated by the Mongoose schemas. The `ToyJoy API.postman_collection.json` collection exercises toy CRUD against `http://localhost:5000`.

### Authentication

Registration hashes passwords with bcrypt and always creates a `student` role; it does not sign the user in automatically. After registration, sign in from the login page. Login issues an HTTP-only JWT cookie, and application pages require a valid session. Do not store JWTs in browser storage.

Set `JWT_SECRET` in `backend/.env`. Configure `NODE_ENV=production` when deployed over HTTPS. Public registration must never accept a role field. To bootstrap the first admin, promote a trusted account directly in MongoDB by changing its `role` to `admin`; only admins can manage toys, users, and tasks.

| Authentication route | Purpose |
| --- | --- |
| `POST /api/users/register` | Create a bcrypt-hashed student account |
| `POST /api/users/login` | Verify email/password and set an HTTP-only JWT cookie |
| `GET /api/users/profile` | Retrieve the authenticated user's profile |
| `POST /api/users/logout` | Clear the JWT cookie |

### ToyJoy AI assistant

Set `GEMINI_API_KEY` in `backend/.env` to enable the authenticated assistant at `/assistant`. The backend sends questions to Gemini, strips HTML from the returned answer, and limits each client to five requests per minute. Questions are limited to 2,000 characters. Keep the key on the backend; never add it to frontend environment variables.

### Task image attachments

Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `backend/.env`. Send a `multipart/form-data` request to `POST /api/tasks/:id/attachment` with one image in the `attachment` field. JPEG, PNG, GIF, and WebP files up to 5 MB are accepted. The response includes the task's `attachmentUrl`, saved as Cloudinary's HTTPS `secure_url` in MongoDB.

### Live workspace feed and chat

The authenticated workspace at `/notifications` shows recent toy/task changes and live chat. The main dashboard also displays the Socket.IO connection state and number of authenticated workspace members online. Socket.IO authenticates with the same HTTP-only `token` cookie as the API; no browser-stored JWT is used. `GET /api/workspace` returns the latest activity and chat history (up to 50 entries of each by default, maximum 100). Chat is sent with the `chat:send` Socket.IO event as `{ "message": "..." }`; clients receive `chat:message`, `workspace:activity`, and `workspace:presence` events. Messages are limited to 1,000 characters and 20 per authenticated user per minute. Toy/task changes, HTTP requests, authentication events, chat messages, socket connections/disconnections, and rejected chat sends are recorded as structured Winston JSON lines in `backend/logs/activity.log`. Successful socket lifecycle entries use the messages `user connected` and `user disconnected`. Errors are also written to `backend/logs/error.log`. Passwords, tokens, request bodies, and chat contents are not logged.
