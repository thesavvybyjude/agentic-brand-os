// Engagement Page (v2 UX System)
'use client';

import React from 'react';

export default function EngagementPage() {
  return (
    <div className="rel">
      <div className="flex aic g12 mb32" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="s-h">Engagement Inbox</h1>
          <p className="s-sub" style={{ marginBottom: 0 }}>Unified inbox across 5 platforms. AI auto-drafts replies.</p>
        </div>
        <div className="flex aic g12">
          <div className="text-xs text-muted flex aic g8"><div className="skel" style={{ width: '8px', height: '8px', borderRadius: '50%' }}></div> Live Sync Active</div>
        </div>
      </div>

      <div className="oh" style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '0', border: '1px solid var(--b)', borderRadius: 'var(--r12)', height: 'calc(100vh - 240px)' }}>
        
        {/* Inbox List (40%) */}
        <div style={{ background: 'var(--card2)', borderRight: '1px solid var(--b)', overflowY: 'auto' }}>
          
          <div className="feed-item new-item" style={{ borderRadius: 0, border: 'none', borderBottom: '1px solid var(--b)', cursor: 'pointer', background: 'rgba(59,130,246,.08)', borderLeft: '2px solid var(--p)' }}>
            <div className="flex" style={{ flexDirection: 'column', width: '100%', gap: '8px' }}>
              <div className="flex aic" style={{ justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--t1)' }}>@jane_doe</span>
                <span className="b-p b-green" style={{ fontSize: '9px' }}>Positive</span>
              </div>
              <div className="text-muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Great post! How can I get started with personal branding?
              </div>
            </div>
          </div>

          <div className="feed-item" style={{ borderRadius: 0, border: 'none', borderBottom: '1px solid var(--b)', cursor: 'pointer' }}>
            <div className="flex" style={{ flexDirection: 'column', width: '100%', gap: '8px' }}>
              <div className="flex aic" style={{ justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--t1)' }}>@Samson_Codes</span>
                <span className="b-p b-yellow" style={{ fontSize: '9px', background: 'rgba(234,179,8,.1)' }}>Outbound Opportunity</span>
              </div>
              <div className="text-muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Just dropped my new React compiler. It's 40% faster. Thoughts?
              </div>
            </div>
          </div>

          <div className="feed-item" style={{ borderRadius: 0, border: 'none', borderBottom: '1px solid var(--b)', cursor: 'pointer' }}>
            <div className="flex" style={{ flexDirection: 'column', width: '100%', gap: '8px' }}>
              <div className="flex aic" style={{ justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--t1)' }}>@user_xyz</span>
                <span className="b-p b-red" style={{ fontSize: '9px' }}>High Risk</span>
              </div>
              <div className="text-muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                This is completely wrong because your numbers don't add up...
              </div>
            </div>
          </div>

          <div className="feed-item" style={{ borderRadius: 0, border: 'none', borderBottom: '1px solid var(--b)', cursor: 'pointer' }}>
            <div className="flex" style={{ flexDirection: 'column', width: '100%', gap: '8px' }}>
              <div className="flex aic" style={{ justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--t1)' }}>@marketer42</span>
                <span className="b-p b-gray" style={{ fontSize: '9px' }}>Neutral</span>
              </div>
              <div className="text-muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Could you share the methodology behind this framework?
              </div>
            </div>
          </div>

        </div>

        {/* Conversation View (60%) */}
        <div className="flex" style={{ flexDirection: 'column', background: 'var(--card)' }}>
          
          <div style={{ padding: '20px', borderBottom: '1px solid var(--b)', flex: 1, overflowY: 'auto' }}>
            <div className="text-muted mb12 flex aic g8">
              <span className="b-p b-blue">LinkedIn Comment</span> 
              <span className="mono text-xs">2 hours ago</span>
            </div>
            <div style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--t1)', padding: '16px', background: 'rgba(255,255,255,.03)', borderRadius: 'var(--r8)', borderLeft: '2px solid var(--p)' }}>
              "Great post! How can I get started with personal branding if I'm just starting out? Any resources you recommend?"
            </div>
          </div>

          <div style={{ padding: '20px', background: 'var(--card2)', borderTop: '1px solid var(--b)' }}>
            <div className="mb12 flex aic g8">
              <span style={{ fontSize: '12px', color: 'var(--p)', fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>AI Draft ⚡</span>
              <span className="text-xs text-muted">Confidence: 94%</span>
            </div>
            
            <textarea className="input mb16" style={{ minHeight: '100px', background: 'rgba(0,0,0,.2)' }} defaultValue="Thanks so much Jane! The best place to start is by defining your core niche and documenting your journey — no existing audience needed at first. I'd recommend starting with a weekly LinkedIn post sharing one lesson you learned that week. Keep it simple and consistent!" />

            <div className="flex aic g12" style={{ justifyContent: 'space-between' }}>
              <div className="flex aic g8">
                <button className="btn btn-ghost text-xs">Canned...</button>
                <button className="btn btn-ghost text-xs cursor-pointer">Re-roll AI</button>
              </div>
              <div className="flex aic g12">
                <div className="mono text-xs text-muted">Rate limit: 74/100</div>
                <button className="btn btn-p text-sm">✓ Send Reply</button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
