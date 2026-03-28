"""Seed consistent demo data and clean stale metrics."""
import sys
import os
import sqlite3
import random
from datetime import datetime, timedelta

# Setup paths
script_dir = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(os.path.dirname(script_dir), "cloudseer.db")

# Also handle running from project root
if not os.path.exists(db_path):
    db_path = os.path.join(script_dir, "cloudseer.db")
if not os.path.exists(db_path):
    db_path = "cloudseer.db"

print(f"Using DB: {db_path}")

conn = sqlite3.connect(db_path)

# Clean ALL old metrics to avoid cost inconsistencies
conn.execute("DELETE FROM metrics")
conn.commit()
print("Cleaned old metrics")

# Seed 2 hours of minute-level data with consistent hourly cost ($0.0116)
INSTANCE_ID = "i-0da3659219976da09"
EC2_COST_PER_HOUR = 0.0116
base_time = datetime.utcnow() - timedelta(hours=2)

for i in range(120):
    ts = base_time + timedelta(minutes=i)
    # Deliberately idle CPU (under 20% threshold)
    cpu = random.uniform(1.0, 4.5)
    cost = EC2_COST_PER_HOUR  # hourly rate, consistent with current backend
    
    conn.execute(
        "INSERT INTO metrics (timestamp, resource_id, resource_type, cpu, cost_usd, invocations) VALUES (?, ?, ?, ?, ?, ?)",
        (ts.strftime("%Y-%m-%dT%H:%M:%SZ"), INSTANCE_ID, "ec2", cpu, cost, 0)
    )

conn.commit()
count = conn.execute("SELECT COUNT(*) FROM metrics").fetchone()[0]
print(f"Seeded {count} data points for {INSTANCE_ID}")
print(f"CPU range: 1.0-4.5% (idle)")
print(f"Cost per point: ${EC2_COST_PER_HOUR}/hr")
conn.close()
