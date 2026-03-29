import { useState, useEffect, useRef } from 'react';
import { useApp } from '../AppContext';

// ─── Data ────────────────────────────────────────────────────────────────────

const DECKS = [
  {
    id: 'common-words',
    title: 'Common Words',
    emoji: '💬',
    cardCount: 40,
    cards: [
      { id: 0, indonesian: 'Selamat pagi', english: 'Good morning', example: 'Selamat pagi, Pak!', exampleEn: 'Good morning, sir!' },
      { id: 1, indonesian: 'Selamat siang', english: 'Good afternoon', example: 'Selamat siang, Bu Dhea.', exampleEn: 'Good afternoon, Mrs Dhea.' },
      { id: 2, indonesian: 'Selamat malam', english: 'Good evening/night', example: 'Selamat malam semua!', exampleEn: 'Good evening everyone!' },
      { id: 3, indonesian: 'Terima kasih', english: 'Thank you', example: 'Terima kasih banyak!', exampleEn: 'Thank you very much!' },
      { id: 4, indonesian: 'Sama-sama', english: "You're welcome", example: 'Sama-sama, dengan senang hati.', exampleEn: "You're welcome, with pleasure." },
      { id: 5, indonesian: 'Permisi', english: 'Excuse me', example: 'Permisi, boleh saya lewat?', exampleEn: 'Excuse me, may I pass?' },
      { id: 6, indonesian: 'Maaf', english: 'Sorry', example: 'Maaf, saya terlambat.', exampleEn: 'Sorry, I am late.' },
      { id: 7, indonesian: 'Tolong', english: 'Please / Help', example: 'Tolong bantu saya.', exampleEn: 'Please help me.' },
      { id: 8, indonesian: 'Ya', english: 'Yes', example: 'Ya, saya mengerti.', exampleEn: 'Yes, I understand.' },
      { id: 9, indonesian: 'Tidak', english: 'No', example: 'Tidak, terima kasih.', exampleEn: 'No, thank you.' },
    ],
  },
  {
    id: 'verbs',
    title: 'Essential Verbs',
    emoji: '⚡',
    cardCount: 35,
    cards: [
      { id: 0, indonesian: 'Makan', english: 'To eat', example: 'Saya mau makan nasi goreng.', exampleEn: 'I want to eat fried rice.' },
      { id: 1, indonesian: 'Minum', english: 'To drink', example: 'Dia minum kopi setiap pagi.', exampleEn: 'She drinks coffee every morning.' },
      { id: 2, indonesian: 'Pergi', english: 'To go', example: 'Kita pergi ke pantai.', exampleEn: 'We go to the beach.' },
      { id: 3, indonesian: 'Datang', english: 'To come', example: 'Kapan kamu datang?', exampleEn: 'When are you coming?' },
      { id: 4, indonesian: 'Tinggal', english: 'To live / stay', example: 'Saya tinggal di Bali.', exampleEn: 'I live in Bali.' },
      { id: 5, indonesian: 'Belajar', english: 'To study / learn', example: 'Saya belajar bahasa Indonesia.', exampleEn: 'I am studying Indonesian.' },
      { id: 6, indonesian: 'Bekerja', english: 'To work', example: 'Dia bekerja di kantor.', exampleEn: 'She works in an office.' },
      { id: 7, indonesian: 'Tidur', english: 'To sleep', example: 'Anak itu sudah tidur.', exampleEn: 'The child is already asleep.' },
      { id: 8, indonesian: 'Bangun', english: 'To wake up', example: 'Saya bangun jam enam.', exampleEn: 'I wake up at six.' },
      { id: 9, indonesian: 'Membeli', english: 'To buy', example: 'Saya mau membeli oleh-oleh.', exampleEn: 'I want to buy souvenirs.' },
    ],
  },
  {
    id: 'food',
    title: 'Food & Drinks',
    emoji: '🍛',
    cardCount: 32,
    cards: [
      { id: 0, indonesian: 'Nasi goreng', english: 'Fried rice', example: 'Nasi goreng adalah makanan favorit saya.', exampleEn: 'Fried rice is my favourite food.' },
      { id: 1, indonesian: 'Mie goreng', english: 'Fried noodles', example: 'Satu mie goreng, pedas ya!', exampleEn: 'One fried noodles, spicy please!' },
      { id: 2, indonesian: 'Sate', english: 'Satay (grilled skewers)', example: 'Sate ayam atau sate kambing?', exampleEn: 'Chicken satay or goat satay?' },
      { id: 3, indonesian: 'Gado-gado', english: 'Vegetable salad with peanut sauce', example: 'Gado-gado tidak pakai telur, ya.', exampleEn: 'Gado-gado without egg, please.' },
      { id: 4, indonesian: 'Rendang', english: 'Slow-cooked spicy beef', example: 'Rendang Padang sangat enak!', exampleEn: 'Padang rendang is so delicious!' },
      { id: 5, indonesian: 'Es teh', english: 'Iced tea', example: 'Satu es teh manis, tolong.', exampleEn: 'One sweet iced tea, please.' },
      { id: 6, indonesian: 'Kopi tubruk', english: 'Indonesian black coffee', example: 'Kopi tubruk khas warung Bali.', exampleEn: 'Kopi tubruk is a Balinese warung specialty.' },
      { id: 7, indonesian: 'Pedas', english: 'Spicy', example: 'Jangan terlalu pedas, ya?', exampleEn: "Don't make it too spicy, okay?" },
      { id: 8, indonesian: 'Manis', english: 'Sweet', example: 'Terlalu manis untuk saya.', exampleEn: 'Too sweet for me.' },
      { id: 9, indonesian: 'Enak', english: 'Delicious / tasty', example: 'Wah, enak sekali!', exampleEn: 'Wow, so delicious!' },
    ],
  },
  {
    id: 'numbers',
    title: 'Numbers',
    emoji: '🔢',
    cardCount: 25,
    cards: [
      { id: 0, indonesian: 'Satu', english: 'One (1)', example: 'Satu porsi, tolong.', exampleEn: 'One serving, please.' },
      { id: 1, indonesian: 'Dua', english: 'Two (2)', example: 'Dua orang.', exampleEn: 'Two people.' },
      { id: 2, indonesian: 'Tiga', english: 'Three (3)', example: 'Tiga ratus ribu rupiah.', exampleEn: 'Three hundred thousand rupiah.' },
      { id: 3, indonesian: 'Empat', english: 'Four (4)', example: 'Empat meja tersedia.', exampleEn: 'Four tables available.' },
      { id: 4, indonesian: 'Lima', english: 'Five (5)', example: 'Lima menit lagi.', exampleEn: 'Five more minutes.' },
      { id: 5, indonesian: 'Sepuluh', english: 'Ten (10)', example: 'Sepuluh ribu saja.', exampleEn: 'Just ten thousand.' },
      { id: 6, indonesian: 'Dua puluh', english: 'Twenty (20)', example: 'Umur saya dua puluh tahun.', exampleEn: 'I am twenty years old.' },
      { id: 7, indonesian: 'Seratus', english: 'One hundred (100)', example: 'Seratus ribu rupiah.', exampleEn: 'One hundred thousand rupiah.' },
      { id: 8, indonesian: 'Seribu', english: 'One thousand (1,000)', example: 'Seribu rupiah kembaliannya.', exampleEn: 'One thousand rupiah in change.' },
      { id: 9, indonesian: 'Satu juta', english: 'One million (1,000,000)', example: 'Harganya satu juta rupiah.', exampleEn: 'The price is one million rupiah.' },
    ],
  },
  {
    id: 'places',
    title: 'Places & Locations',
    emoji: '📍',
    cardCount: 26,
    cards: [
      { id: 0, indonesian: 'Pantai', english: 'Beach', example: 'Pantai Kuta sangat ramai.', exampleEn: 'Kuta Beach is very crowded.' },
      { id: 1, indonesian: 'Pasar', english: 'Market', example: 'Kita ke pasar pagi ini.', exampleEn: 'We are going to the market this morning.' },
      { id: 2, indonesian: 'Warung', english: 'Small local eatery', example: 'Warung ini murah dan enak.', exampleEn: 'This warung is cheap and tasty.' },
      { id: 3, indonesian: 'Pura', english: 'Hindu temple (Bali)', example: 'Pura Tanah Lot sangat indah.', exampleEn: 'Tanah Lot Temple is very beautiful.' },
      { id: 4, indonesian: 'Jalan', english: 'Street / road', example: 'Jalan Raya Seminyak macet.', exampleEn: 'Seminyak main road is congested.' },
      { id: 5, indonesian: 'Hotel', english: 'Hotel', example: 'Hotel kami dekat bandara.', exampleEn: 'Our hotel is near the airport.' },
      { id: 6, indonesian: 'Bandara', english: 'Airport', example: 'Bandara Ngurah Rai ada di Bali.', exampleEn: 'Ngurah Rai Airport is in Bali.' },
      { id: 7, indonesian: 'Rumah sakit', english: 'Hospital', example: 'Di mana rumah sakit terdekat?', exampleEn: 'Where is the nearest hospital?' },
      { id: 8, indonesian: 'Apotek', english: 'Pharmacy', example: 'Ada apotek di dekat sini?', exampleEn: 'Is there a pharmacy nearby?' },
      { id: 9, indonesian: 'ATM', english: 'ATM', example: 'Saya perlu cari ATM dulu.', exampleEn: 'I need to find an ATM first.' },
    ],
  },
];

