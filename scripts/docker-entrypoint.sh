#!/bin/sh
set -eu

echo "Applying database migrations..."
corepack pnpm db:migrate

echo "Ensuring the administrator account exists..."
corepack pnpm admin:init

echo "Starting the production server..."
exec node dist/index.js
