import { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import CalendarWidget from './CalendarWidget';

const DURATIONS = [
  { mins: 30, price: 15 },
  { mins: 45, price: 20 },
  { mins: 60, price: 25 },
];

// Generate 15-min slots 06:00–20:45
function generateAllSlots() {
  const slots = [];
  for (let totalMins = 6 * 60; totalMins <= 20 * 60 + 45; totalMins += 15) {
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
  return slots;
}

const ALL_SLOTS = generateAllSlots();

const TIME_GROUP_RANGES = [
  { label: 'Morning', start: 6, end: 12 },
  { label: 'Afternoon', start: 12, end: 18 },
  { label: 'Evening', start: 18, end: 24 },
];

function getTimeGroups() {
  return TIME_GROUP_RANGES
    .map(g => ({
      label: g.label,
      slots: ALL_SLOTS.filter(s => {
        const h = parseInt(s.split(':')[0], 10);
        return h >= g.start && h < g.end;
      }),
    }))
    .filter(g => g.slots.length > 0);
}

// Returns true if slot + duration overflows past 21:00 Bali
function isTooLate(slot, durationMins) {
  const [h, m] = slot.split(':').map(Number);
  return h * 60 + m + durationMins > 21 * 60;
}

// User's UTC offset in minutes (positive = east)
function getUserUtcOffsetMins() {
  return -new Date().getTimezoneOffset();
}

// Convert a "HH:MM" Bali (WITA UTC+8) time to the user's local display string
function baliToUserTime(baliSlot, userOffsetMins) {
  const witaOffsetMins = 8 * 60;
  const diff = userOffsetMins - witaOffsetMins;
  const [h, m] = baliSlot.split(':').map(Number);
  const rawMins = h * 60 + m + diff;
  const wrapped = ((rawMins % 1440) + 1440) % 1440;
  const dh = Math.floor(wrapped / 60);
  const dm = wrapped % 60;
  const ampm = dh < 12 ? 'AM' : 'PM';
  const h12 = dh % 12 || 12;
  const dayShift = rawMins < 0 ? ' (-1d)' : rawMins >= 1440 ? ' (+1d)' : '';
  return `${h12}:${String(dm).padStart(2, '0')} ${ampm}${dayShift}`;
}

function formatUtcOffset(offsetMins) {
  const sign = offsetMins >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMins);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

const LEVELS = ['Complete Beginner', 'Some basics', 'Intermediate', 'Advanced'];

const INCLUDED = [
  'Personalized to your level',
  'Real conversation practice',
  'Custom vocabulary for your life in Bali',
  'Google Meet link sent after confirmation',
];

function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function formatTime(t) {
  const [h, min] = t.split(':').map(Number);
  const ampm = h < 12 ? 'AM' : 'PM';
  const displayH = h % 12 || 12;
  return `${displayH}:${String(min).padStart(2, '0')} ${ampm}`;
}

export default function BookingModal() {
  const {
    bookingModalOpen, setBookingModalOpen,
    bookingDurationPreset,
    blockedDates, blockedSlots, bookings,
    addBooking, setCurrentTab,
  } = useApp();

  const [step, setStep] = useState(1); // 1 | 2 | 3 | 4 | 'success'
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [duration, setDuration] = useState(bookingDurationPreset || 30);
  const userOffsetMins = getUserUtcOffsetMins();
  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timeGroups = getTimeGroups();
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    level: 'Complete Beginner', goals: '', studiedBefore: false,
  });
  const [errors, setErrors] = useState({});
  const [bookingRef, setBookingRef] = useState(null);

  // Sync duration preset when modal opens
  useEffect(() => {
    if (bookingModalOpen) {
      setDuration(bookingDurationPreset || 30);
      setStep(1);
      setSelectedDate(null);
      setSelectedTime(null);
      setForm({ firstName: '', lastName: '', email: '', level: 'Complete Beginner', goals: '', studiedBefore: false });
      setErrors({});
      setBookingRef(null);
    }
  }, [bookingModalOpen, bookingDurationPreset]);

  if (!bookingModalOpen) return null;

  const currentPrice = DURATIONS.find(d => d.mins === duration)?.price ?? 15;

  // Determine slot status for a given date + time
  const getSlotStatus = (date, time) => {
    if ((blockedSlots[date] || []).includes(time)) return 'blocked';
    const isBooked = bookings.some(
      b => b.date === date && b.time === time && b.status !== 'declined'
    );
    if (isBooked) return 'full';
    return 'available';
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setStep(2);
  };

  const handleTimeSelect = (time) => {
    const status = getSlotStatus(selectedDate, time);
    if (status !== 'available') return;
    setSelectedTime(time);
    setTimeout(() => setStep(3), 200);
  };

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validateForm = () => {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = 'Required';
    if (!form.lastName.trim()) errs.lastName = 'Required';
    if (!form.email.trim()) {
      errs.email = 'Required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Enter a valid email';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleConfirm = () => {
    const ref = addBooking({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      duration,
      price: currentPrice,
      date: selectedDate,
      time: selectedTime,
      level: form.level,
      goals: form.goals.trim(),
      studiedBefore: form.studiedBefore,
    });
    setBookingRef(ref);
    setStep('success');
  };

  const handleClose = () => {
    setBookingModalOpen(false);
  };

  const handleBackToLearning = () => {
    setBookingModalOpen(false);
  };

  return (
    <>
      <style>{`
        @keyframes checkBounce {
          0%   { transform: scale(0) rotate(-20deg); opacity: 0; }
          60%  { transform: scale(1.15) rotate(5deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes fadeInUp {
          from { transform: translateY(16px); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }
        .booking-slot-pill:hover { opacity: 0.85; }
        @media (max-width: 768px) {
          .booking-modal-card { flex-direction: column !important; max-height: none !important; height: auto !important; border-radius: 0 !important; }
          .booking-modal-left { width: 100% !important; max-height: none !important; border-right: none !important; border-bottom: 1px solid #E8E4DE !important; }
          .booking-modal-right { width: 100% !important; }
          .booking-modal-overlay { align-items: flex-start !important; padding: 0 !important; }
        }
      `}</style>

      {/* Overlay */}
      <div
        className="booking-modal-overlay"
        onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.55)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}
      >
        {/* Modal card */}
        <div
          className="booking-modal-card"
          style={{
            background: '#FFFFFF',
            borderRadius: 20,
            width: '100%',
            maxWidth: 1060,
            maxHeight: '92vh',
            display: 'flex',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 24px 80px rgba(0,0,0,0.25)',
          }}
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            style={{
              position: 'absolute', top: 16, right: 16, zIndex: 10,
              background: 'rgba(0,0,0,0.07)', border: 'none', borderRadius: '50%',
              width: 36, height: 36, cursor: 'pointer', fontSize: 18, color: '#5A5A5A',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >×</button>

          {/* ─── LEFT PANEL ─── */}
          <div
            className="booking-modal-left"
            style={{
              width: '38%',
              flexShrink: 0,
              background: '#FAF8F5',
              borderRight: '1px solid #E8E4DE',
              padding: '36px 28px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
            }}
          >
            {/* Dhea profile */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14 }}>
              <div style={{
                width: 80, height: 80, borderRadius: '50%',
                background: '#8B1A1A',
                color: '#fff', fontWeight: 800, fontSize: 24,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                flexShrink: 0,
              }}>DR</div>
              <div>
                <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 20, color: '#1A1A1A' }}>
                  Dhea Rinaldi
                </div>
                <div style={{ fontSize: 13, color: '#5A5A5A', marginTop: 2, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Indonesian Language Teacher · Bali
                </div>
                <p style={{ fontSize: 13, color: '#5A5A5A', marginTop: 10, lineHeight: 1.6, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Born and raised in Bali, I help expats and travelers speak real Indonesian — fast.
                  My lessons are practical, fun and built around your daily life in Bali.
                </p>
              </div>
            </div>

            {/* Duration selector */}
            <div>
              <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: 13, color: '#1A1A1A', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Session Duration
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {DURATIONS.map(d => (
                  <button
                    key={d.mins}
                    onClick={() => setDuration(d.mins)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 16px',
                      borderRadius: 10,
                      border: duration === d.mins ? '2px solid #3A8FA3' : '2px solid #E8E4DE',
                      background: duration === d.mins ? 'rgba(58,143,163,0.08)' : '#fff',
                      cursor: 'pointer',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontSize: 14,
                      fontWeight: duration === d.mins ? 700 : 500,
                      color: duration === d.mins ? '#3A8FA3' : '#1A1A1A',
                      transition: 'all 0.15s',
                    }}
                  >
                    <span>⏱ {d.mins} min</span>
                    <span style={{ fontWeight: 700 }}>${d.price}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* What's included */}
            <div>
              <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: 13, color: '#1A1A1A', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                What's Included
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {INCLUDED.map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <span style={{ color: '#3A8FA3', fontWeight: 700, flexShrink: 0, fontSize: 14 }}>✓</span>
                    <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, color: '#5A5A5A', lineHeight: 1.5 }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Timezone info */}
            <div style={{
              marginTop: 'auto',
              padding: '12px 14px',
              background: '#FFF7ED',
              border: '1px solid #FED7AA',
              borderRadius: 10,
              fontSize: 12,
              color: '#92400E',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}>
              <div style={{ fontWeight: 700 }}>🕐 All times shown in Bali time (WITA, UTC+8)</div>
              <div style={{ opacity: 0.85 }}>
                Your timezone: <strong>{userTz}</strong> ({formatUtcOffset(userOffsetMins)})
              </div>
              <div style={{ opacity: 0.85 }}>
                09:00 Bali = <strong>{baliToUserTime('09:00', userOffsetMins)}</strong> your time
              </div>
            </div>
          </div>

          {/* ─── RIGHT PANEL ─── */}
          <div
            className="booking-modal-right"
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '36px 36px 36px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {step !== 'success' && (
              <StepIndicator current={typeof step === 'number' ? step : 4} />
            )}

            {/* STEP 1 — Pick a date */}
            {step === 1 && (
              <div style={{ animation: 'fadeInUp 0.2s ease' }}>
                <h2 style={stepTitleStyle}>Pick a date</h2>
                <p style={stepSubStyle}>Available Monday–Saturday · Bali time</p>
                <div style={{ marginTop: 20 }}>
                  <CalendarWidget
                    selectedDate={selectedDate}
                    onDateSelect={handleDateSelect}
                    blockedDates={blockedDates}
                    mode="booking"
                  />
                </div>
              </div>
            )}

            {/* STEP 2 — Pick a time slot */}
            {step === 2 && (
              <div style={{ animation: 'fadeInUp 0.2s ease' }}>
                <BackButton onClick={() => { setStep(1); setSelectedDate(null); }} />
                <h2 style={stepTitleStyle}>Pick a time</h2>
                <p style={stepSubStyle}>
                  {formatDisplayDate(selectedDate)}
                </p>
                <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {timeGroups.map(group => (
                    <div key={group.label}>
                      <div style={{
                        fontSize: 11, fontWeight: 700, color: '#8A8A8A',
                        textTransform: 'uppercase', letterSpacing: '0.06em',
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        marginBottom: 8,
                      }}>{group.label}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {group.slots.map(slot => {
                          const status = getSlotStatus(selectedDate, slot);
                          const tooLate = isTooLate(slot, duration);
                          const isDisabled = status !== 'available' || tooLate;
                          const isSelected = selectedTime === slot;
                          let bg = '#fff', color = '#1A1A1A', border = '1.5px solid #E8E4DE', cursor = 'pointer';
                          if (isSelected) { bg = '#3A8FA3'; color = '#fff'; border = '1.5px solid #3A8FA3'; }
                          else if (isDisabled) {
                            bg = '#F7F5F2'; color = '#BBBBBB'; border = '1.5px solid #E8E4DE'; cursor = 'default';
                          }
                          let label;
                          if (status === 'blocked') label = 'Blocked';
                          else if (status === 'full') label = 'Full';
                          else if (tooLate) label = 'Too late';
                          else label = formatTime(slot);
                          return (
                            <button
                              key={slot}
                              className="booking-slot-pill"
                              onClick={() => handleTimeSelect(slot)}
                              disabled={isDisabled}
                              title={(!isDisabled || isSelected) ? `${formatTime(slot)} Bali = ${baliToUserTime(slot, userOffsetMins)} your time` : undefined}
                              style={{
                                padding: '8px 14px',
                                borderRadius: 10,
                                border, background: bg, color,
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                                fontWeight: isSelected ? 700 : 500,
                                fontSize: 13,
                                cursor,
                                transition: 'all 0.12s',
                                minWidth: 68,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 1,
                              }}
                            >
                              <span>{label}</span>
                              {!isDisabled && (
                                <span style={{ fontSize: 10, opacity: 0.65 }}>
                                  {baliToUserTime(slot, userOffsetMins)}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3 — Your details */}
            {step === 3 && (
              <div style={{ animation: 'fadeInUp 0.2s ease' }}>
                <BackButton onClick={() => { setStep(2); setSelectedTime(null); }} />
                <h2 style={stepTitleStyle}>Your details</h2>
                <p style={stepSubStyle}>Tell Dhea a bit about yourself</p>
                <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {/* Name row */}
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <label style={labelStyle}>First name *</label>
                      <input
                        value={form.firstName}
                        onChange={e => handleFormChange('firstName', e.target.value)}
                        placeholder="e.g. Sarah"
                        style={{ ...inputStyle, ...(errors.firstName ? inputErrorStyle : {}) }}
                      />
                      {errors.firstName && <span style={errorTextStyle}>{errors.firstName}</span>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={labelStyle}>Last name *</label>
                      <input
                        value={form.lastName}
                        onChange={e => handleFormChange('lastName', e.target.value)}
                        placeholder="e.g. Johnson"
                        style={{ ...inputStyle, ...(errors.lastName ? inputErrorStyle : {}) }}
                      />
                      {errors.lastName && <span style={errorTextStyle}>{errors.lastName}</span>}
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label style={labelStyle}>Email address *</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => handleFormChange('email', e.target.value)}
                      placeholder="you@example.com"
                      style={{ ...inputStyle, ...(errors.email ? inputErrorStyle : {}) }}
                    />
                    {errors.email && <span style={errorTextStyle}>{errors.email}</span>}
                  </div>

                  {/* Level */}
                  <div>
                    <label style={labelStyle}>Your current Indonesian level</label>
                    <select
                      value={form.level}
                      onChange={e => handleFormChange('level', e.target.value)}
                      style={{ ...inputStyle, cursor: 'pointer' }}
                    >
                      {LEVELS.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>

                  {/* Goals */}
                  <div>
                    <label style={labelStyle}>Tell Dhea about your goals <span style={{ color: '#8A8A8A', fontWeight: 400 }}>(optional)</span></label>
                    <textarea
                      value={form.goals}
                      onChange={e => handleFormChange('goals', e.target.value)}
                      placeholder="e.g. I want to be able to chat with my local neighbours and order food at warungs..."
                      rows={3}
                      style={{ ...inputStyle, resize: 'vertical', minHeight: 80 }}
                    />
                  </div>

                  {/* Studied before */}
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, color: '#1A1A1A' }}>
                    <input
                      type="checkbox"
                      checked={form.studiedBefore}
                      onChange={e => handleFormChange('studiedBefore', e.target.checked)}
                      style={{ width: 16, height: 16, cursor: 'pointer', accentColor: '#3A8FA3' }}
                    />
                    I've studied Indonesian before
                  </label>

                  <button
                    onClick={() => { if (validateForm()) setStep(4); }}
                    style={primaryBtnStyle}
                  >
                    Review Booking →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4 — Review & Confirm */}
            {step === 4 && (
              <div style={{ animation: 'fadeInUp 0.2s ease' }}>
                <BackButton onClick={() => setStep(3)} />
                <h2 style={stepTitleStyle}>Review & Confirm</h2>
                <p style={stepSubStyle}>Everything look good?</p>

                <div style={{
                  marginTop: 20,
                  background: '#FAF8F5',
                  border: '1px solid #E8E4DE',
                  borderRadius: 14,
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}>
                  <SummaryRow label="Session" value={`${duration} min · $${currentPrice}`} />
                  <SummaryRow label="Date" value={formatDisplayDate(selectedDate)} />
                  <SummaryRow label="Time" value={selectedTime ? `${formatTime(selectedTime)} Bali · ${baliToUserTime(selectedTime, userOffsetMins)} your time` : ''} />
                  <div style={{ borderTop: '1px solid #E8E4DE', marginTop: 4, paddingTop: 14 }}>
                    <SummaryRow label="Name" value={`${form.firstName} ${form.lastName}`} />
                    <SummaryRow label="Email" value={form.email} />
                    <SummaryRow label="Level" value={form.level} />
                    {form.goals && <SummaryRow label="Goals" value={form.goals} />}
                  </div>
                </div>

                <button
                  onClick={handleConfirm}
                  style={{ ...primaryBtnStyle, marginTop: 24, fontSize: 16 }}
                >
                  Confirm Booking Request
                </button>

                <p style={{ fontSize: 12, color: '#8A8A8A', marginTop: 12, textAlign: 'center', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Dhea will confirm your lesson within 24 hours.
                </p>
              </div>
            )}

            {/* SUCCESS SCREEN */}
            {step === 'success' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, textAlign: 'center', padding: '20px 0', gap: 16 }}>
                <div style={{
                  width: 80, height: 80, borderRadius: '50%',
                  background: 'rgba(58,143,163,0.12)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 40,
                  animation: 'checkBounce 0.4s ease forwards',
                }}>✅</div>

                <div style={{ animation: 'fadeInUp 0.4s ease 0.2s both' }}>
                  <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 24, color: '#1A1A1A', margin: '0 0 6px' }}>
                    Booking Request Sent!
                  </h2>
                  <p style={{ fontSize: 16, color: '#3A8FA3', fontWeight: 600, fontFamily: "'Plus Jakarta Sans', sans-serif", margin: 0 }}>
                    Permintaan terkirim!
                  </p>
                </div>

                <p style={{ fontSize: 14, color: '#5A5A5A', fontFamily: "'Plus Jakarta Sans', sans-serif", lineHeight: 1.6, maxWidth: 340, animation: 'fadeInUp 0.4s ease 0.35s both' }}>
                  Dhea will confirm your lesson within 24 hours.
                  You'll receive a Google Calendar invite once confirmed.
                </p>

                <div style={{
                  background: '#FAF8F5',
                  border: '1px solid #E8E4DE',
                  borderRadius: 12,
                  padding: '14px 24px',
                  animation: 'fadeInUp 0.4s ease 0.45s both',
                }}>
                  <div style={{ fontSize: 11, color: '#8A8A8A', fontFamily: "'Plus Jakarta Sans', sans-serif", textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Booking Reference</div>
                  <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 22, color: '#8B1A1A', letterSpacing: '0.04em' }}>{bookingRef}</div>
                </div>

                <button
                  onClick={handleBackToLearning}
                  style={{
                    ...primaryBtnStyle,
                    marginTop: 8,
                    animation: 'fadeInUp 0.4s ease 0.55s both',
                    maxWidth: 240,
                  }}
                >
                  Back to learning
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function StepIndicator({ current }) {
  const steps = ['Date', 'Time', 'Details', 'Review'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 28 }}>
      {steps.map((label, i) => {
        const num = i + 1;
        const active = num === current;
        const done = num < current;
        return (
          <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: done ? '#3A8FA3' : active ? '#3A8FA3' : '#E8E4DE',
                color: (done || active) ? '#fff' : '#8A8A8A',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                flexShrink: 0,
              }}>
                {done ? '✓' : num}
              </div>
              <div style={{
                fontSize: 11, fontWeight: active ? 700 : 400,
                color: active ? '#3A8FA3' : done ? '#3A8FA3' : '#8A8A8A',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                whiteSpace: 'nowrap',
              }}>{label}</div>
            </div>
            {i < steps.length - 1 && (
              <div style={{ width: 40, height: 1, background: done ? '#3A8FA3' : '#E8E4DE', margin: '0 4px', marginBottom: 18 }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function BackButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'none', border: 'none', cursor: 'pointer',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontSize: 13, color: '#5A5A5A', fontWeight: 500,
        padding: '0 0 16px',
        display: 'flex', alignItems: 'center', gap: 4,
      }}
    >
      ← Back
    </button>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 4 }}>
      <span style={{ fontSize: 13, color: '#8A8A8A', fontFamily: "'Plus Jakarta Sans', sans-serif", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 13, color: '#1A1A1A', fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 600, textAlign: 'right' }}>{value}</span>
    </div>
  );
}

const stepTitleStyle = {
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: 800, fontSize: 24, color: '#1A1A1A', margin: 0,
};

const stepSubStyle = {
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontSize: 14, color: '#5A5A5A', margin: '6px 0 0',
};

const labelStyle = {
  display: 'block',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: 600, fontSize: 13, color: '#1A1A1A', marginBottom: 6,
};

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  border: '1.5px solid #E8E4DE',
  borderRadius: 10,
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontSize: 14, color: '#1A1A1A',
  background: '#fff',
  outline: 'none',
  boxSizing: 'border-box',
};

const inputErrorStyle = {
  border: '1.5px solid #EF4444',
};

const errorTextStyle = {
  fontSize: 12, color: '#EF4444',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  marginTop: 4, display: 'block',
};

const primaryBtnStyle = {
  width: '100%',
  padding: '14px 24px',
  background: '#8B1A1A',
  color: '#fff',
  border: 'none',
  borderRadius: 12,
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: 700, fontSize: 15,
  cursor: 'pointer',
  transition: 'opacity 0.15s',
};