// ─── Constants ───────────────────────────────────────────────────────────────

const TEAL = '#3A8FA3';
const CRIMSON = '#8B1A1A';
const BG = '#FAF8F5';
const FONT = "'Plus Jakarta Sans', sans-serif";
const RING_R = 28;
const RING_STROKE = 5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_R;
const CONFETTI_COLORS = [TEAL, CRIMSON, '#F0A500', '#2E7D32', '#7B1FA2', '#E65100'];
const LS_DIRECTION_KEY = (deckId) => `dhea_flashcard_direction_${deckId}`;

// ─── Keyframe animations (injected once) ─────────────────────────────────────

const ANIMATION_CSS = `
  @keyframes cardEntrance {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0);    }
  }
  @keyframes cardShake {
    0%,100% { transform: translateX(0);  }
    20%     { transform: translateX(-8px); }
    40%     { transform: translateX(8px);  }
    60%     { transform: translateX(-8px); }
    80%     { transform: translateX(8px);  }
  }
  @keyframes flyOff {
    to { transform: translateX(120%) rotate(15deg); opacity: 0; }
  }
  @keyframes confettiFall {
    from { transform: translateY(-20px) rotate(0deg);   opacity: 1; }
    to   { transform: translateY(400px) rotate(720deg); opacity: 0; }
  }
  @keyframes ringProgress {
    from { stroke-dashoffset: var(--dash-total); }
    to   { stroke-dashoffset: var(--dash-offset); }
  }
  @media (prefers-reduced-motion: reduce) {
    @keyframes cardEntrance  { from { opacity:0; } to { opacity:1; } }
    @keyframes cardShake     { 0%,100% { transform: none; } }
    @keyframes flyOff        { to { opacity:0; } }
    @keyframes confettiFall  { to { opacity:0; } }
    @keyframes ringProgress  { from { stroke-dashoffset: var(--dash-offset); } }
  }
`;

