#!/bin/sh

set -eu

echo "[Redis] Initialisation securisee."

# NON-ROOT VALIDATION

if [ "$(id -u)" -eq 0 ]; then
    echo "[Redis] ERROR: Root execution forbidden." >&2
    exit 1
fi

# PASSWORD VALIDATION

if [ -z "${REDIS_PASSWORD:-}" ]; then
    echo "[Redis] ERROR: Missing password." >&2
    exit 1
fi

if [ "${#REDIS_PASSWORD}" -ne 64 ]; then
    echo "[Redis] ERROR: Invalid password length." >&2
    exit 1
fi

case "$REDIS_PASSWORD" in
    *[!0-9a-f]*)
        echo "[Redis] ERROR: Invalid password format." >&2
        exit 1
        ;;
esac

# SECURE FILE PERMISSIONS

umask 077

# PASSWORD HASH

PASSWORD_HASH=$(printf '%s' "$REDIS_PASSWORD" | sha256sum)

PASSWORD_HASH=${PASSWORD_HASH%% *}

# ACL GENERATION

ACL_FILE="/tmp/users.acl"

printf 'user default reset on #%s ~* &* +@all -@admin -@dangerous +info\n' \
    "$PASSWORD_HASH" > "$ACL_FILE"

chmod 600 "$ACL_FILE"

unset PASSWORD_HASH

unset REDIS_PASSWORD

# DATA DIRECTORY VALIDATION

if [ ! -w /data ]; then
    echo "[Redis] ERROR: Data directory is not writable." >&2
    exit 1
fi

# START REDIS

echo "[Redis] ACL configuration generated."

echo "[Redis] Starting as non-root user."

exec redis-server /etc/redis/redis.conf