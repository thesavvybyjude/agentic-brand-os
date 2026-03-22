// Queue Page (v2 UX System)
'use client';

import React, { useState } from 'react';

export default function QueuePage() {
  const [selected, setSelected] = useState(0);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelected(s => s + 1);
    else setSelected(s => Math.max(0, s - 1));
  };

  return (
    <div className="rel">
      <div className="mb32">
        <h1 className="s-h">Queue Review</h1>
        <p className="s-sub">Review and approve pending content. High risk content requires manual intervention.</p>
      </div>

      {/* Filter Header */}
      <div className="flex aic g12 mb20">
        <input type="text" className="input" placeholder="Search pending..." style={{ maxWidth: '250px' }} />
        <select className="input" style={{ maxWidth: '140px', cursor: 'pointer' }}>
          <option>All Platforms</option>
          <option>LinkedIn</option>
          <option>TikTok</option>
        </select>
        <select className="input" style={{ maxWidth: '140px', cursor: 'pointer' }}>
          <option>Risk: All</option>
          <option>High Risk</option>
          <option>Low Risk</option>
        </select>
      </div>

      {/* Bulk Action Pattern */}
      {selected > 0 && (
        <div style={{ background: 'rgba(59,130,246,.08)', border: '1px solid rgba(59,130,246,.2)', borderRadius: 'var(--r8)', padding: '8px 12px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '11px', color: 'var(--p)', fontWeight: 600 }}>{selected} selected</span>
          <button className="btn btn-g" style={{ fontSize: '11px', padding: '4px 10px' }}>✓ Approve All</button>
          <button className="btn btn-r" style={{ fontSize: '11px', padding: '4px 10px' }}>✕ Reject All</button>
          <button className="btn btn-ghost" style={{ fontSize: '11px', padding: '4px 10px' }} onClick={() => setSelected(0)}>Clear</button>
        </div>
      )}

      {/* Post List */}
      <div className="flex" style={{ flexDirection: 'column', gap: '12px' }}>
        
        {/* Swipe Card / Inline Edit Combo Pattern 1: High Risk */}
        <div className="c2 swipe-card" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ paddingTop: '8px' }}>
            <input type="checkbox" onChange={handleSelect} style={{ accentColor: 'var(--p)', width: '16px', height: '16px', cursor: 'pointer' }} />
          </div>
          <div className="w-full">
            <div className="inline-editor">
              <div className="inline-preview">
                <div className="flex aic g8 mb8">
                  <span className="b-p b-red">High Risk</span>
                  <span className="b-p b-gray">LinkedIn</span>
                </div>
                
                {/* A/B Hooks Selector */}
                <div style={{ background: 'var(--card2)', padding: '12px', borderRadius: 'var(--r8)', marginBottom: '12px', border: '1px solid rgba(59,130,246,.2)' }}>
                  <div className="text-xs text-muted mb8 flex aic" style={{ justifyContent: 'space-between' }}>
                    <span>⚡ Select Best Hook (A/B Test)</span>
                    <span style={{ color: 'var(--g)' }}>Predicted +14% CTR</span>
                  </div>
                  <div className="flex g8 mb8" style={{ flexDirection: 'column' }}>
                    <div className="flex aic g8">
                      <input type="radio" name="hook-1" defaultChecked />
                      <span className="text-sm">"Breaking: Our competitor just quietly abandoned their flagship product."</span>
                    </div>
                    <div className="flex aic g8">
                      <input type="radio" name="hook-1" />
                      <span className="text-sm">"The monolith is dying. Here's what their silent deprecation means."</span>
                    </div>
                    <div className="flex aic g8">
                      <input type="radio" name="hook-1" />
                      <span className="text-sm">"I spent 3 hours analyzing the competitor's structural failure. 3 lessons learned:"</span>
                    </div>
                  </div>
                </div>

                <div className="text-sm">
                  "Here's why this changes everything for the industry..."
                </div>
                <div className="text-xs text-muted" style={{ marginTop: '8px' }}>Click card to safely edit inline before approval.</div>
              </div>
            </div>
            <div className="flex aic g8" style={{ marginTop: '12px' }}>
              <button className="btn btn-g text-xs" style={{ padding: '4px 10px' }}>✓ Approve</button>
              <button className="btn btn-r text-xs" style={{ padding: '4px 10px' }}>✕ Reject</button>
            </div>
          </div>
        </div>

        {/* Post 2: Low Risk */}
        <div className="c2 swipe-card" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ paddingTop: '8px' }}>
            <input type="checkbox" onChange={handleSelect} style={{ accentColor: 'var(--p)', width: '16px', height: '16px', cursor: 'pointer' }} />
          </div>
          <div className="w-full">
            <div className="inline-editor">
              <div className="inline-preview">
                <div className="flex aic g8 mb8">
                  <span className="b-p b-green">Low Risk</span>
                  <span className="b-p b-gray">TikTok</span>
                </div>
                "5 things I wish I knew before starting my personal brand — thread with real numbers and lessons..."
              </div>
            </div>
            <div className="flex aic g8" style={{ marginTop: '12px' }}>
              <button className="btn btn-g text-xs" style={{ padding: '4px 10px' }}>✓ Approve</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
