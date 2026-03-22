// Analytics Page (v2 UX System)
'use client';

import React from 'react';

export default function AnalyticsPage() {
  return (
    <div className="rel">
      <div className="mb32">
        <h1 className="s-h">Growth Analytics</h1>
        <p className="s-sub">Compound audience insights and normalized cross-platform engagement rates.</p>
      </div>

      <div className="g4 mb20">
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-blue">Total Audience</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>84.2K</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>↗ +1.2K this week</div>
        </div>
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-green">Avg Engagement</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>4.8%</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>Top 5% in industry</div>
        </div>
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-yellow">Impressions</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>1.2M</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>↗ +150K this month</div>
        </div>
        <div className="c2">
          <div className="flex aic g8 mb8">
            <span className="b-p b-gray">Conversion</span>
          </div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '32px', fontWeight: 800 }}>2.1%</div>
          <div className="text-xs text-muted" style={{ marginTop: '8px' }}>Profile visits → Link click</div>
        </div>
      </div>

      <div className="g2 mb20">
        <div className="c">
          <div className="c-title flex aic g8">
            <span style={{ fontSize: '16px' }}>👥</span> Top Audience Demographics
          </div>
          <div className="mb12 flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="text-sm">Software Engineers</div>
            <div className="flex aic g8"><div style={{ width: '120px', height: '6px', background: 'rgba(59,130,246,.2)', borderRadius: '99px' }}><div style={{ width: '45%', height: '100%', background: 'var(--p)', borderRadius: '99px' }}></div></div></div>
            <div className="mono text-xs">45%</div>
          </div>
          <div className="mb12 flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="text-sm">Founders / CxO</div>
            <div className="flex aic g8"><div style={{ width: '120px', height: '6px', background: 'rgba(59,130,246,.2)', borderRadius: '99px' }}><div style={{ width: '30%', height: '100%', background: 'var(--p)', borderRadius: '99px' }}></div></div></div>
            <div className="mono text-xs">30%</div>
          </div>
          <div className="flex aic" style={{ justifyContent: 'space-between' }}>
            <div className="text-sm">Product Managers</div>
            <div className="flex aic g8"><div style={{ width: '120px', height: '6px', background: 'rgba(59,130,246,.2)', borderRadius: '99px' }}><div style={{ width: '15%', height: '100%', background: 'var(--p)', borderRadius: '99px' }}></div></div></div>
            <div className="mono text-xs">15%</div>
          </div>
        </div>

        <div className="c" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="c-title flex aic g8 mb8">
            <span style={{ fontSize: '16px' }}>🔥</span> High Performance Content
          </div>
          
          <div className="c2 flex aic" style={{ justifyContent: 'space-between', padding: '10px' }}>
            <div className="flex aic g12">
              <div style={{ width: '32px', height: '32px', borderRadius: 'var(--r8)', background: 'var(--b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🔗</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '11px', color: 'var(--t1)' }}>"Latency Architecture Case Study"</div>
                <div className="mono text-xs text-muted mt-1">LinkedIn · 14.2% ER</div>
              </div>
            </div>
            <span className="b-p b-green">Viral</span>
          </div>
          
          <div className="c2 flex aic" style={{ justifyContent: 'space-between', padding: '10px' }}>
            <div className="flex aic g12">
              <div style={{ width: '32px', height: '32px', borderRadius: 'var(--r8)', background: 'var(--b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🐦</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '11px', color: 'var(--t1)' }}>"5 Lessons for Devs Thread"</div>
                <div className="mono text-xs text-muted mt-1">X/Twitter · 8.9% ER</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}
