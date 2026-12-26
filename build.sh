#!/usr/bin/env bash
set -o errexit

uv sync --no-dev
cd web && npm ci && npm run build && cd ..
uv run python manage.py collectstatic --noinput
uv run python manage.py migrate --noinput
