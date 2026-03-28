"""Deep analysis of the cost data and forecast accuracy."""
import sys
sys.path.insert(0, '.')

from backend.db.timeseries_store import TimeSeriesStore

store = TimeSeriesStore()
rows = store.get_all()

# Count each cost value
from collections import Counter
cost_counts = Counter()
for r in rows:
    cost_counts[r['cost_usd']] += 1

print("=== COST VALUE DISTRIBUTION ===")
for cost, count in cost_counts.most_common():
    print(f"  cost_usd={cost} -> {count} rows ({count/len(rows)*100:.1f}%)")

print()

# Show transition point
print("=== COST TRANSITION TIMELINE ===")
prev_cost = None
for r in rows:
    if r['cost_usd'] != prev_cost:
        print(f"  CHANGED at {r['timestamp']}: cost_usd = {r['cost_usd']} (was {prev_cost})")
        prev_cost = r['cost_usd']

print()
print("=== WHAT THIS MEANS ===")
print("The cost_usd is NOT derived from actual AWS billing data.")
print("It's a FIXED value from estimate_ec2_cost():")
print("  - Old poller used: estimate_ec2_cost(60)  = 0.0116 * (60/3600) = $0.000193/min")
print("  - New poller uses: estimate_ec2_cost(3600) = 0.0116 * (3600/3600) = $0.0116/hr")
print()
print("The forecast model (Prophet) is seeing:")
print("  1. 7 days of SYNTHETIC data (~$0.010-0.028 with realistic seasonality)")
print("  2. Real data that is just a FLAT constant ($0.0116 or $0.000193)")
print("  3. Prophet blends these and produces ~$0.012-0.013 predictions")
print()
print("VERDICT: The forecast is 'correct' in that Prophet is doing its best,")
print("but it's forecasting a MEANINGLESS signal (a fixed constant).")
print("The cost_usd doesn't vary with actual usage - it's just hourly rate * time period.")
print("For the forecast to be USEFUL, cost should vary based on actual CPU usage,")
print("invocations, or real AWS Cost Explorer data.")
