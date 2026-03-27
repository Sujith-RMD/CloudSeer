import React from "react";

export default function Reports() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center mb-4">
        <span className="text-2xl">📊</span>
      </div>
      <h1 className="text-xl font-headline font-bold text-on-surface mb-2">
        Reports
      </h1>
      <p className="text-sm font-body text-on-surface-variant text-center max-w-md">
        Cost intelligence reports and compliance summaries are coming soon. Check back
        after the hackathon.
      </p>
    </div>
  );
}
