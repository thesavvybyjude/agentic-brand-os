// Health Page (v2 UX System)
'use client';

import React from 'react';

export default function MonitorPage() {
  return (
    <div className="rel">
      <div className="mb32">
        <h1 className="s-h">System Health</h1>
        <p className="s-sub">Monitor the swarm of 12 autonomous micro-agents and overarching API constraints.</p>
      </div>

      <div className="g3 mb32">
        
        {/* Agent 1 */}
        <div className="c2 flex aic g12">
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--g)', boxShadow: '0 0 0 4px rgba(52,211,153,.2)' }}></div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--t1)' }}>Content Writer</div>
            <div className="mono text-xs text-muted mt-1">Active · 2s ago</div>
          </div>
        </div>

        {/* Agent 2 */}
        <div className="c2 flex aic g12">
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--g)', boxShadow: '0 0 0 4px rgba(52,211,153,.2)' }}></div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--t1)' }}>Audience Intel</div>
            <div className="mono text-xs text-muted mt-1">Active · 1s ago</div>
          </div>
        </div>
        
        {/* Agent 3 */}
        <div className="c2 flex aic g12">
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--g)', boxShadow: '0 0 0 4px rgba(52,211,153,.2)' }}></div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--t1)' }}>Trend Monitor</div>
            <div className="mono text-xs text-muted mt-1">Active · 4s ago</div>
          </div>
        </div>

        {/* Agent 4 */}
        <div className="c2 flex aic g12">
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--w)', boxShadow: '0 0 0 4px rgba(251,191,36,.2)' }}></div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--t1)' }}>Engagement</div>
            <div className="mono text-xs text-muted mt-1">Degraded · 12s ago</div>
          </div>
        </div>

        {/* Agent 5 */}
        <div className="c2 flex aic g12">
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--d)', boxShadow: '0 0 0 4px rgba(248,113,113,.2)' }}></div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--d)' }}>Analytics</div>
            <div className="mono text-xs text-muted mt-1">Offline · restart pending</div>
          </div>
        </div>

        {/* Agent 6 */}
        <div className="c2 flex aic g12">
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--g)', boxShadow: '0 0 0 4px rgba(52,211,153,.2)' }}></div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--t1)' }}>Brand Guard</div>
            <div className="mono text-xs text-muted mt-1">Active · 3s ago</div>
          </div>
        </div>
      </div>

      <div className="g2 mb32">
        <div className="c">
          <div className="c-title flex aic g8">
            <span style={{ fontSize: '16px' }}>🔑</span> API Rate Limits
          </div>
          
          <div className="mb12">
            <div className="flex aic mb8" style={{ justifyContent: 'space-between' }}><span className="text-sm">Groq / Llama 3</span><span className="mono text-xs text-muted">T5 Bucket</span></div>
            <div style={{ width: '100%', height: '6px', background: 'rgba(52,211,153,.2)', borderRadius: '99px' }}><div style={{ width: '22%', height: '100%', background: 'var(--g)', borderRadius: '99px' }}></div></div>
          </div>
          <div className="mb12">
            <div className="flex aic mb8" style={{ justifyContent: 'space-between' }}><span className="text-sm">Anthropic / Opus</span><span className="mono text-xs text-muted">Tier 4</span></div>
            <div style={{ width: '100%', height: '6px', background: 'rgba(52,211,153,.2)', borderRadius: '99px' }}><div style={{ width: '68%', height: '100%', background: 'var(--w)', borderRadius: '99px' }}></div></div>
          </div>
          <div>
            <div className="flex aic mb8" style={{ justifyContent: 'space-between' }}><span className="text-sm">Twitter/X API v2</span><span className="mono text-xs text-muted">Basic</span></div>
            <div style={{ width: '100%', height: '6px', background: 'rgba(52,211,153,.2)', borderRadius: '99px' }}><div style={{ width: '92%', height: '100%', background: 'var(--d)', borderRadius: '99px' }}></div></div>
          </div>
        </div>

        <div className="c">
          <div className="c-title flex aic g8">
            <span style={{ fontSize: '16px' }}>📋</span> Error Traces
          </div>
          <div className="disclosure" style={{ marginBottom: '8px' }}>
            <div className="disclosure-trigger">
              <span className="b-p b-red" style={{ marginRight: '10px' }}>E_TIMEOUT</span>
              <div className="disclosure-trigger-label" style={{ color: 'var(--t1)' }}>Analytics · Token Fetch</div>
              <div className="mono text-xs text-muted">14s ago</div>
            </div>
          </div>
          
          <div className="disclosure" style={{ marginBottom: '8px' }}>
            <div className="disclosure-trigger">
              <span className="b-p b-yellow" style={{ marginRight: '10px' }}>W_RATE</span>
              <div className="disclosure-trigger-label" style={{ color: 'var(--t1)' }}>Engagement · Twitter Fetch</div>
              <div className="mono text-xs text-muted">2m ago</div>
            </div>
          </div>
        </div>

        <div className="c">
          <div className="c-title flex aic g8">
            <span style={{ fontSize: '16px' }}>🛡</span> Global Error Recovery Log
          </div>
          
          <div className="c2 flex aic" style={{ justifyContent: 'space-between', padding: '10px', marginBottom: '8px' }}>
            <div className="flex" style={{ flexDirection: 'column', gap: '4px' }}>
              <div className="flex aic g8">
                <span className="b-p b-red" style={{ fontSize: '9px' }}>API Downtime</span>
                <span style={{ fontSize: '12px', fontWeight: 600 }}>LinkedIn Publish Failed</span>
              </div>
              <div className="text-xs text-muted">Execution ID: #883921</div>
            </div>
            <div className="flex" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
               <span className="b-p b-green">Fell back to Evergreen #4</span>
               <span className="mono text-xs text-muted">Recovered 10m ago</span>
            </div>
          </div>
          
          <div className="c2 flex aic" style={{ justifyContent: 'space-between', padding: '10px' }}>
            <div className="flex" style={{ flexDirection: 'column', gap: '4px' }}>
              <div className="flex aic g8">
                <span className="b-p b-yellow" style={{ fontSize: '9px' }}>Token Expiry</span>
                <span style={{ fontSize: '12px', fontWeight: 600 }}>X Auth Terminated</span>
              </div>
              <div className="text-xs text-muted">Execution ID: #990142</div>
            </div>
            <div className="flex" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
               <span className="b-p b-red">Alert Sent</span>
               <span className="mono text-xs text-muted">Pending User Refresh</span>
            </div>
          </div>
          
        </div>
      </div>

      <div className="c2" style={{ border: '1px solid rgba(248,113,113,.2)', background: 'rgba(248,113,113,.04)' }}>
        <p className="text-sm text-muted mb12">In the event of a brand crisis or systemic failure, you can halt the entire pipeline.</p>
        <button className="crisis-btn">⚠ Emergency Stop — Pause All Publishing</button>
      </div>

    </div>
  );
}