// ─── Progress Ring ────────────────────────────────────────────────────────────

function ProgressRing({ pct }) {
  const offset = RING_CIRCUMFERENCE * (1 - pct / 100);
  const size = (RING_R + RING_STROKE) * 2 + 4;
  const cx = size / 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ display: 'block' }}
      aria-hidden="true"
    >
      {/* Track */}
      <circle
        cx={cx}
        cy={cx}
        r={RING_R}
        fill="none"
        stroke="#E8E4DE"
        strokeWidth={RING_STROKE}
      />
      {/* Progress arc */}
      <circle
        cx={cx}
        cy={cx}
        r={RING_R}
        fill="none"
        stroke={TEAL}
        strokeWidth={RING_STROKE}
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        style={{
          '--dash-total': RING_CIRCUMFERENCE,
          '--dash-offset': offset,
          strokeDashoffset: offset,
          transform: 'rotate(-90deg)',
          transformOrigin: 'center',
          animation: 'ringProgress 900ms cubic-bezier(0.4,0,0.2,1) both',
        }}
      />
      {/* Percentage text */}
      <text
        x={cx}
        y={cx}
        textAnchor="middle"
        dominantBaseline="central"
        fill={pct > 0 ? TEAL : '#B0ACA6'}
        fontSize="11"
        fontWeight="700"
        fontFamily={FONT}
      >
        {pct}%
      </text>
    </svg>
  );
}

