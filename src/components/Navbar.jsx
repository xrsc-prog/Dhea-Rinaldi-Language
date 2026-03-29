import { useRef } from 'react';
import { useApp } from '../AppContext';

const TAB_ICONS = {
  '': '🏠',
  courses: '📚',
  flashcards: '🃏',
  phrases: '💬',
  videos: '🎬',
  daily: '⚡',
};

const TABS = [
  { id: 'courses', label: 'Courses' },
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'phrases', label: 'Phrase Book' },
  { id: 'videos', label: 'Videos' },
  { id: 'daily', label: 'Daily Practice' },
];

export default function Navbar() {
  const { currentTab, setCurrentTab, streakDays, setBookingModalOpen, setAdminOpen } = useApp();
  const drClickTimesRef = useRef([]);

  const handleDRClick = () => {
    const now = Date.now();
    const recent = drClickTimesRef.current.filter(t => now - t < 2000);
    recent.push(now);
    drClickTimesRef.current = recent;
    if (recent.length >= 5) {
      drClickTimesRef.current = [];
      setAdminOpen(true);
    }
  };

  const mobileNavTabs = [
    { id: '', label: 'Home' },
    { id: 'courses', label: 'Courses' },
    { id: 'flashcards', label: 'Cards' },
    { id: 'phrases', label: 'Phrases' },
    { id: 'daily', label: 'Daily' },
  ];

  return (
    <>
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Logo + secret DR avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div
            onClick={handleDRClick}
            title="Dhea Rinaldi"
            style={styles.drAvatar}
          >DR</div>
          <button style={styles.logo} onClick={() => setCurrentTab('')}>
            🇮🇩 Bahasa with Dhea
          </button>
        </div>

        <div className="desktop-tabs" style={styles.tabs}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              style={{
                ...styles.tabBtn,
                ...(currentTab === tab.id ? styles.tabActive : {}),
              }}
            >
              {tab.label}
              {currentTab === tab.id && <span style={styles.tabUnderline} />}
            </button>
          ))}
        </div>

        <div style={styles.right}>
          <div style={styles.streak}>
            <span>🔥</span>
            <span style={styles.streakNum}>{streakDays} days</span>
          </div>
          <button
            onClick={() => setBookingModalOpen(true)}
            style={styles.bookBtn}
          >
            Book a Lesson
          </button>
          <div style={styles.avatar}>D</div>
        </div>
      </div>
    </nav>

    {/* Mobile bottom nav */}
    <nav className="mobile-bottom-nav" aria-label="Main navigation">
      {mobileNavTabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setCurrentTab(tab.id)}
          className={currentTab === tab.id ? 'active' : ''}
          aria-current={currentTab === tab.id ? 'page' : undefined}
        >
          <span className="nav-icon">{TAB_ICONS[tab.id]}</span>
          {tab.label}
        </button>
      ))}
    </nav>

    {/* FAB: Book a Lesson (visible on mobile) */}
    <button
      className="fab-book visible"
      onClick={() => setBookingModalOpen(true)}
      aria-label="Book a lesson"
      title="Book a Lesson"
    >
      📅
    </button>
    </>
  );
}

const styles = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    background: '#FFFFFF',
    borderBottom: '1px solid #E8E4DE',
    boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
  },
  inner: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '0 32px',
    height: 64,
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  drAvatar: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: '#8B1A1A',
    color: '#fff',
    fontWeight: 800,
    fontSize: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    userSelect: 'none',
    letterSpacing: '0.02em',
  },
  logo: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 800,
    fontSize: 18,
    color: '#8B1A1A',
    whiteSpace: 'nowrap',
    padding: 0,
    letterSpacing: '-0.3px',
  },
  tabs: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tabBtn: {
    position: 'relative',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 500,
    fontSize: 14,
    color: '#5A5A5A',
    padding: '8px 14px',
    borderRadius: 8,
    transition: 'color 0.15s, background 0.15s',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
  },
  tabActive: {
    color: '#3A8FA3',
    fontWeight: 600,
    background: 'rgba(58, 143, 163, 0.06)',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    transform: 'translateX(-50%)',
    width: '60%',
    height: 2,
    borderRadius: 2,
    background: '#3A8FA3',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  streak: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    background: '#FFF7ED',
    border: '1px solid #FED7AA',
    borderRadius: 20,
    padding: '4px 12px',
    fontSize: 13,
  },
  streakNum: {
    fontWeight: 600,
    color: '#92400E',
  },
  bookBtn: {
    background: '#8B1A1A',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '8px 16px',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 13,
    cursor: 'pointer',
    transition: 'opacity 0.15s',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #3A8FA3, #2a6f80)',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
  },
};
