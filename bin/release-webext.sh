#!/usr/bin/env zsh

# foxhop extension release — version bump for the Firefox extension surface.
#
# Mirrors bin/release.sh (the CLI line). npm is the version authority: we bump
# webext/package.json via `npm version -w webext`, which the build writes into
# the manifest AMO reads. We commit and push to main; the release itself is then
# run by hand from .github/workflows/release-webext.yml, which signs + uploads
# the listed AMO version and tags `webext-v<ver>`.
#
# The CLI releases on its own line (`cli-v*`) via bin/release.sh; this script only
# touches the extension.
#
# Usage: bin/release-webext.sh <patch|minor|major>

set -euo pipefail

BUMP="${1:-}"
case "$BUMP" in
  patch | minor | major) ;;
  *)
    echo "usage: bin/release-webext.sh <patch|minor|major>" >&2
    exit 1
    ;;
esac

ROOT=$(git rev-parse --show-toplevel)
cd "$ROOT"

branch=$(git rev-parse --abbrev-ref HEAD)
if [[ "$branch" != "main" ]]; then
  echo "✗ releases must be cut from main (on '$branch')" >&2
  exit 1
fi

# Commit any pending work before the version bump.
if [[ -n $(git status --porcelain) ]]; then
  git add -A
  git aicommit
fi

# Bump the extension workspace; the manifest takes its version from there.
npm version "$BUMP" --no-git-tag-version -w webext >/dev/null
VERSION=$(node -p "require('./webext/package.json').version")

git add webext/package.json package-lock.json
git commit -m "🏷️ release(webext): v${VERSION}"
git push origin main

echo "✓ bumped the extension to ${VERSION} on main — nothing is released yet."
echo "  Next, run the release, which signs, uploads to AMO and tags webext-v${VERSION}:"
echo "  gh workflow run release-webext.yml --ref main -f version=${VERSION}"
