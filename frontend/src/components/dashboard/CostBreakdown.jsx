import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#00D4FF", "#00FFA3", "#FFB700", "#FF4757"];

export const costBreakdownData = [
  { name: 'EC2 Compute', value: 8.35, color: '#7aa2ff' },
  { name: 'Lambda Functions', value: 0.50, color: '#34d399' },
];
export const totalMonthlyData = costBreakdownData.reduce((sum, item) => sum + item.value, 0);

export function CostBreakdown({ metrics }) {
  const costBreakdown = costBreakdownData;
  const totalMonthly = totalMonthlyData;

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