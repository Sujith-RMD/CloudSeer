import sqlite3

class TimeSeriesStore:
    def __init__(self, db_path="cloudseer.db"):
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        self.create_table()

    def create_table(self):
        self.conn.execute("""
        CREATE TABLE IF NOT EXISTS metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            cpu REAL,
            cost_usd REAL
        )
        """)
        self.conn.commit()

    def insert(self, timestamp, cpu, cost):
        self.conn.execute(
            "INSERT INTO metrics (timestamp, cpu, cost_usd) VALUES (?, ?, ?)",
            (timestamp, cpu, cost)
        )
        self.conn.commit()

    def get_all(self):
        cursor = self.conn.execute("SELECT * FROM metrics")
        return cursor.fetchall()