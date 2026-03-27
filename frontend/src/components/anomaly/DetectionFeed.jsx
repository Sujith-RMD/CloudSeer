import React from "react";
import DetectionCard from "./DetectionCard.jsx";

const detections = [
  {
    title: "Compute Leak — EC2 Idle",
    type: "EC2 · i-0abc123 · us-east-1a",
    severity: "critical",
    confidence: 0.94,
    costImpact: "$2.40/hr",
    claudeSummary:
      "Your EC2 instance i-0abc123 has been idle for 47 minutes. Estimated waste: $2.40/hr. Stopping it now would save approximately $172/month. No active SSH connections or CPU tasks detected.",
  },
  {
    title: "Orphaned EBS Volumes",
    type: "EBS · 3 volumes · us-east-1",
    severity: "high",
    confidence: 0.91,
    costImpact: "$838/yr",
    claudeSummary:
      "Snapshot created and volume detached/deleted successfully. Estimated annual recovery: $10,074.00.",
  },
  {
    title: "SQS Queue Storm",
    type: "SQS · checkout-queue · us-east-1",
    severity: "critical",
    confidence: 0.89,
    costImpact: "$4.20/hr",
    claudeSummary:
      "Message volume has increased by 420%. This correlates with a failed deployment in checkout-service. Reverting the deployment would normalize costs immediately.",
  },
];

export default function DetectionFeed() {
  return (
    <div className="space-y-4">
      {detections.map((d, i) => (
        <DetectionCard key={i} index={i} {...d} />
      ))}
    </div>
  );
}
