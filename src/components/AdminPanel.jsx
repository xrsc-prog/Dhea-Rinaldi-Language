import { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import CalendarWidget from './CalendarWidget';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

const TIME_GROUPS = [
  { label: 'Morning', slots: ['08:00', '09:00', '10:00', '11:00'] },
  { label: 'Afternoon', slots: ['13:00', '14:00', '15:00', '16:00'] },
  { label: 'Evening', slots: ['18:00', '19:00'] },
];

function toDateStr(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}

function getTodayStr() {
  return toDateStr(new Date());
}

function parseDateLocal(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  return parseDateLocal(dateStr).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });
}

function formatTime(t) {
  const [h, min] = t.split(':').map(Number);
  const ampm = h < 12 ? 'AM' : 'PM';
  const dh = h % 12 || 12;
  return `${dh}:${String(min).padStart(2,'0')} ${ampm}`;
}

function buildCalendarUrl(booking) {
  const { firstName, lastName, duration, price, date, time, level, goals, ref, email } = booking;
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);

  const pad2 = n => String(n).padStart(2, '0');
  const startStr = `${year}${pad2(month)}${pad2(day)}T${pad2(hour)}${pad2(minute)}00`;

  const endDate = new Date(year, month - 1, day, hour, minute + duration);
  const endStr = `${endDate.getFullYear()}${pad2(endDate.getMonth()+1)}${pad2(endDate.getDate())}T${pad2(endDate.getHours())}${pad2(endDate.getMinutes())}00`;

  const title = encodeURIComponent(`Indonesian Lesson with ${firstName} ${lastName} (${duration}min)`);
  const details = encodeURIComponent(
    `Level: ${level}\nGoals: ${goals || 'Not specified'}\nBooking ref: ${ref}\nStudent email: ${email}\nSession: ${duration} min · $${price}`
  );
  const location = encodeURIComponent('Google Meet (link TBD)');
  const studentEmail = encodeURIComponent(email);

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startStr}/${endStr}&details=${details}&location=${location}&add=itsdhearinaldi@gmail.com&add=${studentEmail}&ctz=Asia/Makassar`;
}

function Toast({ message, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3200);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div style={{
      position: 'fixed', bottom: 28, right: 28, zIndex: 2000,
      background: '#1A1A1A', color: '#fff',
      padding: '12px 20px', borderRadius: 12,
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      fontSize: 14, fontWeight: 500,
      boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
      animation: 'fadeInUp 0.2s ease',
    }}>{message}</div>
  );
}

export default function AdminPanel() {
  const {
    adminOpen, setAdminOpen,
    bookings, updateBookingStatus,
    blockedDates, toggleBlockedDate, blockEntireWeek,
    blockedSlots, toggleBlockedSlot, clearBlockedDate,
  } = useApp();

  const [activeTab, setActiveTab] = useState('pending');
  const [toast, setToast] = useState(null);
  const [blockSelectedDate, setBlockSelectedDate] = useState(null);
  const [confirmedFilter, setConfirmedFilter] = useState('all');

  if (!adminOpen) return null;

  const showToast = (msg) => setToast(msg);

  const todayStr = getTodayStr();
  const now = new Date();

  // ── Stats
  const thisMonthBookings = bookings.filter(b => {
    const d = new Date(b.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const confirmedCount = thisMonthBookings.filter(b => b.status === 'confirmed').length;
  const pendingCount = thisMonthBookings.filter(b => b.status === 'pending').length;
  const declinedCount = thisMonthBookings.filter(b => b.status === 'declined').length;
  const totalRevenue = thisMonthBookings
    .filter(b => b.status === 'confirmed')
    .reduce((sum, b) => sum + b.price, 0);

  // Next 7 days upcoming
  const next7Str = toDateStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7));
  const upcoming7 = bookings
    .filter(b => (b.status === 'confirmed' || b.status === 'completed') && b.date >= todayStr && b.date <= next7Str)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  // Pending bookings
  const pendingBookings = bookings.filter(b => b.status === 'pending');

  // Confirmed + completed bookings, filtered
  const confirmedBookings = bookings
    .filter(b => b.status === 'confirmed' || b.status === 'completed')
    .filter(b => {
      if (confirmedFilter === 'upcoming') return b.date >= todayStr;
      if (confirmedFilter === 'past') return b.date < todayStr;
      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const handleConfirm = (booking) => {
    updateBookingStatus(booking.ref, 'confirmed');
    showToast('Booking confirmed! Calendar event opening... 🗓️');
    setTimeout(() => {
      window.open(buildCalendarUrl(booking), '_blank');
    }, 400);
  };

  const handleDecline = (booking) => {
    updateBookingStatus(booking.ref, 'declined');
    showToast('Booking declined');
  };

  const handleMarkCompleted = (booking) => {
    updateBookingStatus(booking.ref, 'completed');
    showToast('Marked as completed ✓');
  };

  const handleBlockWeek = () => {
    if (!blockSelectedDate) return;
    blockEntireWeek(blockSelectedDate);
    showToast('Entire week blocked');
  };

  const TABS = [
    { id: 'pending', label: `Pending ${pendingBookings.length > 0 ? `(${pendingBookings.length})` : ''}` },
    { id: 'confirmed', label: 'Confirmed' },
    { id: 'block', label: 'Block Time' },
    { id: 'overview', label: 'Overview' },
  ];

  return (
    <>
      <style>{`
        @keyframes fadeInUp { from { transform: translateY(12px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>

      <div style={{ minHeight: '100vh', background: '#FAF8F5', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        {/* Admin header */}
        <div style={{
          background: '#fff',
          borderBottom: '1px solid #E8E4DE',
          boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
          position: 'sticky', top: 0, zIndex: 50,
        }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#8B1A1A', color: '#fff', fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>DR</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, color: '#1A1A1A' }}>Admin Panel</div>
                <div style={{ fontSize: 12, color: '#8A8A8A' }}>Bahasa with Dhea</div>
              </div>
            </div>
            <button
              onClick={() => setAdminOpen(false)}
              style={{ background: 'none', border: '1px solid #E8E4DE', borderRadius: 10, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#5A5A5A', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              ← Back to app
            </button>
          </div>

          {/* Tabs */}
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px', display: 'flex', gap: 0, borderTop: '1px solid #F7F5F2' }}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: 'none', border: 'none', borderBottom: activeTab === tab.id ? '2px solid #8B1A1A' : '2px solid transparent',
                  padding: '12px 20px',
                  cursor: 'pointer',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: activeTab === tab.id ? 700 : 500,
                  fontSize: 14,
                  color: activeTab === tab.id ? '#8B1A1A' : '#5A5A5A',
                  transition: 'color 0.15s',
                  whiteSpace: 'nowrap',
                }}
              >{tab.label}</button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 32px 64px' }}>

          {/* ── TAB: PENDING BOOKINGS ── */}
          {activeTab === 'pending' && (
            <div>
              <SectionTitle>Pending Bookings</SectionTitle>
              {pendingBookings.length === 0 ? (
                <EmptyState text="No pending bookings" />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {pendingBookings.map(b => (
                    <BookingCard key={b.ref} booking={b}>
                      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                        <button
                          onClick={() => handleConfirm(b)}
                          style={{ ...actionBtn, background: '#3A8FA3', color: '#fff', flex: 1 }}
                        >✅ Confirm & Add to Calendar</button>
                        <button
                          onClick={() => handleDecline(b)}
                          style={{ ...actionBtn, background: '#FEE2E2', color: '#B91C1C', flex: 1 }}
                        >❌ Decline</button>
                      </div>
                    </BookingCard>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB: CONFIRMED BOOKINGS ── */}
          {activeTab === 'confirmed' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <SectionTitle style={{ marginBottom: 0 }}>Confirmed Bookings</SectionTitle>
                <div style={{ display: 'flex', gap: 6 }}>
                  {['all', 'upcoming', 'past'].map(f => (
                    <button
                      key={f}
                      onClick={() => setConfirmedFilter(f)}
                      style={{
                        padding: '6px 14px', borderRadius: 8, border: '1.5px solid',
                        borderColor: confirmedFilter === f ? '#3A8FA3' : '#E8E4DE',
                        background: confirmedFilter === f ? 'rgba(58,143,163,0.08)' : '#fff',
                        color: confirmedFilter === f ? '#3A8FA3' : '#5A5A5A',
                        fontWeight: confirmedFilter === f ? 700 : 500,
                        fontSize: 13, cursor: 'pointer',
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        textTransform: 'capitalize',
                      }}
                    >{f}</button>
                  ))}
                </div>
              </div>
              {confirmedBookings.length === 0 ? (
                <EmptyState text="No bookings in this filter" />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {confirmedBookings.map(b => (
                    <BookingCard key={b.ref} booking={b}>
                      {b.status === 'confirmed' && (
                        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                          <button
                            onClick={() => handleMarkCompleted(b)}
                            style={{ ...actionBtn, background: '#F0FDF4', color: '#166534', border: '1px solid #BBF7D0' }}
                          >Mark as Completed</button>
                          <button
                            onClick={() => window.open(buildCalendarUrl(b), '_blank')}
                            style={{ ...actionBtn, background: 'rgba(58,143,163,0.08)', color: '#3A8FA3', border: '1px solid #3A8FA3' }}
                          >Open Calendar Event</button>
                        </div>
                      )}
                      {b.status === 'completed' && (
                        <div style={{ marginTop: 12 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#166534', background: '#F0FDF4', padding: '4px 10px', borderRadius: 20, border: '1px solid #BBF7D0' }}>✓ Completed</span>
                        </div>
                      )}
                    </BookingCard>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB: BLOCK TIME ── */}
          {activeTab === 'block' && (
            <div>
              <SectionTitle>Block Time</SectionTitle>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
                {/* Mode A — Block entire day */}
                <div style={cardStyle}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: '#1A1A1A', marginBottom: 4 }}>Block Entire Day</div>
                  <div style={{ fontSize: 13, color: '#8A8A8A', marginBottom: 20 }}>Click a date to toggle it on/off. Blocked dates show ✕ and will be unavailable to students.</div>

                  <CalendarWidget
                    selectedDate={blockSelectedDate}
                    onDateSelect={(date) => {
                      setBlockSelectedDate(date);
                      toggleBlockedDate(date);
                      showToast(blockedDates.includes(date) ? 'Date unblocked' : 'Date blocked');
                    }}
                    blockedDates={blockedDates}
                    mode="admin"
                  />

                  <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {blockSelectedDate && (
                      <>
                        <button
                          onClick={handleBlockWeek}
                          style={{ ...actionBtn, background: 'rgba(139,26,26,0.08)', color: '#8B1A1A', border: '1px solid rgba(139,26,26,0.2)' }}
                        >Block entire week ({blockSelectedDate})</button>
                        <button
                          onClick={() => { clearBlockedDate(blockSelectedDate); showToast('All blocks cleared for this date'); }}
                          style={{ ...actionBtn, background: '#FEF2F2', color: '#991B1B', border: '1px solid #FECACA' }}
                        >Clear all blocks for this date</button>
                      </>
                    )}
                  </div>
                </div>

                {/* Mode B — Block specific time slots */}
                <div style={cardStyle}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: '#1A1A1A', marginBottom: 4 }}>Block Specific Time Slots</div>
                  <div style={{ fontSize: 13, color: '#8A8A8A', marginBottom: 20 }}>
                    {blockSelectedDate ? `Toggling slots for ${formatDisplayDate(blockSelectedDate)}` : 'Select a date on the left first'}
                  </div>

                  {!blockSelectedDate ? (
                    <div style={{ color: '#C8C8C8', fontSize: 13, fontStyle: 'italic' }}>← Pick a date</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {TIME_GROUPS.map(group => (
                        <div key={group.label}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#8A8A8A', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>{group.label}</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {group.slots.map(slot => {
                              const isSlotBlocked = (blockedSlots[blockSelectedDate] || []).includes(slot);
                              return (
                                <button
                                  key={slot}
                                  onClick={() => {
                                    toggleBlockedSlot(blockSelectedDate, slot);
                                    showToast(isSlotBlocked ? `${slot} unblocked` : `${slot} blocked`);
                                  }}
                                  style={{
                                    padding: '8px 16px', borderRadius: 10,
                                    border: isSlotBlocked ? '1.5px solid #EF4444' : '1.5px solid #E8E4DE',
                                    background: isSlotBlocked ? '#FEF2F2' : '#fff',
                                    color: isSlotBlocked ? '#EF4444' : '#1A1A1A',
                                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                                    fontSize: 13, fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.12s',
                                  }}
                                >
                                  {isSlotBlocked ? '✕ ' : ''}{slot}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: OVERVIEW ── */}
          {activeTab === 'overview' && (
            <div>
              <SectionTitle>Overview — {MONTHS[now.getMonth()]} {now.getFullYear()}</SectionTitle>

              {/* Stats grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
                <StatCard label="Total Bookings" value={thisMonthBookings.length} sub="this month" color="#1A1A1A" />
                <StatCard label="Confirmed" value={confirmedCount} sub="this month" color="#3A8FA3" />
                <StatCard label="Pending" value={pendingCount} sub="awaiting response" color="#F59E0B" />
                <StatCard label="Declined" value={declinedCount} sub="this month" color="#EF4444" />
              </div>

              {/* Revenue */}
              <div style={{ ...cardStyle, marginBottom: 28 }}>
                <div style={{ fontSize: 13, color: '#8A8A8A', marginBottom: 4 }}>Total Revenue — {MONTHS[now.getMonth()]} {now.getFullYear()}</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: '#1A1A1A' }}>${totalRevenue}</div>
                <div style={{ fontSize: 13, color: '#8A8A8A', marginTop: 4 }}>from {confirmedCount} confirmed session{confirmedCount !== 1 ? 's' : ''}</div>
              </div>

              {/* Upcoming lessons */}
              <div style={cardStyle}>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#1A1A1A', marginBottom: 16 }}>Upcoming Lessons (next 7 days)</div>
                {upcoming7.length === 0 ? (
                  <div style={{ color: '#8A8A8A', fontSize: 14 }}>No confirmed lessons in the next 7 days.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {upcoming7.map(b => (
                      <div key={b.ref} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #F7F5F2' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14, color: '#1A1A1A' }}>{b.firstName} {b.lastName}</div>
                          <div style={{ fontSize: 13, color: '#8A8A8A', marginTop: 2 }}>{formatDisplayDate(b.date)} · {formatTime(b.time)} · {b.duration} min</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: '#3A8FA3' }}>${b.price}</div>
                          <div style={{ fontSize: 12, color: '#8A8A8A', marginTop: 2 }}>{b.level}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </>
  );
}

// ── Sub-components ──

function SectionTitle({ children, style }) {
  return (
    <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 22, color: '#1A1A1A', marginBottom: 20, ...style }}>
      {children}
    </h2>
  );
}

function EmptyState({ text }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 0', color: '#8A8A8A', fontSize: 14, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {text}
    </div>
  );
}

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #E8E4DE', borderRadius: 14, padding: '20px 22px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <div style={{ fontSize: 13, color: '#8A8A8A', fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 36, fontWeight: 800, color, fontFamily: "'Plus Jakarta Sans', sans-serif", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, color: '#8A8A8A', fontFamily: "'Plus Jakarta Sans', sans-serif", marginTop: 4 }}>{sub}</div>
    </div>
  );
}

function BookingCard({ booking: b, children }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #E8E4DE', borderRadius: 14, padding: '20px 22px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: '#1A1A1A', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {b.firstName} {b.lastName}
          </div>
          <div style={{ fontSize: 13, color: '#5A5A5A', marginTop: 2, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{b.email}</div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#3A8FA3', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {b.duration} min · ${b.price}
          </div>
          <div style={{ fontSize: 13, color: '#8A8A8A', marginTop: 2, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {b.ref}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
        <InfoChip icon="📅" text={`${b.date ? parseDateLocal(b.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : ''}`} />
        <InfoChip icon="🕐" text={`${b.time ? formatTime(b.time) : ''} (Bali)`} />
        <InfoChip icon="📊" text={b.level} />
      </div>

      {b.goals && (
        <div style={{ marginTop: 12, padding: '10px 14px', background: '#FAF8F5', borderRadius: 10, fontSize: 13, color: '#5A5A5A', fontFamily: "'Plus Jakarta Sans', sans-serif", lineHeight: 1.5 }}>
          <span style={{ fontWeight: 600, color: '#1A1A1A' }}>Goals: </span>{b.goals}
        </div>
      )}

      {children}
    </div>
  );
}

function InfoChip({ icon, text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#5A5A5A', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <span>{icon}</span>
      <span>{text}</span>
    </div>
  );
}

const cardStyle = {
  background: '#fff',
  border: '1px solid #E8E4DE',
  borderRadius: 14,
  padding: '22px 24px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
};

const actionBtn = {
  padding: '10px 16px',
  borderRadius: 10,
  border: 'none',
  cursor: 'pointer',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: 700,
  fontSize: 14,
  transition: 'opacity 0.15s',
};
