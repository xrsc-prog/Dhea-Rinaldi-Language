import { useApp } from '../AppContext';

const COURSES_DATA = [
  { id: 'greetings-basics', title: 'Greetings & Basics', emoji: '👋', totalLessons: 6 },
  { id: 'numbers-time', title: 'Numbers & Time', emoji: '🕐', totalLessons: 5 },
];

function DoodleSVG() {
  return (
    <svg
      style={styles.doodle}
      viewBox="0 0 800 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* ABC letters */}
      <text x="60" y="120" fontFamily="serif" fontSize="52" fill="#E8E4DE" fontWeight="700" transform="rotate(-12, 60, 120)">ABC</text>
      {/* Pencil */}
      <g transform="translate(680, 60) rotate(20)">
        <rect x="0" y="0" width="12" height="60" rx="2" fill="#E8E4DE" />
        <polygon points="0,60 12,60 6,80" fill="#D4CFC8" />
        <rect x="0" y="0" width="12" height="12" fill="#D4CFC8" rx="2" />
      </g>
      {/* Globe */}
      <circle cx="720" cy="300" r="36" stroke="#E8E4DE" strokeWidth="2.5" fill="none" />
      <ellipse cx="720" cy="300" rx="18" ry="36" stroke="#E8E4DE" strokeWidth="2" fill="none" />
      <line x1="684" y1="300" x2="756" y2="300" stroke="#E8E4DE" strokeWidth="2" />
      {/* Stars */}
      <text x="150" y="320" fontSize="28" fill="#E8E4DE" transform="rotate(15, 150, 320)">✦</text>
      <text x="600" y="80" fontSize="20" fill="#E8E4DE" transform="rotate(-8, 600, 80)">✦</text>
      {/* Wavy line */}
      <path d="M 80 360 Q 140 340 200 360 Q 260 380 320 360 Q 380 340 440 360" stroke="#E8E4DE" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* Speech bubble */}
      <g transform="translate(500, 200)">
        <rect x="0" y="0" width="80" height="44" rx="14" fill="none" stroke="#E8E4DE" strokeWidth="2.5" />
        <polygon points="10,44 20,44 15,60" fill="#E8E4DE" />
        <text x="14" y="28" fontSize="18" fill="#E8E4DE">Halo!</text>
      </g>
      {/* Book */}
      <g transform="translate(90, 200)">
        <rect x="0" y="0" width="44" height="56" rx="4" fill="none" stroke="#E8E4DE" strokeWidth="2.5" />
        <line x1="22" y1="0" x2="22" y2="56" stroke="#E8E4DE" strokeWidth="2" />
        <line x1="8" y1="16" x2="18" y2="16" stroke="#E8E4DE" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="8" y1="24" x2="18" y2="24" stroke="#E8E4DE" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="26" y1="16" x2="36" y2="16" stroke="#E8E4DE" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="26" y1="24" x2="36" y2="24" stroke="#E8E4DE" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function CourseProgressCard({ course, progress }) {
  const { setCurrentTab } = useApp();
  const done = progress?.lessonsCompleted?.length ?? 0;
  const total = course.totalLessons;
  const pct = Math.round((done / total) * 100);

  return (
    <div style={styles.courseCard}>
      <div style={styles.courseEmoji}>{course.emoji}</div>
      <div style={styles.courseInfo}>
        <div style={styles.courseTitle}>{course.title}</div>
        <div style={styles.progressRow}>
          <div style={styles.progressBar}>
            <div style={{ ...styles.progressFill, width: `${pct}%` }} />
          </div>
          <span style={styles.progressText}>{done}/{total} lessons</span>
        </div>
      </div>
      <button style={styles.continueBtn} onClick={() => setCurrentTab('courses')}>
        Continue →
      </button>
    </div>
  );
}

export default function HomePage() {
  const { setCurrentTab, courseProgress, streakDays, dailyCompleted } = useApp();

  return (
    <div style={styles.page}>
      {/* Hero */}
      <section style={styles.hero}>
        <DoodleSVG />
        <div style={styles.heroContent}>
          <h1 style={styles.headline}>Speak Indonesian.<br />Live in Bali.</h1>
          <p style={styles.subtext}>
            Practical, beginner-friendly lessons by Dhea Rinaldi
          </p>
          <div style={styles.ctaRow}>
            <button style={styles.btnPrimary} onClick={() => setCurrentTab('courses')}>
              Start Learning
            </button>
            <button style={styles.btnOutlined} onClick={() => setCurrentTab('phrases')}>
              Browse Phrases
            </button>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div style={styles.statsBar}>
        {[
          { label: 'Courses', value: '11' },
          { label: 'Flashcards', value: '158' },
          { label: 'Phrases', value: '100' },
          { label: 'Videos', value: '9' },
        ].map((s, i, arr) => (
          <div key={i} style={{ ...styles.statItem, ...(i === arr.length - 1 ? { borderRight: 'none' } : {}) }}>
            <span style={styles.statValue}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Continue Learning */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Continue Learning</h2>
          <button style={styles.linkBtn} onClick={() => setCurrentTab('courses')}>
            View all courses →
          </button>
        </div>
        <div style={styles.courseGrid}>
          {COURSES_DATA.map(course => (
            <CourseProgressCard
              key={course.id}
              course={course}
              progress={courseProgress[course.id]}
            />
          ))}
        </div>
      </section>

      {/* Today's Challenge */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Today's Challenge</h2>
        <div style={styles.challengeCard}>
          <div style={styles.challengeLeft}>
            <div style={styles.challengeBadge}>
              {dailyCompleted ? '✅ Completed' : '⚡ Daily Practice'}
            </div>
            <div style={styles.challengeTitle}>
              {dailyCompleted
                ? 'Great work today! Come back tomorrow.'
                : 'Test your Bahasa Indonesia skills'}
            </div>
            <p style={styles.challengeSub}>
              {dailyCompleted
                ? `You're on a 🔥 ${streakDays}-day streak. Keep it up!`
                : '5 quick questions · Takes about 3 minutes · Builds your streak'}
            </p>
          </div>
          <button
            style={dailyCompleted ? styles.btnDisabled : styles.btnPrimary}
            onClick={() => setCurrentTab('daily')}
            disabled={dailyCompleted}
          >
            {dailyCompleted ? 'Done for Today' : 'Start Challenge'}
          </button>
        </div>
      </section>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '0 32px 64px',
  },
  hero: {
    position: 'relative',
    borderRadius: 24,
    background: 'linear-gradient(135deg, #EEF8FB 0%, #FAF8F5 60%, #FFF5F5 100%)',
    padding: '72px 48px',
    marginTop: 32,
    overflow: 'hidden',
    minHeight: 300,
  },
  doodle: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
  heroContent: {
    position: 'relative',
    zIndex: 1,
    maxWidth: 520,
  },
  headline: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 800,
    fontSize: 52,
    lineHeight: 1.1,
    color: '#1A1A1A',
    letterSpacing: '-1.5px',
    marginBottom: 16,
  },
  subtext: {
    fontSize: 18,
    color: '#5A5A5A',
    lineHeight: 1.6,
    marginBottom: 32,
  },
  ctaRow: {
    display: 'flex',
    gap: 12,
    flexWrap: 'wrap',
  },
  btnPrimary: {
    background: '#3A8FA3',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '13px 28px',
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    cursor: 'pointer',
    transition: 'background 0.15s, transform 0.1s',
    letterSpacing: '0.1px',
  },
  btnOutlined: {
    background: 'transparent',
    color: '#3A8FA3',
    border: '2px solid #3A8FA3',
    borderRadius: 12,
    padding: '11px 28px',
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    cursor: 'pointer',
    transition: 'background 0.15s',
    letterSpacing: '0.1px',
  },
  btnDisabled: {
    background: '#E8E4DE',
    color: '#8A8A8A',
    border: 'none',
    borderRadius: 12,
    padding: '13px 28px',
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    cursor: 'default',
  },
  statsBar: {
    display: 'flex',
    justifyContent: 'center',
    gap: 0,
    background: '#FFFFFF',
    borderRadius: 16,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    margin: '24px 0',
    overflow: 'hidden',
  },
  statItem: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px 16px',
    borderRight: '1px solid #F0EDE8',
    gap: 2,
  },
  statValue: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 800,
    fontSize: 28,
    color: '#3A8FA3',
    lineHeight: 1,
  },
  statLabel: {
    fontSize: 13,
    color: '#8A8A8A',
    fontWeight: 500,
  },
  section: {
    marginTop: 40,
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 22,
    color: '#1A1A1A',
    marginBottom: 16,
  },
  linkBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#3A8FA3',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 600,
    fontSize: 14,
    padding: 0,
  },
  courseGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 16,
  },
  courseCard: {
    background: '#FFFFFF',
    borderRadius: 16,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    padding: '20px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  courseEmoji: {
    fontSize: 36,
    flexShrink: 0,
  },
  courseInfo: {
    flex: 1,
    minWidth: 0,
  },
  courseTitle: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 16,
    color: '#1A1A1A',
    marginBottom: 8,
  },
  progressRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  progressBar: {
    flex: 1,
    height: 6,
    background: '#F0EDE8',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: '#3A8FA3',
    borderRadius: 4,
    transition: 'width 0.3s ease',
  },
  progressText: {
    fontSize: 12,
    color: '#8A8A8A',
    whiteSpace: 'nowrap',
    fontWeight: 500,
  },
  continueBtn: {
    background: 'rgba(58, 143, 163, 0.1)',
    border: 'none',
    borderRadius: 10,
    padding: '8px 16px',
    color: '#3A8FA3',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 13,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  challengeCard: {
    background: 'linear-gradient(135deg, #3A8FA3 0%, #2a6f80 100%)',
    borderRadius: 16,
    padding: '28px 32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 24,
    color: '#fff',
  },
  challengeLeft: {
    flex: 1,
  },
  challengeBadge: {
    display: 'inline-block',
    background: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    padding: '4px 12px',
    fontSize: 12,
    fontWeight: 600,
    marginBottom: 10,
  },
  challengeTitle: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 20,
    marginBottom: 6,
  },
  challengeSub: {
    fontSize: 14,
    opacity: 0.85,
    lineHeight: 1.5,
  },
};
