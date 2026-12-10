#!/usr/bin/env bash
set -euo pipefail

branch="main"
backup_mode="full"
smoke_mode="full"
migration_mode="full"
for argument in "$@"; do
  case "$argument" in
    --fast)
      backup_mode="skip"
      smoke_mode="skip"
      migration_mode="skip"
      ;;
    --code-only)
      # Code-only releases leave production data untouched. Keep the full
      # smoke test, but avoid a multi-gigabyte backup and an unnecessary
      # database-migration command.
      backup_mode="skip"
      migration_mode="skip"
      ;;
    --full)
      backup_mode="full"
      smoke_mode="full"
      ;;
    --skip-smoke)
      smoke_mode="skip"
      ;;
    --migrate)
      migration_mode="full"
      ;;
    --skip-migrate)
      migration_mode="skip"
      ;;
    --smoke)
      smoke_mode="full"
      ;;
    *)
      branch="$argument"
      ;;
  esac
done
server="admin@39.106.199.195"
app_dir="/opt/ln-cubing/app"

ssh_args=()
if [[ -n "${DEPLOY_SSH_KEY:-}" ]]; then
  ssh_args=(-i "$DEPLOY_SSH_KEY" -o IdentitiesOnly=yes)
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "[deploy] Refusing to deploy with an uncommitted local worktree." >&2
  exit 1
fi

target_commit="$(git rev-parse "${branch}^{commit}")"
target_short="${target_commit:0:12}"

echo "[deploy] Branch: ${branch}"
echo "[deploy] Target: ${target_short}"
echo "[deploy] Backup: ${backup_mode}"
echo "[deploy] Smoke test: ${smoke_mode}"
echo "[deploy] Migrations: ${migration_mode}"

# Both remotes must accept the exact local commit before the production
# worktree is changed. The server-side check below catches a stale or
# misconfigured receive target instead of silently rebuilding old code.
git push origin "${branch}"
if [[ -n "${DEPLOY_SSH_KEY:-}" ]]; then
  GIT_SSH_COMMAND="ssh -i $DEPLOY_SSH_KEY -o IdentitiesOnly=yes" git push aliyun "${branch}"
else
  git push aliyun "${branch}"
fi

ssh "${ssh_args[@]}" "$server" bash -s -- "$app_dir" "$branch" "$target_commit" "$backup_mode" "$smoke_mode" "$migration_mode" <<'REMOTE'
set -euo pipefail

app_dir="$1"
branch="$2"
target_commit="$3"
backup_mode="$4"
smoke_mode="$5"
migration_mode="$6"
deploy_started_at="$(date +%s)"
target_short="${target_commit:0:12}"
stage_started_at="$deploy_started_at"

finish_stage() {
  local label="$1"
  local now
  now="$(date +%s)"
  echo "[deploy] ${label}: $((now - stage_started_at))s (total $((now - deploy_started_at))s)"
  stage_started_at="$now"
}

cd "$app_dir"

if [[ -n "$(git status --porcelain)" ]]; then
  echo "[deploy] Refusing to replace a dirty production worktree." >&2
  git status --short >&2
  exit 1
fi

server_ref="$(git rev-parse "refs/heads/${branch}" 2>/dev/null || true)"
if [[ "$server_ref" != "$target_commit" ]]; then
  echo "[deploy] Server branch ${branch} is ${server_ref:-missing}, expected ${target_commit}." >&2
  echo "[deploy] No files or containers were changed." >&2
  exit 1
fi

if [[ "$backup_mode" == "full" ]]; then
  echo "[deploy] Creating a pre-deploy runtime backup."
  sudo "$app_dir/scripts/backup.sh" --keep 7 </dev/null
  finish_stage "Backup complete"
else
  echo "[deploy] Fast mode: skipping the pre-deploy runtime backup."
  finish_stage "Backup skipped"
fi

echo "[deploy] Checking out ${target_short}."
git checkout -B "$branch" "$target_commit"

if [[ "$migration_mode" == "full" ]]; then
  echo "[deploy] Applying database migrations."
  sudo docker compose exec -T web npm run db:migrate </dev/null
  finish_stage "Migrations complete"
else
  echo "[deploy] Fast mode: skipping database migrations."
  finish_stage "Migrations skipped"
fi

echo "[deploy] Building application."
# Never build in .next while `next start` is serving from that directory.
# During a normal Next build, manifests are rewritten in place and live
# requests can briefly see incomplete output. Build in a commit-specific
# staging directory, then swap it only after the build has succeeded.
staged_next_dir=".next-deploy-${target_short}"
previous_next_dir=".next-previous-${target_short}"
if [[ -e "$staged_next_dir" || -e "$previous_next_dir" ]]; then
  echo "[deploy] Refusing to reuse a stale staged build directory." >&2
  exit 1
