import { useState, useEffect } from 'react';

export default function Settings() {
  const [region, setRegion] = useState(
    localStorage.getItem('aws_region') || 'ap-south-1'
  );
  const [instanceId, setInstanceId] = useState(
    localStorage.getItem('aws_instance_id') || ''
  );
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('aws_region', region);
    localStorage.setItem('aws_instance_id', instanceId);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{padding: '28px 24px', maxWidth: '600px'}}>
      <div style={{marginBottom: '28px'}}>
        <h1 style={{
          fontSize: '22px', fontWeight: '800',
          letterSpacing: '-0.02em', color: 'var(--text-primary)',
          marginBottom: '4px'
        }}>Settings</h1>
        <p style={{fontSize: '13px', color: 'var(--text-tertiary)'}}>
          Manage your AWS connection and monitoring preferences.
        </p>
      </div>

      {/* AWS Configuration */}
      <div style={{
        background: 'var(--surface-low)',
        border: '1px solid var(--border)',
        borderRadius: '12px', padding: '24px',
        marginBottom: '16px'
      }}>
        <h2 style={{
          fontSize: '14px', fontWeight: '600',
          color: 'var(--text-primary)', marginBottom: '4px'
        }}>AWS Configuration</h2>
        <p style={{
          fontSize: '12px', color: 'var(--text-tertiary)',
          marginBottom: '20px'
        }}>
          Connected to live AWS account.
        </p>

        <div style={{marginBottom: '16px'}}>
          <label style={{
            display: 'block', fontSize: '11px', fontWeight: '600',
            letterSpacing: '0.08em', textTransform: 'uppercase',
            color: 'var(--text-tertiary)', marginBottom: '8px'
          }}>Region</label>
          <input
            value={region}
            onChange={e => setRegion(e.target.value)}
            style={{
              width: '100%', padding: '10px 14px',
              background: 'var(--surface-mid)',
              border: '1px solid var(--border)',
              borderRadius: '8px', color: 'var(--text-primary)',
              fontSize: '13px', outline: 'none',
              fontFamily: 'JetBrains Mono, monospace'
            }}
          />
        </div>

        <div style={{marginBottom: '20px'}}>
          <label style={{
            display: 'block', fontSize: '11px', fontWeight: '600',
            letterSpacing: '0.08em', textTransform: 'uppercase',
            color: 'var(--text-tertiary)', marginBottom: '8px'
          }}>EC2 Instance ID</label>
          <input
            value={instanceId}
            onChange={e => setInstanceId(e.target.value)}
            style={{
              width: '100%', padding: '10px 14px',
              background: 'var(--surface-mid)',
              border: '1px solid var(--border)',
              borderRadius: '8px', color: 'var(--text-primary)',
              fontSize: '13px', outline: 'none',
              fontFamily: 'JetBrains Mono, monospace'
            }}
          />
        </div>

        <button
          onClick={handleSave}
          style={{
            padding: '10px 20px', borderRadius: '8px',
            fontSize: '12px', fontWeight: '600', cursor: 'pointer',
            border: 'none', transition: 'all 0.15s',
            background: saved
              ? 'rgba(52,211,153,0.15)'
              : 'linear-gradient(135deg, #4d7bff, #7aa2ff)',
            color: saved ? '#34d399' : 'white',
            boxShadow: saved ? 'none' : '0 4px 12px rgba(122,162,255,0.25)'
          }}
        >
          {saved ? '✓ Saved' : 'Save Changes'}
        </button>
      </div>

      {/* Monitoring settings */}
      <div style={{
        background: 'var(--surface-low)',
        border: '1px solid var(--border)',
        borderRadius: '12px', padding: '24px'
      }}>
        <h2 style={{
          fontSize: '14px', fontWeight: '600',
          color: 'var(--text-primary)', marginBottom: '4px'
        }}>Monitoring</h2>
        <p style={{fontSize: '12px', color: 'var(--text-tertiary)',
                   marginBottom: '16px'}}>
          CloudWatch polling every 60 seconds. Anomaly detection threshold: 85%.
        </p>

        <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
          {[
            ['Poll Interval', '60 seconds'],
            ['Anomaly Threshold', '85% confidence'],
            ['Auto-execute Remediation', 'Manual approval required'],
            ['Claude Summary Cache', '120 seconds TTL'],
          ].map(([label, value]) => (
            <div key={label} style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 0',
              borderBottom: '1px solid var(--border)'
            }}>
              <span style={{fontSize: '13px', color: 'var(--text-secondary)'}}>
                {label}
              </span>
              <span style={{
                fontSize: '12px', fontWeight: '500',
                color: 'var(--text-tertiary)',
                fontFamily: 'JetBrains Mono, monospace'
              }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}