import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useMemo } from "react";

export function CostBreakdown({ metrics }) {
  const { costBreakdown, totalMonthly } = useMemo(() => {
    let ec2Cost = 0;
    let lambdaCost = 0;
    
    if (metrics && metrics.resources) {
      metrics.resources.forEach(r => {
        const points = r.metrics || [];
        if (points.length > 0) {
          const latest = points[points.length - 1];
          const hourlyCost = Number(latest.cost_usd || 0);
          const monthly = hourlyCost * 24 * 30; // Extrapolate to monthly
          
          if (r.type === 'lambda') {
            lambdaCost += monthly;
          } else {
            ec2Cost += monthly;
          }
        }
      });
    }

    const total = ec2Cost + lambdaCost;
    
    // Provide defaults if no data
    if (total === 0) {
      return {
        costBreakdown: [
          { name: 'EC2 Compute', value: 0, color: '#7aa2ff' },
          { name: 'Lambda Functions', value: 0, color: '#34d399' }
        ],
        totalMonthly: 0
      };
    }

    return {
      costBreakdown: [
        { name: 'EC2 Compute', value: Number(ec2Cost.toFixed(2)), color: '#7aa2ff' },
        { name: 'Lambda Functions', value: Number(lambdaCost.toFixed(2)), color: '#34d399' }
      ],
      totalMonthly: Number(total.toFixed(2))
    };
  }, [metrics]);

  return (
    <div style={{
      background: "#111827", border: "1px solid rgba(0,212,255,0.15)",
      borderRadius: "12px", padding: "24px"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
        <div>
          <div style={{ fontFamily: "monospace", fontSize: "10px", color: "#6B7A99", letterSpacing: "0.12em" }}>
            MONTHLY COST BREAKDOWN
          </div>
          <div style={{ marginTop: "4px" }}>
            <span style={{fontSize: '28px', fontWeight: '800', 
                          color: 'var(--text-primary)',
                          fontFamily: 'JetBrains Mono, monospace'}}>
              ${totalMonthly.toFixed(2)}
            </span>
            <span style={{fontSize: '13px', color: 'var(--text-tertiary)', 
                          marginLeft: '6px'}}>/mo projected</span>
          </div>
        </div>
        <div style={{
          background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)",
          borderRadius: "8px", padding: "6px 12px", height: "fit-content",
          fontFamily: "monospace", fontSize: "11px", color: "#FF4757"
        }}>
          ↑ 12% vs last month
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={costBreakdown} cx="50%" cy="50%"
            innerRadius={55} outerRadius={85}
            paddingAngle={3} dataKey="value"
          >
            {costBreakdown.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const item = payload[0];
              return (
                <div style={{
                  background: '#1f1f23',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  fontSize: '12px',
                  fontFamily: 'JetBrains Mono, monospace',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
                }}>
                  <div style={{color: '#8b8a96', marginBottom: '4px', fontSize: '11px'}}>
                    {item.name}
                  </div>
                  <div style={{color: '#f1f0f5', fontWeight: '600'}}>
                    ${item.value}/mo
                  </div>
                </div>
              );
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div style={{display:'flex', gap:'20px', justifyContent:'center', 
                   marginTop:'16px'}}>
        {costBreakdown.map(item => (
          <div key={item.name} style={{display:'flex', alignItems:'center', 
                                        gap:'6px'}}>
            <div style={{
              width:'8px', height:'8px', borderRadius:'50%', 
              background: item.color, flexShrink:0
            }}/>
            <span style={{
              fontSize:'11px', color:'var(--text-tertiary)',
              fontFamily:'JetBrains Mono, monospace'
            }}>{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}