fi
# TypeScript scans the active build's generated validator because .next/types
# is listed in tsconfig.json. That validator can still import routes deleted by
# the new commit, causing an otherwise clean staged build to fail. It is not
# needed at runtime, so remove only this generated type-checking artifact before
# compiling the isolated replacement build.
sudo rm -f .next/types/validator.ts .next/dev/types/validator.ts
sudo docker compose exec -T -e NEXT_DIST_DIR="$staged_next_dir" web npm run build </dev/null
finish_stage "Build complete"

# Next.js may rewrite these tracked compiler shims according to the
# container's installed version. They are not production source changes and
# must not leave the receive worktree dirty for the next deployment.
if ! git diff --quiet -- next-env.d.ts tsconfig.json; then
  echo "[deploy] Restoring generated Next.js compiler files."
  git restore -- next-env.d.ts tsconfig.json
fi

echo "[deploy] Switching the completed build and restarting web."
# Stop only after the new build is ready. Keep the preceding build until the
# health checks pass so a failed start can be rolled back without rebuilding.
sudo docker compose stop web
if [[ -d .next ]]; then
  sudo mv .next "$previous_next_dir"
fi
sudo mv "$staged_next_dir" .next
sudo docker compose start web
if [[ "$(sudo docker compose ps --status running -q web)" == "" ]]; then
  if [[ -d "$previous_next_dir" ]]; then
    sudo mv .next "${staged_next_dir}.failed"
    sudo mv "$previous_next_dir" .next
    sudo docker compose start web || true
  fi
  echo "[deploy] Web container did not reach the running state." >&2
  exit 1
fi
finish_stage "Application switched"

echo "[deploy] Waiting for health endpoint."
for attempt in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fsSL --max-time 5 http://127.0.0.1:3000/api/health; then
    break
  fi
  if [[ "$attempt" == "10" ]]; then
    echo "[deploy] New build failed health checks; restoring the previous build." >&2
    sudo docker compose stop web || true
    sudo mv .next "${staged_next_dir}.failed" || true
    if [[ -d "$previous_next_dir" ]]; then
      sudo mv "$previous_next_dir" .next
      sudo docker compose start web || true
    fi
    echo "[deploy] Health check did not recover after restart." >&2
    exit 1
  fi
  sleep 2
done

# Keep fast deploys fast, but still prove that the actual public page renders;
# /api/health alone cannot catch a stale or broken Next.js page bundle.
echo "[deploy] Checking public weekly page."
if ! curl -fsSL --max-time 10 http://127.0.0.1:3000/weekly >/dev/null; then
  echo "[deploy] New build did not render the weekly page; restoring the previous build." >&2
  sudo docker compose stop web || true
  sudo mv .next "${staged_next_dir}.failed" || true
  if [[ -d "$previous_next_dir" ]]; then
    sudo mv "$previous_next_dir" .next
    sudo docker compose start web || true
  fi
  echo "[deploy] Weekly page did not render after deployment." >&2
  exit 1
fi
finish_stage "Health and weekly-page checks complete"

# The old build is only disposable after the new server is demonstrably ready.
sudo rm -rf "$previous_next_dir"

if [[ "$smoke_mode" == "full" ]]; then
  echo "[deploy] Running production smoke test."
  sudo docker compose exec -T -e BASE_URL=http://127.0.0.1:3000 web npm run test:smoke </dev/null
  finish_stage "Smoke test complete"
else
  echo "[deploy] Fast mode: skipping the production smoke test."
  finish_stage "Smoke test skipped"
fi

deployed_commit="$(git rev-parse HEAD)"
if [[ "$deployed_commit" != "$target_commit" ]]; then
  echo "[deploy] Worktree changed unexpectedly: ${deployed_commit}, expected ${target_commit}." >&2
  exit 1
fi

timestamp="$(date -Iseconds)"
sudo mkdir -p /opt/ln-cubing/logs
printf '%s branch=%s commit=%s health=ok smoke=%s\n' "$timestamp" "$branch" "$target_commit" "$smoke_mode" \
  | sudo tee -a /opt/ln-cubing/logs/deployments.log >/dev/null

echo "[deploy] Completed: ${target_short}"
echo "[deploy] Elapsed: $(( $(date +%s) - deploy_started_at ))s"
REMOTE
