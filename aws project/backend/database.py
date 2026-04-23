import os
import json

from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from sqlalchemy.pool import QueuePool

# ─── Database URL ─────────────────────────────────────────────────────────────
# Set DATABASE_URL=mysql+pymysql://user:password@host:3306/dbname
#
# Default local MySQL configuration
# LOCAL DEV: set DATABASE_URL in your shell, or it falls back to SQLite automatically
# PRODUCTION: set DATABASE_URL in Elastic Beanstalk → Configuration → Environment properties
#   Example: mysql+pymysql://admin:YOUR_PASSWORD@your-rds-endpoint.rds.amazonaws.com:3306/talentai
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./jobportal.db")

# ─── Engine configuration ─────────────────────────────────────────────────────
if DATABASE_URL.startswith("sqlite"):
    # SQLite for local development — no pooling needed
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    # MySQL/RDS — connection pooling for auto-scaling (multiple EB instances)
    engine = create_engine(
        DATABASE_URL,
        poolclass=QueuePool,
        pool_size=5,           # base connections per instance
        max_overflow=10,       # extra connections allowed under load
        pool_timeout=30,       # seconds to wait for a connection before error
        pool_recycle=1800,     # recycle connections every 30 min (avoids stale conn)
        pool_pre_ping=True,    # test connection before use (handles RDS failover)
    )

SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


class Base(DeclarativeBase):
    pass


# ─── Helpers ──────────────────────────────────────────────────────────────────
def _normalize_json_list(value):
    if value in (None, ""):
        return "[]"
    if isinstance(value, list):
        return json.dumps(value)
    if not isinstance(value, str):
        return "[]"
    try:
        parsed = json.loads(value)
    except json.JSONDecodeError:
        parsed = [item.strip() for item in value.split(",") if item.strip()]
    if isinstance(parsed, str):
        parsed = [parsed]
    elif not isinstance(parsed, list):
        parsed = []
    return json.dumps(parsed)


def run_startup_migrations():
    """Placeholder for migrations.
    For MySQL, use tools like Alembic for schema migrations."""
    pass

