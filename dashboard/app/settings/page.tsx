// Settings Page (v2 UX System)
'use client';

import React from 'react';

export default function SettingsPage() {
  return (
    <div className="rel">
      <div className="mb32">
        <h1 className="s-h">Configuration</h1>
        <p className="s-sub">Global constants, fine-tuning your unique personal agent voice, and API connection tokens.</p>
      </div>

      <div className="nav-pattern mb20">
        <div className="nav-tab active">Identity & Voice</div>
        <div className="nav-tab">Platforms</div>
        <div className="nav-tab">Collaborators</div>
        <div className="nav-tab">Developer</div>
      </div>

      <div className="g2">
        
        {/* Core AI Setting Form */}
        <div className="c flex" style={{ flexDirection: 'column', gap: '20px' }}>
          
          <div>
            <div className="text-sm" style={{ fontWeight: 600, color: 'var(--t1)', marginBottom: '8px' }}>Brand System Prompt</div>
            <div className="text-xs text-muted mb8">The foundational personality block injected into all content generation nodes.</div>
            <textarea className="input" style={{ minHeight: '120px' }} defaultValue="You are an authoritative, yet humble software engineering leader. You speak analytically but use simple analogies. Avoid marketing buzzwords. Prioritize empirical data." />
          </div>
          
          <div>
            <div className="text-sm" style={{ fontWeight: 600, color: 'var(--t1)', marginBottom: '8px' }}>Target Audience Keywords</div>
            <div className="text-xs text-muted mb8">Comma-separated signals for the Audience Intel Agent to track.</div>
            <input type="text" className="input" defaultValue="system design, scalable architecture, engineering management, next.js" />
          </div>

          <div className="div" style={{ margin: '10px 0' }}></div>

          <button className="btn btn-p" style={{ alignSelf: 'flex-start' }}>Save Identity Changes</button>
        </div>

        {/* Outbound Growth Engine Configuration */}
        <div className="c flex" style={{ flexDirection: 'column', gap: '20px' }}>
          
          <div>
            <div className="text-sm flex aic g8" style={{ fontWeight: 600, color: 'var(--t1)', marginBottom: '8px' }}>
              <span className="b-p b-green">Active</span> Outbound Growth Engine Watchlist
            </div>
            <div className="text-xs text-muted mb8">Comma-separated Twitter/X handles. The Outbound Engine will auto-draft technical replies within 2 minutes of them posting.</div>
            <input type="text" className="input" defaultValue="@ylecun, @sama, @rauchg, @leeerob" />
          </div>

          <div className="flex aic g12">
            <div>
              <div className="text-sm" style={{ fontWeight: 600, color: 'var(--t1)', marginBottom: '4px' }}>Max Daily Outbound Drafts</div>
              <input type="number" className="input" defaultValue="15" style={{ maxWidth: '80px' }} />
            </div>
            <div>
              <div className="text-sm" style={{ fontWeight: 600, color: 'var(--t1)', marginBottom: '4px' }}>Reply Delay Mins</div>
              <input type="number" className="input" defaultValue="2" style={{ maxWidth: '80px' }} />
            </div>
          </div>

          <button className="btn btn-ghost" style={{ alignSelf: 'flex-start', border: '1px solid rgba(255,255,255,.1)' }}>Update Watchlist Options</button>
        </div>

        {/* Connection Setup */}
        <div className="flex" style={{ flexDirection: 'column', gap: '16px' }}>
          
          <div className="c2 flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="flex aic g12">
              <div style={{ width: '32px', height: '32px', borderRadius: 'var(--r8)', background: 'var(--b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🔗</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--t1)' }}>LinkedIn OAuth</div>
                <div className="mono text-xs text-muted mt-1">Connected · Expires in 42 days</div>
              </div>
            </div>
            <button className="btn btn-ghost text-xs cursor-pointer">Re-auth</button>
          </div>
          
          <div className="c2 flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="flex aic g12">
              <div style={{ width: '32px', height: '32px', borderRadius: 'var(--r8)', background: 'var(--b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🐦</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--t1)' }}>X / Twitter Basic API</div>
                <div className="mono text-xs text-muted mt-1">Connected · Token valid</div>
              </div>
            </div>
            <button className="btn btn-ghost text-xs cursor-pointer">Disconnect</button>
          </div>

          <div className="c2 flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="flex aic g12">
              <div style={{ width: '32px', height: '32px', borderRadius: 'var(--r8)', background: 'rgba(59,130,246,.1)', border: '1px solid rgba(59,130,246,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>+</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--p)' }}>Connect Platform</div>
                <div className="mono text-xs text-muted mt-1">Instagram, TikTok, YouTube...</div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
