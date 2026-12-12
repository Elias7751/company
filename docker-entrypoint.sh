#!/bin/sh
set -e

# The bind-mounted ./data directory is usually created by Docker as root.
# The app runs as the unprivileged "nextjs" user, so make the volume writable
# before dropping privileges. Ignore chown failures (e.g. rootless/NFS setups)
# so the site still starts and the dashboard can report the problem.
mkdir -p /app/data
chown -R nextjs:nodejs /app/data 2>/dev/null || true

exec su-exec nextjs node server.js
