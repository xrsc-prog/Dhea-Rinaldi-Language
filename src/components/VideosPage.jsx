import { useState } from 'react';

const VIDEOS = [
  {
    id: 1,
    title: 'Intro to Bahasa Indonesia — Start Here',
    description: 'Everything you need to know before your first lesson. The sounds, the logic, and why Indonesian is one of the easiest languages to start.',
    duration: '12:34',
    level: 'Beginner',
    thumbnail: '🎬',
    views: '4.2K',
    date: 'Jan 2025',
    tags: ['Intro', 'Overview'],
  },
  {
    id: 2,
    title: 'How to Greet Like a Local in Bali',
    description: 'Morning, afternoon, evening — and the subtle differences between formal and casual greetings you\'ll hear every day.',
    duration: '8:47',
    level: 'Beginner',
    thumbnail: '👋',
    views: '3.8K',
    date: 'Jan 2025',
    tags: ['Greetings', 'Culture'],
  },
  {
    id: 3,
    title: 'Ordering Food at a Warung — Full Walkthrough',
    description: 'Watch me order at a real warung in Ubud. Every phrase you need, in context, with subtitles.',
    duration: '15:22',
    level: 'Beginner',
    thumbnail: '🍜',
    views: '6.1K',
    date: 'Feb 2025',
    tags: ['Food', 'Real Life'],
  },
  {
    id: 4,
    title: 'Bargaining at Pasar Badung — Tips & Phrases',
    description: 'The art of tawar-menawar. How to politely negotiate without offending and get a fair price at the market.',
    duration: '11:08',
    level: 'Intermediate',
    thumbnail: '🛍️',
    views: '5.3K',
    date: 'Feb 2025',
    tags: ['Shopping', 'Culture'],
  },
  {
    id: 5,
    title: 'Indonesian Numbers — Counting to a Million',
    description: 'Prices, phone numbers, dates — numbers are everywhere. This video makes them stick fast.',
    duration: '9:15',
    level: 'Beginner',
    thumbnail: '🔢',
    views: '2.9K',
    date: 'Mar 2025',
    tags: ['Numbers', 'Practical'],
  },
  {
    id: 6,
    title: 'Hailing a Gojek & Giving Directions',
    description: 'Real conversation practice: how to get in a gojek, explain your destination, and navigate Bali like you\'ve lived here for years.',
    duration: '13:50',
    level: 'Beginner',
    thumbnail: '🛵',
    views: '4.7K',
    date: 'Mar 2025',
    tags: ['Transport', 'Real Life'],
  },
  {
    id: 7,
    title: 'Informal Indonesian — Slang & Particle Words',
    description: 'Dong, sih, deh, nih — the tiny words that make you sound natural. This is what they don\'t teach in textbooks.',
    duration: '16:33',
    level: 'Advanced',
    thumbnail: '😎',
    views: '3.1K',
    date: 'Apr 2025',
    tags: ['Slang', 'Grammar'],
  },
  {
    id: 8,
    title: 'Balinese Temple Etiquette — What to Say & Do',
    description: 'A culturally respectful guide to visiting puras: the right phrases, what to wear, and how to engage respectfully.',
    duration: '10:45',
    level: 'Intermediate',
    thumbnail: '🎋',
    views: '7.2K',
    date: 'Apr 2025',
    tags: ['Culture', 'Bali'],
  },
  {
    id: 9,
    title: '30-Minute Indonesian Conversation Challenge',
    description: 'I challenged myself to spend 30 minutes speaking only Indonesian with my neighbour in Canggu. Full breakdown of what worked and what didn\'t.',
    duration: '22:17',
    level: 'Intermediate',
    thumbnail: '⏱️',
    views: '8.9K',
    date: 'May 2025',
    tags: ['Practice', 'Challenge'],
  },
];

const LEVEL_COLORS = {
  Beginner: { bg: '#E8F9F1', color: '#166534' },
  Intermediate: { bg: '#FFF7ED', color: '#92400E' },
  Advanced: { bg: '#FEF2F2', color: '#991B1B' },
};

