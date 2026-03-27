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
        self.ensure_columns()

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

    def ensure_columns(self):
        cursor = self.conn.execute("PRAGMA table_info(metrics)")
        existing = {row[1] for row in cursor.fetchall()}
        additions = {
            "resource_id": "TEXT",
            "resource_type": "TEXT",
            "invocations": "REAL",
        }
        for column, col_type in additions.items():
            if column not in existing:
                self.conn.execute(f"ALTER TABLE metrics ADD COLUMN {column} {col_type}")
        self.conn.commit()

    def insert(
        self,
        timestamp,
        cpu,
        cost,
        resource_id=None,
        resource_type="ec2",
        invocations=None,
    ):
        self.conn.execute(
            """
            INSERT INTO metrics (timestamp, resource_id, resource_type, cpu, cost_usd, invocations)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (timestamp, resource_id, resource_type, cpu, cost, invocations),
        )
        self.conn.commit()

    def get_all(self, limit: int | None = None):
        query = "SELECT * FROM metrics ORDER BY timestamp ASC"
        if limit:
            query += f" LIMIT {int(limit)}"
        cursor = self.conn.execute(query)
        return cursor.fetchall()