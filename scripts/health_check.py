#!/usr/bin/env python3
import subprocess
import sys
import urllib.request
import urllib.error
from datetime import datetime

# --- Configuration ---
FRONTEND_URL = "http://localhost"
BACKEND_URL = "http://localhost/docs"
DB_CONTAINER = "yegnacart-db"
DB_USER = "postgres"
LOG_FILE = "/home/biruhken/yegnacart/backups/health.log"

def log_message(status: str, service: str, detail: str) -> None:
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{timestamp}] [{status}] {service}: {detail}"
    print(line)
    with open(LOG_FILE, "a") as f:
        f.write(line + "\n")

def check_http(service: str, url: str) -> bool:
    try:
        with urllib.request.urlopen(url, timeout=5) as response:
            code = response.getcode()
            if 200 <= code < 400:
                log_message("OK", service, f"Reachable at {url} (HTTP {code})")
                return True
            log_message("ALERT", service, f"Unexpected status HTTP {code} at {url}")
            return False
    except Exception as e:
        log_message("ALERT", service, f"Failed to reach {url} ({e})")
        return False

def check_postgres() -> bool:
    cmd = ["docker", "exec", DB_CONTAINER, "pg_isready", "-U", DB_USER]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode == 0:
        log_message("OK", "PostgreSQL", result.stdout.strip())
        return True
    log_message("ALERT", "PostgreSQL", result.stderr.strip() or result.stdout.strip())
    return False

if __name__ == "__main__":
    checks = [
        check_postgres(),
        check_http("Backend API", BACKEND_URL),
        check_http("Frontend Web", FRONTEND_URL),
    ]
    if not all(checks):
        sys.exit(1)

