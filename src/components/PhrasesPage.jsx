import { useState, useEffect, useRef } from 'react';
import { useApp } from '../AppContext';

const CATEGORIES = ['All', 'Greetings', 'Food', 'Transport', 'Shopping', 'Emergency', 'Social', 'Work'];

const PHRASES = [
  // Greetings
  { id: 1, cat: 'Greetings', indo: 'Selamat pagi!', eng: 'Good morning!', phonetic: 'seh-lah-maht pah-gee', usage: 'Used until about 11am' },
  { id: 2, cat: 'Greetings', indo: 'Apa kabar?', eng: 'How are you?', phonetic: 'ah-pah kah-bar', usage: 'Common friendly greeting' },
  { id: 3, cat: 'Greetings', indo: 'Kabar baik, terima kasih.', eng: 'I\'m fine, thank you.', phonetic: 'kah-bar bah-ik, teh-ree-mah kah-sih', usage: 'Standard reply to apa kabar' },
  { id: 4, cat: 'Greetings', indo: 'Nama saya...', eng: 'My name is...', phonetic: 'nah-mah sah-yah', usage: 'Introduce yourself' },
  { id: 5, cat: 'Greetings', indo: 'Senang bertemu dengan Anda.', eng: 'Nice to meet you.', phonetic: 'seh-nang ber-teh-moo deh-ngan an-dah', usage: 'Formal setting' },
  { id: 6, cat: 'Greetings', indo: 'Sampai jumpa!', eng: 'Goodbye! / See you!', phonetic: 'sahm-pah-ee joom-pah', usage: 'Friendly farewell' },
  { id: 7, cat: 'Greetings', indo: 'Hati-hati di jalan.', eng: 'Take care on the road.', phonetic: 'hah-tee hah-tee dee jah-lan', usage: 'Warm farewell when someone is leaving' },
  { id: 8, cat: 'Greetings', indo: 'Selamat datang!', eng: 'Welcome!', phonetic: 'seh-lah-maht dah-tang', usage: 'Welcoming guests' },

  // Food
  { id: 9, cat: 'Food', indo: 'Satu nasi goreng, tolong.', eng: 'One fried rice, please.', phonetic: 'sah-too nah-see go-reng, toh-long', usage: 'Ordering at a warung' },
  { id: 10, cat: 'Food', indo: 'Tidak pedas, ya?', eng: 'Not spicy, okay?', phonetic: 'tee-dak peh-das, yah', usage: 'Dietary request' },
  { id: 11, cat: 'Food', indo: 'Minta bon-nya.', eng: 'Can I have the bill?', phonetic: 'min-tah bohn-nyah', usage: 'Asking for the check' },
  { id: 12, cat: 'Food', indo: 'Enak sekali!', eng: 'So delicious!', phonetic: 'eh-nak seh-kah-lee', usage: 'Complimenting the food' },
  { id: 13, cat: 'Food', indo: 'Ada menu vegetarian?', eng: 'Do you have a vegetarian menu?', phonetic: 'ah-dah meh-noo veh-jeh-tah-ree-an', usage: 'Dietary inquiry' },
  { id: 14, cat: 'Food', indo: 'Air putih, tolong.', eng: 'Water, please.', phonetic: 'ah-eer poo-tih, toh-long', usage: 'Ordering plain water' },
  { id: 15, cat: 'Food', indo: 'Bisa tambah sambal?', eng: 'Can I have more sambal?', phonetic: 'bee-sah tam-bah sam-bal', usage: 'Asking for extra chili sauce' },
  { id: 16, cat: 'Food', indo: 'Pisang goreng satu, berapa?', eng: 'How much for one banana fritter?', phonetic: 'pee-sang go-reng sah-too, beh-rah-pah', usage: 'Buying street food' },

  // Transport
  { id: 17, cat: 'Transport', indo: 'Di mana halte bus?', eng: 'Where is the bus stop?', phonetic: 'dee mah-nah hal-teh boos', usage: 'Finding public transport' },
  { id: 18, cat: 'Transport', indo: 'Tolong ke pantai Kuta.', eng: 'Please take me to Kuta Beach.', phonetic: 'toh-long keh pan-tie koo-tah', usage: 'Telling a driver your destination' },
  { id: 19, cat: 'Transport', indo: 'Berapa jauh dari sini?', eng: 'How far is it from here?', phonetic: 'beh-rah-pah jah-ooh dah-ree see-nee', usage: 'Gauging travel distance' },
  { id: 20, cat: 'Transport', indo: 'Belok kiri / kanan.', eng: 'Turn left / right.', phonetic: 'beh-lok kee-ree / kah-nan', usage: 'Giving directions' },
  { id: 21, cat: 'Transport', indo: 'Lurus terus.', eng: 'Straight ahead.', phonetic: 'loo-roos teh-roos', usage: 'Navigation' },
  { id: 22, cat: 'Transport', indo: 'Berhenti di sini.', eng: 'Stop here.', phonetic: 'ber-hen-tee dee see-nee', usage: 'Asking driver to stop' },

  // Shopping
  { id: 23, cat: 'Shopping', indo: 'Berapa harganya?', eng: 'How much is it?', phonetic: 'beh-rah-pah har-gah-nyah', usage: 'Asking the price' },
  { id: 24, cat: 'Shopping', indo: 'Terlalu mahal.', eng: 'Too expensive.', phonetic: 'ter-lah-loo mah-hal', usage: 'Start of bargaining' },
  { id: 25, cat: 'Shopping', indo: 'Boleh kurang sedikit?', eng: 'Can you lower the price a little?', phonetic: 'boh-leh koo-rang seh-dee-kit', usage: 'Polite bargaining' },
  { id: 26, cat: 'Shopping', indo: 'Saya ambil dua, bisa lebih murah?', eng: 'I\'ll take two, can it be cheaper?', phonetic: 'sah-yah am-bil doo-ah, bee-sah leh-bih moo-rah', usage: 'Bulk discount negotiation' },
  { id: 27, cat: 'Shopping', indo: 'Ada ukuran lebih besar?', eng: 'Do you have a bigger size?', phonetic: 'ah-dah oo-koo-ran leh-bih beh-sar', usage: 'Clothing shopping' },
  { id: 28, cat: 'Shopping', indo: 'Saya hanya lihat-lihat saja.', eng: 'I\'m just looking.', phonetic: 'sah-yah hah-nyah lee-hat lee-hat sah-jah', usage: 'Browsing without intent to buy' },

  // Emergency
  { id: 29, cat: 'Emergency', indo: 'Tolong!', eng: 'Help!', phonetic: 'toh-long', usage: 'Urgent call for help' },
  { id: 30, cat: 'Emergency', indo: 'Panggil polisi!', eng: 'Call the police!', phonetic: 'pang-gil poh-lee-see', usage: 'Emergency situation' },
  { id: 31, cat: 'Emergency', indo: 'Saya butuh dokter.', eng: 'I need a doctor.', phonetic: 'sah-yah boo-too dok-ter', usage: 'Medical emergency' },
  { id: 32, cat: 'Emergency', indo: 'Di mana rumah sakit?', eng: 'Where is the hospital?', phonetic: 'dee mah-nah roo-mah sah-kit', usage: 'Finding medical care' },
  { id: 33, cat: 'Emergency', indo: 'Saya alergi terhadap...', eng: 'I am allergic to...', phonetic: 'sah-yah ah-ler-gee ter-hah-dap', usage: 'Communicating allergies' },
  { id: 34, cat: 'Emergency', indo: 'Saya kehilangan dompet saya.', eng: 'I lost my wallet.', phonetic: 'sah-yah keh-hee-lah-ngan dom-pet sah-yah', usage: 'Reporting lost items' },

  // Social
  { id: 35, cat: 'Social', indo: 'Anda dari mana?', eng: 'Where are you from?', phonetic: 'an-dah dah-ree mah-nah', usage: 'Common ice-breaker' },
  { id: 36, cat: 'Social', indo: 'Sudah lama tinggal di Bali?', eng: 'Have you lived in Bali long?', phonetic: 'soo-dah lah-mah ting-gal dee bah-lee', usage: 'Small talk with expats' },
  { id: 37, cat: 'Social', indo: 'Boleh saya foto di sini?', eng: 'May I take a photo here?', phonetic: 'boh-leh sah-yah foh-toh dee see-nee', usage: 'Asking permission' },
  { id: 38, cat: 'Social', indo: 'Saya tidak mengerti.', eng: 'I don\'t understand.', phonetic: 'sah-yah tee-dak meh-nger-tee', usage: 'When you\'re lost in conversation' },
  { id: 39, cat: 'Social', indo: 'Bisa bicara lebih pelan?', eng: 'Can you speak more slowly?', phonetic: 'bee-sah bee-chah-rah leh-bih peh-lan', usage: 'Asking for slower speech' },
  { id: 40, cat: 'Social', indo: 'Saya sedang belajar bahasa Indonesia.', eng: 'I\'m learning Indonesian.', phonetic: 'sah-yah seh-dang beh-lah-jar bah-hah-sah in-doh-neh-see-ah', usage: 'Explaining your language journey' },

  // Work
  { id: 41, cat: 'Work', indo: 'Rapat dimulai jam berapa?', eng: 'What time does the meeting start?', phonetic: 'rah-pat dee-moo-lye jam beh-rah-pah', usage: 'Office scheduling' },
  { id: 42, cat: 'Work', indo: 'Bisa kirim email ke saya?', eng: 'Can you send me an email?', phonetic: 'bee-sah kee-rim ee-mayl keh sah-yah', usage: 'Requesting follow-up' },
  { id: 43, cat: 'Work', indo: 'Kapan deadline-nya?', eng: 'When is the deadline?', phonetic: 'kah-pan dead-line-nyah', usage: 'Project management' },
  { id: 44, cat: 'Work', indo: 'Saya setuju.', eng: 'I agree.', phonetic: 'sah-yah seh-too-joo', usage: 'Expressing agreement' },
  { id: 45, cat: 'Work', indo: 'Saya ada pertanyaan.', eng: 'I have a question.', phonetic: 'sah-yah ah-dah per-tah-nyah-an', usage: 'Asking for the floor' },
];

