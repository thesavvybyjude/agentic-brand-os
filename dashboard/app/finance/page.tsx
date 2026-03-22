// Finance Page (v2 UX System)
'use client';

import React from 'react';

export default function FinancePage() {
  return (
    <div className="rel">
      <div className="mb32">
        <div className="flex aic g12">
          <h1 className="s-h">Finance & Sponsors</h1>
          <span className="b-p b-green">Payout Ready</span>
        </div>
        <p className="s-sub">Direct attribution models, sponsor pipelines, and scheduled course payouts.</p>
      </div>

      <div className="g3 mb20">
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-green">Net Revenue 30d</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>$14,250</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>↗ 12% vs last month</div>
        </div>
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-blue">Sponsorship MRR</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>$8,500</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>3 active contracts</div>
        </div>
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-yellow">Pending Clearing</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>$2,100</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>Releases in 2 days</div>
        </div>
      </div>

      <div className="c mb20">
        <div className="c-title">Sponsorship Pipeline</div>
        <div className="drag-list">
          
          <div className="drag-item">
            <div className="drag-handle">⋮⋮</div>
            <div className="drag-content flex aic" style={{ justifyContent: 'space-between', width: '100%' }}>
              <div>
                <span className="b-p b-green" style={{ marginRight: '8px' }}>Active</span>
                <span style={{ fontWeight: 600 }}>Vercel Engineering</span>
              </div>
              <div className="flex aic g12">
                <span className="mono text-xs text-muted">2 of 4 posts</span>
                <span style={{ fontWeight: 700 }}>$4,000</span>
              </div>
            </div>
          </div>
          
          <div className="drag-item">
            <div className="drag-handle">⋮⋮</div>
            <div className="drag-content flex aic" style={{ justifyContent: 'space-between', width: '100%' }}>
              <div>
                <span className="b-p b-yellow" style={{ marginRight: '8px' }}>Drafting</span>
                <span style={{ fontWeight: 600 }}>Supabase</span>
              </div>
              <div className="flex aic g12">
                <span className="mono text-xs text-muted">0 of 2 posts</span>
                <span style={{ fontWeight: 700 }}>$2,500</span>
              </div>
            </div>
          </div>

          <div className="drag-item" style={{ opacity: 0.7 }}>
            <div className="drag-handle">⋮⋮</div>
            <div className="drag-content flex aic" style={{ justifyContent: 'space-between', width: '100%' }}>
              <div>
                <span className="b-p b-gray" style={{ marginRight: '8px' }}>Negotiating</span>
                <span style={{ fontWeight: 600 }}>Railway</span>
              </div>
              <div className="flex aic g12">
                <span className="mono text-xs text-muted">Pending quote</span>
                <span style={{ fontWeight: 700 }}>$2,000</span>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
