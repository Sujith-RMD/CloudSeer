import sqlite3
import os

class TimeSeriesStore:
    def __init__(self, db_path=None):
        if db_path is None:
            # Always put the db right next to this script file (in backend/db/cloudseer.db)
            db_path = os.path.join(os.path.dirname(__file__), "cloudseer.db")
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self.create_table()
        self.create_remediations_table()
        self.create_aws_config_table()
        self.ensure_columns()
        self.ensure_remediations_columns()

    def create_aws_config_table(self):
        self.conn.execute("""
            CREATE TABLE IF NOT EXISTS aws_config (
                id INTEGER PRIMARY KEY,
                access_key TEXT,
                secret_key TEXT,
                region TEXT,
                instance_id TEXT,
                updated_at TEXT
            )
        """)
        self.conn.commit()

    def save_aws_config(self, access_key, secret_key, region, instance_id):
        import datetime
        self.conn.execute("DELETE FROM aws_config")  # only one config at a time
        self.conn.execute(
            "INSERT INTO aws_config VALUES (1,?,?,?,?,?)",
            (access_key, secret_key, region, 
             instance_id, datetime.datetime.utcnow().isoformat())
        )
        self.conn.commit()

    def get_aws_config(self):
        cursor = self.conn.execute("SELECT * FROM aws_config WHERE id=1")
        row = cursor.fetchone()
        if not row:
            return None
        return {
            "access_key": row["access_key"],
            "secret_key": row["secret_key"],
            "region": row["region"],
            "instance_id": row["instance_id"]
        }

    def create_table(self):
        self.conn.execute("""
        CREATE TABLE IF NOT EXISTS metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            resource_id TEXT,
            resource_type TEXT,
            cpu REAL,
            cost_usd REAL,
            invocations REAL
        )
        """)
        self.conn.commit()

    def create_remediations_table(self):
        self.conn.execute(
            """
            CREATE TABLE IF NOT EXISTS remediations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                resource_id TEXT NOT NULL,
                action_taken TEXT NOT NULL,
                status TEXT NOT NULL,
                before_cost REAL,
                after_cost REAL,
                details TEXT
            )
            """
        )
        self.conn.commit()

    def ensure_columns(self):
        cursor = self.conn.execute("PRAGMA table_info(metrics)")
        existing = {row[1] for row in cursor.fetchall()}
        additions = {
            "resource_id": "TEXT",
            "resource_type": "TEXT",
            "invocations": "REAL",
            "duration_ms": "REAL",
            "errors": "REAL",
        }
        for column, col_type in additions.items():
            if column not in existing:
                self.conn.execute(f"ALTER TABLE metrics ADD COLUMN {column} {col_type}")
        self.conn.commit()

    def ensure_remediations_columns(self):
        cursor = self.conn.execute("PRAGMA table_info(remediations)")
        existing = {row[1] for row in cursor.fetchall()}
        additions = {
            "before_cost": "REAL",
            "after_cost": "REAL",
            "details": "TEXT",
        }
        for column, col_type in additions.items():
            if column not in existing:
                self.conn.execute(
                    f"ALTER TABLE remediations ADD COLUMN {column} {col_type}"
                )
        self.conn.commit()

    def insert(
        self,
        timestamp,
        cpu,
        cost,
        resource_id=None,
        resource_type="ec2",
        invocations=None,
        duration_ms=None,
        errors=None,
    ):
        self.conn.execute(
            """
            INSERT INTO metrics (timestamp, resource_id, resource_type, cpu, cost_usd, invocations, duration_ms, errors)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (timestamp, resource_id, resource_type, cpu, cost, invocations, duration_ms, errors),
        )
        self.conn.commit()

    def get_all(self, limit: int | None = None):
        query = "SELECT * FROM metrics ORDER BY timestamp ASC"
        if limit:
            query += f" LIMIT {int(limit)}"
        cursor = self.conn.execute(query)
        return cursor.fetchall()

    def get_by_type(self, resource_type: str, limit: int | None = None):
        """Return metrics filtered by resource_type."""
        query = "SELECT * FROM metrics WHERE resource_type = ? ORDER BY timestamp ASC"
        params = [resource_type]
        if limit:
            query += f" LIMIT {int(limit)}"
        cursor = self.conn.execute(query, params)
        return cursor.fetchall()

    def insert_remediation(
        self,
        timestamp,
        resource_id,
        action_taken,
        status,
        before_cost=None,
        after_cost=None,
        details=None,
    ):
        self.conn.execute(
            """
            INSERT INTO remediations (
                timestamp, resource_id, action_taken, status, before_cost, after_cost, details
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (timestamp, resource_id, action_taken, status, before_cost, after_cost, details),
        )
        self.conn.commit()

    def get_remediations(self, limit: int = 20):
        cursor = self.conn.execute(
            """
            SELECT * FROM remediations
            ORDER BY timestamp DESC
            LIMIT ?
            """,
            (int(limit),),
        )
        return cursor.fetchall()