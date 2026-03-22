// Dashboard Home (v2 UX System)
'use client';

import React from 'react';

export default function DashboardPage() {
  return (
    <div className="rel">
      <div className="mb32">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--fm)', fontSize: '10px', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--p)', background: 'rgba(59,130,246,.08)', border: '1px solid rgba(59,130,246,.15)', padding: '4px 12px', borderRadius: '99px', marginBottom: '20px' }}>
          <span style={{ width: '6px', height: '6px', background: 'var(--p)', borderRadius: '50%', display: 'inline-block' }}></span>
          Live Overview
        </div>
        <h1 style={{ fontFamily: 'var(--fd)', fontSize: 'clamp(32px, 4vw, 44px)', fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1.05, marginBottom: '14px' }}>
          Good Morning, <span style={{ color: 'var(--p)' }}>Alex.</span>
        </h1>
        <p style={{ color: 'var(--t2)', fontSize: '14px', lineHeight: 1.7, maxWidth: '520px' }}>
          3 items require your attention today. The fleet is fully operational.
        </p>
      </div>

      <div className="g4 mb20">
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-green">Published</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>8</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>↗ +2 from yesterday</div>
        </div>
        
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-yellow">Pending</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>5</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>2 medium · 1 high risk</div>
        </div>
        
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-blue">Unread</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>12</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>↗ 3 require reply</div>
        </div>
        
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-green">System</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>OK</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>12/12 agents active</div>
        </div>
      </div>

      <div className="g2 mb20">
        <div className="c">
          <div className="c-title flex aic g8">
            <span style={{ fontSize: '16px' }}>📅</span> Upcoming Week
          </div>
          <div className="drag-list">
            <div className="drag-item">
              <div className="drag-handle">⋮⋮</div>
              <div className="drag-content"><span className="b-p b-green" style={{ marginRight: '8px' }}>Mon</span>LinkedIn — Latency article</div>
              <div className="drag-time">3:00 PM</div>
            </div>
            <div className="drag-item">
              <div className="drag-handle">⋮⋮</div>
              <div className="drag-content"><span className="b-p b-blue" style={{ marginRight: '8px' }}>Tue</span>X — 5 lessons thread</div>
              <div className="drag-time">10:00 AM</div>
            </div>
            <div className="drag-item">
              <div className="drag-handle">⋮⋮</div>
              <div className="drag-content"><span className="b-p b-yellow" style={{ marginRight: '8px' }}>Thu</span>TikTok — Behind scenes</div>
              <div className="drag-time">7:00 PM</div>
            </div>
          </div>
        </div>

        <div className="c">
          <div className="c-title flex aic g8">
            <span style={{ fontSize: '16px' }}>⚡</span> Platform Pulse
          </div>
          <div className="mb12 flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="text-sm">LinkedIn</div>
            <div className="flex aic g8"><div style={{ width: '120px', height: '6px', background: 'rgba(52,211,153,.2)', borderRadius: '99px' }}><div style={{ width: '80%', height: '100%', background: 'var(--g)', borderRadius: '99px' }}></div></div></div>
            <div className="mono text-xs" style={{ color: 'var(--g)' }}>↗ +12%</div>
          </div>
          <div className="mb12 flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="text-sm">TikTok</div>
            <div className="flex aic g8"><div style={{ width: '120px', height: '6px', background: 'rgba(52,211,153,.2)', borderRadius: '99px' }}><div style={{ width: '60%', height: '100%', background: 'var(--g)', borderRadius: '99px' }}></div></div></div>
            <div className="mono text-xs" style={{ color: 'var(--g)' }}>↗ +24%</div>
          </div>
          <div className="flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="text-sm">X Layer</div>
            <div className="flex aic g8"><div style={{ width: '120px', height: '6px', background: 'rgba(248,113,113,.2)', borderRadius: '99px' }}><div style={{ width: '30%', height: '100%', background: 'var(--d)', borderRadius: '99px' }}></div></div></div>
            <div className="mono text-xs" style={{ color: 'var(--d)' }}>↘ -3%</div>
          </div>
        </div>
      </div>

      <div className="disclosure">
        <div className="disclosure-trigger">
          <span style={{ fontSize: '18px' }}>💡</span>
          <div className="disclosure-trigger-label" style={{ color: 'var(--p)' }}>Learning Insight Detected</div>
          <div className="disclosure-badge">Applied By Brain</div>
        </div>
        <div className="disclosure-content">
          <div className="text-sm text-muted" style={{ paddingBottom: '14px', lineHeight: 1.6 }}>
            "Short videos with captions are performing 40% above historic averages. I have automatically reprioritized video generation pipelines for the rest of the week."
          </div>
        </div>
      </div>
    </div>
  );
}
