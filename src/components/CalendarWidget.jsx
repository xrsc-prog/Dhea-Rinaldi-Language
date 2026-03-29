import { useState } from 'react';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

function toDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getTodayStr() {
  const t = new Date();
  return toDateStr(t.getFullYear(), t.getMonth(), t.getDate());
}

// mode = 'booking': available days show teal dot, unavailable/past/sunday/blocked grayed
// mode = 'admin':   all non-past days clickable to toggle; blocked days show red ✕
export default function CalendarWidget({
  selectedDate = null,
  onDateSelect,
  blockedDates = [],
  mode = 'booking',
}) {
  const todayStr = getTodayStr();
  const todayDate = new Date();

  const [viewYear, setViewYear] = useState(() => {
    if (selectedDate) return parseInt(selectedDate.slice(0, 4));
    return todayDate.getFullYear();
  });
  const [viewMonth, setViewMonth] = useState(() => {
    if (selectedDate) return parseInt(selectedDate.slice(5, 7)) - 1;
    return todayDate.getMonth();
  });

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const getStr = (d) => toDateStr(viewYear, viewMonth, d);
  const isToday = (d) => getStr(d) === todayStr;
  const isPast = (d) => getStr(d) < todayStr;
  const isSunday = (d) => new Date(viewYear, viewMonth, d).getDay() === 0;
  const isBlocked = (d) => blockedDates.includes(getStr(d));
  const isSelected = (d) => getStr(d) === selectedDate;
  const isAvailable = (d) => !isPast(d) && !isSunday(d) && !isBlocked(d);

  const handleClick = (d) => {
    if (!d || !onDateSelect) return;
    if (mode === 'booking' && !isAvailable(d)) return;
    if (mode === 'admin' && isPast(d)) return;
    onDateSelect(getStr(d));
  };

  return (
    <div>
      {/* Month navigator */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <button
          onClick={prevMonth}
          style={navBtnStyle}
          aria-label="Previous month"
        >‹</button>
        <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: 15, color: '#1A1A1A' }}>
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button
          onClick={nextMonth}
          style={navBtnStyle}
          aria-label="Next month"
        >›</button>
      </div>

      {/* Calendar grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px 0' }}>
        {/* Day headers */}
        {WEEKDAYS.map(w => (
          <div key={w} style={dayHeaderStyle}>{w}</div>
        ))}

        {/* Day cells */}
        {cells.map((d, idx) => {
          if (!d) return <div key={`e-${idx}`} />;

          const past = isPast(d);
          const sun = isSunday(d);
          const blocked = isBlocked(d);
          const selected = isSelected(d);
          const today = isToday(d);
          const available = mode === 'booking' && isAvailable(d);

          // Determine visual state
          let bg = 'transparent';
          let color = '#1A1A1A';
          let cursor = 'pointer';
          let border = '2px solid transparent';
          let opacity = 1;
          let fontWeight = 400;
          let hoverBg = mode === 'booking' ? (available ? 'rgba(58,143,163,0.1)' : 'transparent') : 'rgba(58,143,163,0.1)';

          if (selected) {
            bg = '#3A8FA3';
            color = '#FFFFFF';
            fontWeight = 700;
            hoverBg = '#3A8FA3';
          } else if (today) {
            border = '2px solid #8B1A1A';
          }

          if (!selected) {
            if (mode === 'booking' && (past || sun || blocked)) {
              color = '#C8C8C8';
              cursor = 'default';
              opacity = 0.6;
              hoverBg = 'transparent';
            } else if (mode === 'admin' && past) {
              color = '#C8C8C8';
              cursor = 'default';
              opacity = 0.5;
              hoverBg = 'transparent';
            }
          }

          return (
            <div key={`d-${d}`} style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                onClick={() => handleClick(d)}
                title={mode === 'admin' ? (blocked ? 'Click to unblock' : 'Click to block') : undefined}
                style={{
                  position: 'relative',
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: bg,
                  color,
                  cursor,
                  border,
                  opacity,
                  fontWeight,
                  fontSize: 13,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  boxSizing: 'border-box',
                  transition: 'background 0.12s',
                  userSelect: 'none',
                }}
                onMouseEnter={e => { if (hoverBg !== 'transparent' && !selected) e.currentTarget.style.background = hoverBg; }}
                onMouseLeave={e => { if (!selected) e.currentTarget.style.background = bg; }}
              >
                {d}

                {/* Teal dot — available days in booking mode */}
                {mode === 'booking' && available && !selected && (
                  <span style={{
                    position: 'absolute',
                    bottom: 3,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    background: '#3A8FA3',
                  }} />
                )}

                {/* Red ✕ — blocked days in admin mode */}
                {mode === 'admin' && blocked && !past && (
                  <span style={{
                    position: 'absolute',
                    top: 1,
                    right: 2,
                    fontSize: 8,
                    fontWeight: 900,
                    color: '#EF4444',
                    lineHeight: 1,
                  }}>✕</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const navBtnStyle = {
  background: 'none',
  border: '1px solid #E8E4DE',
  borderRadius: 8,
  width: 32,
  height: 32,
  cursor: 'pointer',
  fontSize: 18,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#5A5A5A',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  lineHeight: 1,
};

const dayHeaderStyle = {
  textAlign: 'center',
  fontSize: 11,
  fontWeight: 600,
  color: '#8A8A8A',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  paddingBottom: 8,
};