export default function VideosPage() {
  const [filter, setFilter] = useState('All');
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const filtered = filter === 'All' ? VIDEOS : VIDEOS.filter(v => v.level === filter);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.pageTitle}>Videos</h1>
        <p style={styles.pageSubtitle}>9 lessons · Filmed in Bali · Subtitles available</p>
      </div>

      <div style={styles.filters}>
        {levels.map(l => (
          <button
            key={l}
            style={{ ...styles.filterBtn, ...(filter === l ? styles.filterActive : {}) }}
            onClick={() => setFilter(l)}
          >
            {l}
          </button>
        ))}
      </div>

      <div style={styles.grid}>
        {filtered.map(video => {
          const lvl = LEVEL_COLORS[video.level];
          return (
            <div key={video.id} style={styles.card}>
              <div style={styles.thumbnail}>
                <span style={styles.thumbEmoji}>{video.thumbnail}</span>
                <div style={styles.durationBadge}>{video.duration}</div>
                <div style={styles.playOverlay}>
                  <div style={styles.playBtn}>▶</div>
                </div>
              </div>
              <div style={styles.cardBody}>
                <div style={styles.cardMeta}>
                  <span style={{ ...styles.levelBadge, background: lvl.bg, color: lvl.color }}>
                    {video.level}
                  </span>
                  <span style={styles.views}>{video.views} views</span>
                  <span style={styles.date}>{video.date}</span>
                </div>
                <h3 style={styles.videoTitle}>{video.title}</h3>
                <p style={styles.videoDesc}>{video.description}</p>
                <div style={styles.tags}>
                  {video.tags.map(tag => (
                    <span key={tag} style={styles.tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '32px 32px 64px',
  },
  header: { marginBottom: 24 },
  pageTitle: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 800,
    fontSize: 36,
    color: '#1A1A1A',
    marginBottom: 6,
  },
  pageSubtitle: { fontSize: 15, color: '#5A5A5A' },
  filters: {
    display: 'flex',
    gap: 8,
    marginBottom: 28,
  },
  filterBtn: {
    background: '#FFFFFF',
    border: '1.5px solid #E8E4DE',
    borderRadius: 20,
    padding: '7px 18px',
    fontSize: 13,
    fontWeight: 600,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: '#5A5A5A',
    cursor: 'pointer',
  },
  filterActive: {
    background: '#3A8FA3',
    borderColor: '#3A8FA3',
    color: '#fff',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 20,
  },
  card: {
    background: '#FFFFFF',
    borderRadius: 16,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'box-shadow 0.2s, transform 0.15s',
  },
  thumbnail: {
    position: 'relative',
    height: 160,
    background: 'linear-gradient(135deg, #EEF8FB, #E8F0F5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbEmoji: {
    fontSize: 56,
    filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.12))',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    background: 'rgba(0,0,0,0.65)',
    color: '#fff',
    borderRadius: 6,
    padding: '2px 8px',
    fontSize: 12,
    fontWeight: 700,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  playOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(58, 143, 163, 0)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.2s',
  },
  playBtn: {
    width: 52,
    height: 52,
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 20,
    color: '#3A8FA3',
    boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
  },
  cardBody: {
    padding: '16px 18px 20px',
  },
  cardMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  levelBadge: {
    borderRadius: 10,
    padding: '2px 9px',
    fontSize: 11,
    fontWeight: 700,
  },
  views: {
    fontSize: 12,
    color: '#8A8A8A',
  },
  date: {
    fontSize: 12,
    color: '#B0ACA6',
    marginLeft: 'auto',
  },
  videoTitle: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 15,
    color: '#1A1A1A',
    marginBottom: 6,
    lineHeight: 1.35,
  },
  videoDesc: {
    fontSize: 13,
    color: '#5A5A5A',
    lineHeight: 1.55,
    marginBottom: 12,
  },
  tags: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },
  tag: {
    background: '#F0EDE8',
    borderRadius: 8,
    padding: '3px 9px',
    fontSize: 11,
    fontWeight: 600,
    color: '#5A5A5A',
  },
};
