// Events Page (v2 UX System)
'use client';

import React from 'react';

export default function EventsPage() {
  return (
    <div className="rel">
      <div className="mb32">
        <div className="flex aic g12">
          <h1 className="s-h">Launches & Campaigns</h1>
          <span className="b-p b-blue">1 Upcoming</span>
        </div>
        <p className="s-sub">Multi-phase event lifecycle trackers. The AI adapts content to bridge hype leading up to a release.</p>
      </div>

      <div className="c mb20">
        <div className="c-title flex aic" style={{ justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '18px', marginRight: '8px' }}>🚀</span> 
            Book Launch: "Scaling Monorepos"
          </div>
          <button className="btn btn-ghost text-xs cursor-pointer">Edit Flow</button>
        </div>

        <div className="steps mb32" style={{ marginTop: '24px' }}>
          <div className="step-item"><div className="step-dot done">✓</div><div className="step-line done"></div></div>
          <div className="step-item"><div className="step-dot active">2</div><div className="step-line"></div></div>
          <div className="step-item"><div className="step-dot todo">3</div><div className="step-line"></div></div>
          <div className="step-item"><div className="step-dot todo">4</div></div>
        </div>
        <div className="step-labels">
          <div className="step-label-item done" style={{ fontWeight: 600 }}>Teaser Phase<br/><span style={{ fontWeight: 400, color: 'var(--t3)' }}>Completed</span></div>
          <div className="step-label-item active" style={{ fontWeight: 600 }}>Pre-Order Engine<br/><span style={{ fontWeight: 400, color: 'var(--p)' }}>Running now</span></div>
          <div className="step-label-item todo" style={{ fontWeight: 600 }}>Launch Day<br/><span style={{ fontWeight: 400, color: 'var(--t3)' }}>Oct 12</span></div>
          <div className="step-label-item todo" style={{ fontWeight: 600 }}>Sustain & Digest<br/><span style={{ fontWeight: 400, color: 'var(--t3)' }}>Nov +</span></div>
        </div>

        <div className="div" style={{ margin: '20px 0' }}></div>

        <div className="flex" style={{ flexDirection: 'column', gap: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--t1)' }}>Active Phase Content Pipeline — Pre-Order Engine</div>
          
          <div className="c2 flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="flex aic g12">
              <span className="b-p b-green">Scheduled</span>
              <span className="text-sm">"Why we broke the monolith (Chapter 2 extract)"</span>
            </div>
            <div className="mono text-xs text-muted">Twitter · Tomorrow</div>
          </div>

          <div className="c2 flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="flex aic g12">
              <span className="b-p b-yellow">In Draft</span>
              <span className="text-sm">Pre-order link injection script across high-performing replies</span>
            </div>
            <div className="mono text-xs text-muted">Automated Engine</div>
          </div>
        </div>

      </div>

    </div>
  );
}