const ANIMATION_CSS = `
@keyframes phraseIn {
  from { opacity: 0; transform: translateY(15px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes starPop {
  0%   { transform: scale(1)   rotate(0deg); }
  50%  { transform: scale(1.4) rotate(180deg); }
  100% { transform: scale(1)   rotate(360deg); }
}
@keyframes toastIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

function PhraseCard({ phrase, bookmarked, onBookmark, onCopy, animationDelay, flashing, animationKey }) {
  const [starAnim, setStarAnim] = useState(false);

  function handleBookmark() {
    setStarAnim(true);
    onBookmark(phrase.id);
  }

  return (
    <div
      key={animationKey}
      style={{
        ...styles.phraseCard,
        animation: `phraseIn 350ms ease ${animationDelay}ms both`,
        background: flashing ? '#DCFCE7' : '#FFFFFF',
        transition: 'background 200ms ease',
      }}
    >
      <div style={styles.phraseTop}>
        <span style={styles.catTag}>{phrase.cat}</span>
      </div>
      <div style={styles.indonesian}>{phrase.indo}</div>
      <div style={styles.english}>{phrase.eng}</div>
      <div style={styles.usage}>{phrase.usage}</div>

      {/* Bottom row: phonetic + bookmark + copy */}
      <div style={styles.cardFooter}>
        <span style={styles.phoneticFooter}>/{phrase.phonetic}/</span>
        <div style={styles.cardActions}>
          <button
            style={styles.actionBtn}
            onClick={handleBookmark}
            title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
            onAnimationEnd={() => setStarAnim(false)}
          >
            <span
              style={{
                display: 'inline-block',
                fontSize: 20,
                color: bookmarked ? '#F59E0B' : '#B0ACA6',
                animation: starAnim ? 'starPop 300ms ease forwards' : 'none',
              }}
            >
              {bookmarked ? '★' : '☆'}
            </span>
          </button>
          <button
            style={styles.actionBtn}
            onClick={() => onCopy(phrase)}
            title="Copy Indonesian phrase"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#B0ACA6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PhrasesPage() {
  const { bookmarkedPhrases, toggleBookmark } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [toast, setToast] = useState(null);
  const [flashingId, setFlashingId] = useState(null);
  const [filterKey, setFilterKey] = useState(0);
  const toastTimer = useRef(null);

  // Re-trigger entrance animation when filter/search changes
  useEffect(() => {
    setFilterKey(k => k + 1);
  }, [activeCategory, search, showBookmarks]);

  function showToast(message) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 2000);
  }

  function handleCopy(phrase) {
    navigator.clipboard.writeText(phrase.indo).then(() => {
      showToast('Copied!');
      setFlashingId(phrase.id);
      setTimeout(() => setFlashingId(null), 300);
    });
  }

  const filtered = PHRASES.filter(p => {
    const matchesCat = activeCategory === 'All' || p.cat === activeCategory;
    const matchesSearch = !search ||
      p.indo.toLowerCase().includes(search.toLowerCase()) ||
      p.eng.toLowerCase().includes(search.toLowerCase());
    const matchesBookmark = !showBookmarks || bookmarkedPhrases.includes(p.id);
    return matchesCat && matchesSearch && matchesBookmark;
  });

  return (
    <div style={styles.page}>
      <style>{ANIMATION_CSS}</style>

      <div style={styles.header}>
        <h1 style={styles.pageTitle}>Phrase Book</h1>
        <p style={styles.pageSubtitle}>45 essential phrases · Star a phrase to save it as a favourite</p>
      </div>

      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search phrases..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={styles.searchInput}
        />
        <button
          style={{ ...styles.bookmarkToggle, ...(showBookmarks ? styles.bookmarkToggleActive : {}) }}
          onClick={() => setShowBookmarks(b => !b)}
        >
          {showBookmarks ? '★ Saved' : '☆ Show Saved'}
        </button>
      </div>

      <div style={styles.categoryRow}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            style={{ ...styles.catBtn, ...(activeCategory === cat ? styles.catActive : {}) }}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div style={styles.resultsInfo}>
        {filtered.length} phrase{filtered.length !== 1 ? 's' : ''}
        {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
      </div>

      <div style={styles.phraseList}>
        {filtered.map((phrase, index) => {
          const bookmarked = bookmarkedPhrases.includes(phrase.id);
          return (
            <PhraseCard
              key={`${filterKey}-${phrase.id}`}
              animationKey={`${filterKey}-${phrase.id}`}
              phrase={phrase}
              bookmarked={bookmarked}
              onBookmark={toggleBookmark}
              onCopy={handleCopy}
              animationDelay={index * 40}
              flashing={flashingId === phrase.id}
            />
          );
        })}
        {filtered.length === 0 && (
          <div style={styles.empty}>No phrases found. Try a different search or category.</div>
        )}
      </div>

      {/* Toast notification */}
      {toast && (
        <div style={styles.toast}>
          {toast}
        </div>
      )}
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
  controls: {
    display: 'flex',
    gap: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    border: '1.5px solid #E8E4DE',
    borderRadius: 8,
    padding: '10px 16px',
    fontSize: 14,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: '#1A1A1A',
    background: '#FFFFFF',
    outline: 'none',
  },
  bookmarkToggle: {
    background: '#FFFFFF',
    border: '1.5px solid #E8E4DE',
    borderRadius: 8,
    padding: '10px 16px',
    fontSize: 13,
    fontWeight: 600,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: '#5A5A5A',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  bookmarkToggleActive: {
    background: '#FFF7ED',
    borderColor: '#FED7AA',
    color: '#92400E',
  },
  categoryRow: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  catBtn: {
    background: '#FFFFFF',
    border: '1.5px solid #E8E4DE',
    borderRadius: 20,
    padding: '6px 16px',
    fontSize: 13,
    fontWeight: 600,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: '#5A5A5A',
    cursor: 'pointer',
  },
  catActive: {
    background: '#8B1A1A',
    borderColor: '#8B1A1A',
    color: '#fff',
  },
  resultsInfo: {
    fontSize: 13,
    color: '#8A8A8A',
    marginBottom: 20,
    fontWeight: 500,
  },
  phraseList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 16,
  },
  phraseCard: {
    background: '#FFFFFF',
    borderRadius: 16,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    padding: '20px 22px',
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
  },
  phraseTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  catTag: {
    background: '#F0EDE8',
    borderRadius: 10,
    padding: '2px 10px',
    fontSize: 11,
    fontWeight: 700,
    color: '#5A5A5A',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
  },
  indonesian: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 800,
    fontSize: 19,
    color: '#1A1A1A',
    letterSpacing: '-0.2px',
  },
  english: {
    fontSize: 15,
    color: '#3A8FA3',
    fontWeight: 600,
  },
  usage: {
    fontSize: 12,
    color: '#B0ACA6',
    marginTop: 2,
    lineHeight: 1.4,
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTop: '1px solid #F0EDE8',
  },
  phoneticFooter: {
    fontSize: 12,
    color: '#8A8A8A',
    fontStyle: 'italic',
    letterSpacing: '0.2px',
    flex: 1,
  },
  cardActions: {
    display: 'flex',
    gap: 4,
    alignItems: 'center',
  },
  actionBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    minWidth: 36,
    minHeight: 36,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    lineHeight: 1,
  },
  empty: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    color: '#8A8A8A',
    padding: '60px 0',
    fontSize: 15,
  },
  toast: {
    position: 'fixed',
    bottom: 32,
    left: '50%',
    transform: 'translateX(-50%)',
    background: '#3A8FA3',
    color: '#FFFFFF',
    padding: '12px 24px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    pointerEvents: 'none',
    zIndex: 9999,
    animation: 'toastIn 200ms ease both',
    boxShadow: '0 4px 16px rgba(58,143,163,0.35)',
  },
};