// ─── Deck Card ────────────────────────────────────────────────────────────────

function DeckCard({ deck, mastered, total, onStudy, index }) {
  const [hovered, setHovered] = useState(false);
  const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return (
    <div
      style={{
        background: '#FFFFFF',
        borderRadius: 20,
        boxShadow: hovered
          ? '0 8px 32px rgba(58,143,163,0.18)'
          : '0 2px 12px rgba(0,0,0,0.08)',
        padding: '28px 24px 24px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        transition: 'box-shadow 0.2s ease, transform 0.2s ease',
        opacity: 0,
        animation: `cardEntrance 350ms ease ${index * 80}ms both`,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onStudy}
    >
      <div style={{ fontSize: 36, marginBottom: 4 }}>{deck.emoji}</div>
      <h3
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 17,
          color: '#1A1A1A',
          margin: 0,
        }}
      >
        {deck.title}
      </h3>
      <p style={{ fontSize: 13, color: '#8A8A8A', fontWeight: 500, margin: 0 }}>
        {deck.cardCount} cards
      </p>

      {/* Ring + label row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginTop: 10,
        }}
      >
        <ProgressRing pct={pct} />
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#8A8A8A',
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            mastered
          </div>
          <div
            style={{
              fontSize: 15,
              color: pct > 0 ? TEAL : '#B0ACA6',
              fontWeight: 700,
              fontFamily: FONT,
            }}
          >
            {mastered}/{total}
          </div>
        </div>
      </div>

      <button
        style={{
          marginTop: 14,
          background: TEAL,
          color: '#fff',
          border: 'none',
          borderRadius: 10,
          padding: '10px 0',
          fontSize: 13,
          fontWeight: 700,
          fontFamily: FONT,
          cursor: 'pointer',
          letterSpacing: '0.2px',
        }}
        onClick={(e) => {
          e.stopPropagation();
          onStudy();
        }}
      >
        Study Now →
      </button>
    </div>
  );
}

// ─── Direction Toggle ─────────────────────────────────────────────────────────

function DirectionToggle({ direction, onChange }) {
  const options = [
    { value: 'en-id', label: '🇬🇧 English → Indonesian' },
    { value: 'id-en', label: '🇮🇩 Indonesian → English' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 24 }}>
      <span
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: '#8A8A8A',
          textTransform: 'uppercase',
          letterSpacing: '0.8px',
          fontFamily: FONT,
        }}
      >
        Study direction:
      </span>
      <div style={{ display: 'flex', gap: 8 }}>
        {options.map((opt) => {
          const active = direction === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => onChange(opt.value)}
              style={{
                fontFamily: FONT,
                fontSize: 13,
                fontWeight: 700,
                padding: '8px 16px',
                borderRadius: 10,
                cursor: 'pointer',
                border: active ? `2px solid ${TEAL}` : '2px solid #E8E4DE',
                background: active ? '#EEF8FB' : '#FFFFFF',
                color: active ? TEAL : '#5A5A5A',
                transition: 'all 0.15s ease',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Flash Card (3D flip) ─────────────────────────────────────────────────────

function FlashCard({ card, direction, onCorrect, onHard }) {
  const [flipped, setFlipped] = useState(false);
  const [animation, setAnimation] = useState(null); // 'shake' | 'flyOff' | null
  const isEnToId = direction === 'en-id';

  const handleFlip = () => {
    if (animation) return;
    setFlipped((f) => !f);
  };

  const handleHard = () => {
    if (animation) return;
    setAnimation('shake');
    setTimeout(() => {
      setAnimation(null);
      onHard();
    }, 420);
  };

  const handleCorrect = () => {
    if (animation) return;
    setAnimation('flyOff');
    setTimeout(() => {
      onCorrect();
    }, 320);
  };

  // Front content
  const frontLabel = isEnToId ? 'ENGLISH' : 'INDONESIAN';
  const frontWord = isEnToId ? card.english : card.indonesian;
  const frontWordColor = isEnToId ? '#1A1A1A' : TEAL;
  const frontHint = isEnToId ? 'Tap to reveal Indonesian' : 'Tap to reveal English';

  // Back content
  const backLabel = isEnToId ? 'INDONESIAN' : 'ENGLISH';
  const backWord = isEnToId ? card.indonesian : card.english;
  const backWordColor = isEnToId ? TEAL : '#1A1A1A';

  const cardAnimation =
    animation === 'shake'
      ? 'cardShake 400ms ease both'
      : animation === 'flyOff'
      ? 'flyOff 300ms ease forwards'
      : 'none';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
        width: '100%',
      }}
    >
      {/* Outer container with perspective */}
      <div
        style={{
          perspective: '1000px',
          width: '100%',
          maxWidth: 520,
          minHeight: 300,
          animation: cardAnimation,
        }}
      >
        {/* Inner flip container */}
        <div
          onClick={handleFlip}
          style={{
            position: 'relative',
            width: '100%',
            minHeight: 300,
            transformStyle: 'preserve-3d',
            transition: 'transform 500ms ease-in-out',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          {/* FRONT FACE */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              position: 'absolute',
              inset: 0,
              background: '#FFFFFF',
              borderRadius: 20,
              boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 32px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#8A8A8A',
                textTransform: 'uppercase',
                letterSpacing: '1.2px',
                fontFamily: FONT,
                marginBottom: 16,
              }}
            >
              {frontLabel}
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 36,
                color: frontWordColor,
                marginBottom: 12,
                letterSpacing: '-0.5px',
                lineHeight: 1.2,
              }}
            >
              {frontWord}
            </div>
            <div
              style={{
                fontSize: 13,
                color: '#B0ACA6',
                fontStyle: 'italic',
              }}
            >
              {frontHint}
            </div>
          </div>

          {/* BACK FACE */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              position: 'absolute',
              inset: 0,
              transform: 'rotateY(180deg)',
              background: 'linear-gradient(135deg, #EEF8FB 0%, #FFFFFF 100%)',
              borderRadius: 20,
              boxShadow: '0 4px 24px rgba(58,143,163,0.15)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 32px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#8A8A8A',
                textTransform: 'uppercase',
                letterSpacing: '1.2px',
                fontFamily: FONT,
                marginBottom: 16,
              }}
            >
              {backLabel}
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 36,
                color: backWordColor,
                marginBottom: 16,
                letterSpacing: '-0.5px',
                lineHeight: 1.2,
              }}
            >
              {backWord}
            </div>
            <div
              style={{
                fontSize: 14,
                color: '#5A5A5A',
                fontStyle: 'italic',
                marginBottom: 8,
                lineHeight: 1.5,
                maxWidth: 340,
              }}
            >
              &ldquo;{card.example}&rdquo;
            </div>
            <div
              style={{
                fontSize: 12,
                color: '#9A9A9A',
                lineHeight: 1.4,
                maxWidth: 340,
              }}
            >
              {card.exampleEn}
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons — appear after flip */}
      {flipped && (
        <div
          style={{
            display: 'flex',
            gap: 12,
            animation: 'cardEntrance 250ms ease both',
          }}
        >
          <button
            onClick={handleHard}
            style={{
              background: '#FEF2F2',
              border: '1.5px solid #FECACA',
              color: '#991B1B',
              borderRadius: 12,
              padding: '11px 28px',
              fontSize: 14,
              fontWeight: 700,
              fontFamily: FONT,
              cursor: 'pointer',
              transition: 'background 0.15s',
            }}
          >
            😕 Hard
          </button>
          <button
            onClick={handleCorrect}
            style={{
              background: '#E8F9F1',
              border: '1.5px solid #A7F3D0',
              color: '#166534',
              borderRadius: 12,
              padding: '11px 28px',
              fontSize: 14,
              fontWeight: 700,
              fontFamily: FONT,
              cursor: 'pointer',
              transition: 'background 0.15s',
            }}
          >
            Got it 🙂
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Confetti ─────────────────────────────────────────────────────────────────

function Confetti() {
  const particles = useRef(
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      left: `${5 + Math.random() * 90}%`,
      width: 8 + Math.random() * 6,
      height: 8 + Math.random() * 6,
      delay: `${Math.random() * 600}ms`,
      duration: `${1200 + Math.random() * 800}ms`,
      borderRadius: Math.random() > 0.5 ? '50%' : '2px',
    }))
  ).current;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            top: 0,
            left: p.left,
            width: p.width,
            height: p.height,
            background: p.color,
            borderRadius: p.borderRadius,
            animation: `confettiFall ${p.duration} ${p.delay} ease-in both`,
          }}
        />
      ))}
    </div>
  );
}

