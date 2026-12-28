#!/usr/bin/env bash
set -euo pipefail

# --- Configuration ---
PROJECT_DIR="/home/biruhken/yegnacart"
BACKUP_DIR="$PROJECT_DIR/backups"
CONTAINER_NAME="yegnacart-db"
DB_NAME="SmartStore"
DB_USER="postgres"
RETENTION_DAYS=7
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
BACKUP_FILE="$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.sql.gz"

# --- Execution ---
mkdir -p "$BACKUP_DIR"

echo "[$(date)] Starting backup of database '$DB_NAME'..."

if docker exec "$CONTAINER_NAME" pg_dump -U "$DB_USER" --clean --if-exists "$DB_NAME" | gzip > "$BACKUP_FILE"; then
    # Verify file is not empty
    if [ -s "$BACKUP_FILE" ]; then
        echo "[$(date)] Backup succeeded: $BACKUP_FILE ($(du -h "$BACKUP_FILE" | cut -f1))"
    else
        echo "[$(date)] ERROR: Backup file is empty!" >&2
        rm -f "$BACKUP_FILE"
        exit 1
    fi
else
    echo "[$(date)] ERROR: pg_dump failed!" >&2
    rm -f "$BACKUP_FILE"
    exit 1
fi

# --- Retention Cleanup ---
find "$BACKUP_DIR" -type f -name "${DB_NAME}_*.sql.gz" -mtime +$RETENTION_DAYS -delete
echo "[$(date)] Cleaned up backups older than $RETENTION_DAYS days."
