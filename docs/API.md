# UNVEIL REST API & Socket.io Reference

- `POST /api/auth/register` — Register creator account (`fullName`, `username`, `email`, `password`, `interests`, `skills`).
- `POST /api/auth/login` — Authenticate and receive JWT + user profile.
- `POST /api/auth/forgot-password` & `POST /api/auth/reset-password` — Reset token workflow.
- `GET /api/users/me` & `PATCH /api/users/me` — Current user profile & settings.
- `GET /api/users/:username` — Public creator profile & portfolio.
- `POST /api/users/:id/follow` — Toggle follow/unfollow and emit notification.
- `GET /api/entries` — Paginated discovery (`type=trending|new|hidden|totd|top`, `category`, `search`, `sort`, `page`, `limit`).
- `POST /api/entries` — Create draft or published talent entry (supports Cloudinary media or external URL).
- `GET /api/entries/:id`, `PATCH /api/entries/:id`, `DELETE /api/entries/:id` — Entry CRUD & view counter.
- `POST /api/entries/:id/vote` — Toggle/cast unique vote (`userId + entryId` unique index), prevent self-vote, emit `vote:updated` over Socket.io.
- `GET/POST /api/entries/:id/comments` & `PATCH/DELETE /api/comments/:commentId` — Threaded comments & replies.
- `POST /api/entries/:id/feedback-chips` — Quick constructive feedback chips (`Great creativity`, `Clear audio`, etc.) & summary.
- `GET/POST /api/competitions`, `POST /api/competitions/:id/register`, `POST /api/competitions/:id/submit`, `POST /api/competitions/:id/score`, `POST /api/competitions/:id/finalize`.
- `GET /api/leaderboards` — Live & snapshotted rankings (`mode=trending|top|competition`, `category`, `period=weekly|monthly|all-time`).
- `GET /api/notifications` & `PATCH /api/notifications/read-all` — Real-time notifications via Socket.io.
- `POST /api/reports` & `GET/PATCH /api/admin/*` — Moderation queue, account suspension, content hiding & `AuditLog`.