// ─── Deck Complete Screen ─────────────────────────────────────────────────────

function DeckComplete({ deck, correctCount, totalCount, onReviewHard, onBack }) {
  const hasHard = correctCount < totalCount;

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 420,
        textAlign: 'center',
        padding: '48px 32px',
        background: '#FFFFFF',
        borderRadius: 24,
        boxShadow: '0 4px 32px rgba(0,0,0,0.08)',
        overflow: 'hidden',
        maxWidth: 520,
        margin: '0 auto',
        animation: 'cardEntrance 400ms ease both',
      }}
    >
      <Confetti />

      <div style={{ fontSize: 64, marginBottom: 16 }}>
        {correctCount === totalCount ? '🎉' : '✓'}
      </div>

      <h2
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 30,
          color: '#1A1A1A',
          marginBottom: 10,
        }}
      >
        Deck Complete!
      </h2>

      <p
        style={{
          fontSize: 16,
          color: '#5A5A5A',
          marginBottom: 8,
        }}
      >
        You mastered{' '}
        <span style={{ fontWeight: 700, color: TEAL }}>
          {correctCount}/{totalCount}
        </span>{' '}
        cards
      </p>

      {correctCount === totalCount && (
        <p
          style={{
            fontSize: 14,
            color: '#2E7D32',
            fontWeight: 600,
            marginBottom: 0,
          }}
        >
          Perfect score — amazing work! 🌟
        </p>
      )}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          marginTop: 32,
          width: '100%',
          maxWidth: 300,
        }}
      >
        {hasHard && (
          <button
            onClick={onReviewHard}
            style={{
              background: CRIMSON,
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              padding: '13px 0',
              fontSize: 14,
              fontWeight: 700,
              fontFamily: FONT,
              cursor: 'pointer',
            }}
          >
            Review Hard Cards ({totalCount - correctCount})
          </button>
        )}
        <button
          onClick={onBack}
          style={{
            background: '#FFFFFF',
            color: '#1A1A1A',
            border: '1.5px solid #E8E4DE',
            borderRadius: 12,
            padding: '13px 0',
            fontSize: 14,
            fontWeight: 700,
            fontFamily: FONT,
            cursor: 'pointer',
          }}
        >
          Back to Decks
        </button>
      </div>
    </div>
  );
}

