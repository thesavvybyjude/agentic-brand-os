// Calendar Page — Weekly content calendar view
import { MOCK_PENDING } from '@/lib/mock-data';
import { format, startOfWeek, addDays, isToday } from 'date-fns';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarPage() {
  const today = new Date();
  const weekStart = startOfWeek(today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Map mock posts to a day (spread them across the week for demo)
  const postsByDay: Record<number, typeof MOCK_PENDING> = {
    1: [MOCK_PENDING[0]],
    3: [MOCK_PENDING[1]],
    5: [MOCK_PENDING[2]],
  };

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Content Calendar</h1>
          <p className="page-subtitle">Week of {format(weekStart, 'MMMM d, yyyy')}</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-ghost">← Prev</button>
          <button className="btn btn-ghost">Next →</button>
        </div>
      </div>

      {/* Weekly grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px' }}>
        {days.map((day, idx) => {
          const isCurrentDay = isToday(day);
          const items = postsByDay[idx] ?? [];
          return (
            <div key={idx} style={{
              minHeight: '280px',
              background: isCurrentDay ? 'rgba(99,102,241,0.08)' : 'var(--color-card)',
              border: `1px solid ${isCurrentDay ? 'rgba(99,102,241,0.4)' : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '12px',
            }}>
              {/* Day header */}
              <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                  {DAYS[idx]}
                </div>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%',
                  background: isCurrentDay ? 'var(--color-primary)' : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '14px', fontWeight: isCurrentDay ? 700 : 400,
                  color: isCurrentDay ? '#fff' : 'var(--color-text)',
                  margin: '0 auto',
                  boxShadow: isCurrentDay ? '0 0 12px rgba(99,102,241,0.5)' : 'none',
                }}>
                  {format(day, 'd')}
                </div>
              </div>

              {/* Posts for this day */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {items.map((item) => (
                  <a
                    key={item.id}
                    href={`/review/${item.id}`}
                    style={{ textDecoration: 'none', display: 'block' }}
                  >
                    <div style={{
                      background: 'rgba(99,102,241,0.12)',
                      border: '1px solid rgba(99,102,241,0.25)',
                      borderRadius: '6px',
                      padding: '8px',
                    }}>
                      <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-primary-light)', marginBottom: '4px', lineHeight: '1.3', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {item.topic}
                      </div>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {item.platforms.slice(0, 3).map((p: string) => (
                          <span key={p} style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '3px', background: 'rgba(99,102,241,0.15)', color: 'var(--color-secondary)' }}>{p}</span>
                        ))}
                      </div>
                      <div style={{ marginTop: '6px' }}>
                        <span className="badge badge-pending" style={{ fontSize: '9px', padding: '2px 6px' }}>pending review</span>
                      </div>
                    </div>
                  </a>
                ))}
                {items.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--color-text-dim)', fontSize: '12px' }}>
                    No posts
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ marginTop: '24px', display: 'flex', gap: '16px', alignItems: 'center', fontSize: '12px', color: 'var(--color-text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)' }} />
          Pending Review
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)' }} />
          Published
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' }} />
          Failed
        </div>
      </div>
    </div>
  );
}