// ─── Study View ───────────────────────────────────────────────────────────────

function StudyView({ deck, onBack, flashcardProgress, markFlashcard }) {
  const storageKey = LS_DIRECTION_KEY(deck.id);
  const savedDirection = () => {
    try {
      return localStorage.getItem(storageKey) || 'en-id';
    } catch {
      return 'en-id';
    }
  };

  const [direction, setDirection] = useState(savedDirection);
  const [queue, setQueue] = useState(() => [...deck.cards]);
  const [correctIds, setCorrectIds] = useState(() => {
    const prog = flashcardProgress[deck.id] || { correct: [] };
    return new Set(prog.correct);
  });
  const [done, setDone] = useState(false);
  // Key changes trigger card remount (resets flip state)
  const [cardKey, setCardKey] = useState(0);

  const handleDirectionChange = (newDir) => {
    try {
      localStorage.setItem(storageKey, newDir);
    } catch {}
    setDirection(newDir);
    setCardKey((k) => k + 1); // reset card to front face
  };

  const progress = flashcardProgress[deck.id] || { seen: [], correct: [] };
  const totalCards = deck.cards.length;

  const advance = () => {
    const next = queue.slice(1);
    setQueue(next);
    setCardKey((k) => k + 1);
    if (next.length === 0) setDone(true);
  };

  const handleCorrect = () => {
    const card = queue[0];
    markFlashcard(deck.id, card.id, true);
    setCorrectIds((prev) => new Set([...prev, card.id]));
    advance();
  };

  const handleHard = () => {
    const card = queue[0];
    markFlashcard(deck.id, card.id, false);
    // Send to end of queue
    setQueue((q) => [...q.slice(1), q[0]]);
    setCardKey((k) => k + 1);
  };

  const handleReviewHard = () => {
    const hardCards = deck.cards.filter((c) => !correctIds.has(c.id));
    setQueue(hardCards);
    setDone(false);
    setCardKey((k) => k + 1);
  };

  const masteredCount = correctIds.size;
  const queueLength = queue.length;
  const progressPct = totalCards > 0 ? ((totalCards - queueLength) / totalCards) * 100 : 100;

  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <button
          onClick={onBack}
          style={{
            background: 'none',
            border: 'none',
            color: TEAL,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
            padding: 0,
            flexShrink: 0,
          }}
        >
          ← Back
        </button>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 20,
            color: '#1A1A1A',
            flex: 1,
          }}
        >
          {deck.emoji} {deck.title}
        </div>
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: TEAL,
            flexShrink: 0,
          }}
        >
          {masteredCount}/{totalCards}
        </div>
      </div>

      {/* Progress bar */}
      <div
        style={{
          height: 4,
          background: '#F0EDE8',
          borderRadius: 4,
          overflow: 'hidden',
          marginBottom: 6,
        }}
      >
        <div
          style={{
            height: '100%',
            background: TEAL,
            borderRadius: 4,
            width: `${done ? 100 : progressPct}%`,
            transition: 'width 0.35s ease',
          }}
        />
      </div>
      {!done && (
        <p
          style={{
            textAlign: 'center',
            fontSize: 13,
            color: '#8A8A8A',
            fontWeight: 500,
            marginBottom: 24,
          }}
        >
          {queueLength} card{queueLength !== 1 ? 's' : ''} remaining
        </p>
      )}

      {/* Direction toggle */}
      {!done && (
        <DirectionToggle direction={direction} onChange={handleDirectionChange} />
      )}

      {/* Main content */}
      {done ? (
        <DeckComplete
          deck={deck}
          correctCount={correctIds.size}
          totalCount={totalCards}
          onReviewHard={handleReviewHard}
          onBack={onBack}
        />
      ) : (
        <FlashCard
          key={cardKey}
          card={queue[0]}
          direction={direction}
          onCorrect={handleCorrect}
          onHard={handleHard}
        />
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function FlashcardsPage() {
  const { flashcardProgress, markFlashcard } = useApp();
  const [activeDeckId, setActiveDeckId] = useState(null);
  const styleInjected = useRef(false);

  // Inject keyframe CSS once
  useEffect(() => {
    if (styleInjected.current) return;
    styleInjected.current = true;
    const tag = document.createElement('style');
    tag.dataset.flashcards = '1';
    tag.textContent = ANIMATION_CSS;
    document.head.appendChild(tag);
    return () => {
      const existing = document.querySelector('[data-flashcards="1"]');
      if (existing) existing.remove();
    };
  }, []);

  const activeDeck = activeDeckId ? DECKS.find((d) => d.id === activeDeckId) : null;

  if (activeDeck) {
    return (
      <div
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          padding: '32px 32px 64px',
          background: BG,
          minHeight: '100vh',
        }}
      >
        <StudyView
          deck={activeDeck}
          onBack={() => setActiveDeckId(null)}
          flashcardProgress={flashcardProgress}
          markFlashcard={markFlashcard}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: 1100,
        margin: '0 auto',
        padding: '32px 32px 64px',
        background: BG,
        minHeight: '100vh',
      }}
    >
      {/* Page header */}
      <div style={{ marginBottom: 36 }}>
        <h1
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 36,
            color: '#1A1A1A',
            marginBottom: 6,
          }}
        >
          Flashcards
        </h1>
        <p style={{ fontSize: 15, color: '#5A5A5A', margin: 0 }}>
          158 cards across 5 decks · Tap to flip, mark what you know
        </p>
      </div>

      {/* Deck grid — 3 columns */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 20,
        }}
      >
        {DECKS.map((deck, i) => {
          const prog = flashcardProgress[deck.id] || { seen: [], correct: [] };
          const mastered = prog.correct.length;
          return (
            <DeckCard
              key={deck.id}
              deck={deck}
              mastered={mastered}
              total={deck.cards.length}
              index={i}
              onStudy={() => setActiveDeckId(deck.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
