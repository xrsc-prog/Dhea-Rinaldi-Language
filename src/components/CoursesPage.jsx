import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../AppContext';

/* ─────────────────────────────────────────────
   COURSES DATA
───────────────────────────────────────────── */
const COURSES = [
  { id: 'greetings-basics', title: 'Greetings & Basics', emoji: '👋', level: 'Beginner', totalLessons: 6, thumbnail: '/images/survival-bahasa-travelers.jpg', lessons: [
    { title: 'Selamat Pagi — Morning Greetings', duration: '8 min' },
    { title: 'Introducing Yourself', duration: '10 min' },
    { title: 'How Are You? Apa Kabar?', duration: '7 min' },
    { title: 'Polite Phrases & Thank You', duration: '9 min' },
    { title: 'Saying Goodbye', duration: '6 min' },
    { title: 'Review & Practice', duration: '12 min' },
  ]},
  { id: 'numbers-time', title: 'Numbers & Time', emoji: '🕐', level: 'Beginner', totalLessons: 5, thumbnail: '/images/telling-time.jpg', lessons: [
    { title: 'Numbers 1–10', duration: '7 min' },
    { title: 'Numbers 11–100', duration: '9 min' },
    { title: 'Telling the Time', duration: '10 min' },
    { title: 'Days & Months', duration: '8 min' },
    { title: 'Review & Quiz', duration: '12 min' },
  ]},
  { id: 'food-warung', title: 'Food at the Warung', emoji: '🍜', level: 'Beginner', totalLessons: 7, thumbnail: '/images/everyday-living.jpg', lessons: [
    { title: 'Food Vocabulary Essentials', duration: '9 min' },
    { title: 'Ordering at a Warung', duration: '11 min' },
    { title: 'Describing Taste & Spice Level', duration: '8 min' },
    { title: 'Asking for the Bill', duration: '6 min' },
    { title: 'Dietary Restrictions', duration: '9 min' },
    { title: 'Market & Supermarket Phrases', duration: '10 min' },
    { title: 'Review & Role Play', duration: '14 min' },
  ]},
  { id: 'directions-transport', title: 'Directions & Transport', emoji: '🛵', level: 'Beginner', totalLessons: 6, thumbnail: '/images/scooter-and-riding.jpg', lessons: [
    { title: 'Left, Right, Straight — Kiri, Kanan, Lurus', duration: '8 min' },
    { title: 'Asking for Directions', duration: '10 min' },
    { title: 'Modes of Transport', duration: '7 min' },
    { title: 'Booking an Ojek / Gojek', duration: '9 min' },
    { title: 'At the Petrol Station', duration: '6 min' },
    { title: 'Review & Navigation Practice', duration: '12 min' },
  ]},
  { id: 'shopping-bargaining', title: 'Shopping & Bargaining', emoji: '🛍️', level: 'Intermediate', totalLessons: 5, thumbnail: '/images/prices-and-numbers.jpg', lessons: [
    { title: 'Shopping Vocabulary', duration: '9 min' },
    { title: 'Asking About Prices', duration: '8 min' },
    { title: 'The Art of Tawar-Menawar (Bargaining)', duration: '12 min' },
    { title: 'Clothing & Sizes', duration: '7 min' },
    { title: 'Review & Role Play', duration: '14 min' },
  ]},
  { id: 'family-relationships', title: 'Family & Relationships', emoji: '👨‍👩‍👧', level: 'Beginner', totalLessons: 6, thumbnail: '/images/rooms-in-the-house.jpg', lessons: [
    { title: 'Family Members', duration: '8 min' },
    { title: 'Describing Relationships', duration: '9 min' },
    { title: 'Ages & Generations', duration: '7 min' },
    { title: 'Talking About Your Family', duration: '10 min' },
    { title: 'Terms of Endearment', duration: '6 min' },
    { title: 'Review & Practice', duration: '11 min' },
  ]},
  { id: 'weather-nature', title: 'Weather & Nature', emoji: '🌴', level: 'Beginner', totalLessons: 4, thumbnail: '/images/daily-obligations.jpg', lessons: [
    { title: 'Weather Vocabulary', duration: '8 min' },
    { title: 'Talking About the Weather', duration: '9 min' },
    { title: 'Nature & Environment', duration: '10 min' },
    { title: 'Review & Conversation', duration: '12 min' },
  ]},
  { id: 'health-body', title: 'Health & Body', emoji: '💊', level: 'Intermediate', totalLessons: 5, thumbnail: '/images/explaining-problems.jpg', lessons: [
    { title: 'Body Parts', duration: '9 min' },
    { title: 'Common Ailments', duration: '10 min' },
    { title: 'At the Doctor / Pharmacy', duration: '11 min' },
    { title: 'Describing Symptoms', duration: '8 min' },
    { title: 'Review & Practice', duration: '12 min' },
  ]},
  { id: 'work-office', title: 'Work & Office Life', emoji: '💼', level: 'Intermediate', totalLessons: 6, thumbnail: '/images/daily-habits.jpg', lessons: [
    { title: 'Office Vocabulary', duration: '9 min' },
    { title: 'Work Schedules & Deadlines', duration: '8 min' },
    { title: 'Meeting & Presentations', duration: '11 min' },
    { title: 'Emails & Communication', duration: '10 min' },
    { title: 'Dealing with Colleagues', duration: '9 min' },
    { title: 'Review & Roleplay', duration: '14 min' },
  ]},
  { id: 'ceremonies-culture', title: 'Ceremonies & Culture', emoji: '🎋', level: 'Advanced', totalLessons: 7, thumbnail: '/images/making-appointments.jpg', lessons: [
    { title: 'Balinese Hindu Ceremonies', duration: '12 min' },
    { title: 'Temple Etiquette', duration: '9 min' },
    { title: 'Traditional Music & Dance', duration: '10 min' },
    { title: 'Festivals & Holidays', duration: '11 min' },
    { title: 'Cultural Taboos & Customs', duration: '8 min' },
    { title: 'Art & Crafts Vocabulary', duration: '9 min' },
    { title: 'Review & Cultural Deep Dive', duration: '16 min' },
  ]},
  { id: 'slang-casual', title: 'Slang & Casual Speech', emoji: '😎', level: 'Advanced', totalLessons: 5, thumbnail: '/images/indonesian-grammar.jpg', lessons: [
    { title: 'Everyday Slang & Abbreviations', duration: '10 min' },
    { title: 'Youth Language & Social Media', duration: '9 min' },
    { title: 'Joking & Banter in Indonesian', duration: '11 min' },
    { title: 'Regional Accents & Dialects', duration: '12 min' },
    { title: 'Final Review & Fun Chat', duration: '15 min' },
  ]},
];

/* ─────────────────────────────────────────────
   LEVEL BADGE COLORS
───────────────────────────────────────────── */
const LEVEL_COLORS = {
  Beginner:     { bg: '#E8F9F1', color: '#166534' },
  Intermediate: { bg: '#FFF7ED', color: '#92400E' },
  Advanced:     { bg: '#FEF2F2', color: '#991B1B' },
};

/* ─────────────────────────────────────────────
   LESSON CONTENT GENERATOR
───────────────────────────────────────────── */
function getLessonContent(courseId, lessonIndex, lesson) {
  const contentMap = {
    'greetings-basics': [
      { description: 'Start your Indonesian journey by mastering morning greetings. You\'ll learn "Selamat Pagi" and how to use time-specific greetings throughout the day. By the end, you\'ll confidently say hello to locals like a pro.', vocab: { word: 'Selamat Pagi', meaning: 'Good morning' } },
      { description: 'Learn how to tell people your name, where you\'re from, and what you do. This lesson covers the essential "Nama saya…" structure and basic self-introduction phrases used across Indonesia.', vocab: { word: 'Nama saya…', meaning: 'My name is…' } },
      { description: 'Discover how Indonesians ask and answer "how are you?" in casual and formal settings. You\'ll practice "Apa kabar?" and common polite responses you\'ll hear every day.', vocab: { word: 'Apa kabar?', meaning: 'How are you?' } },
      { description: 'Indonesian culture places great importance on politeness. This lesson covers "terima kasih", "sama-sama", and other courteous phrases that will instantly endear you to local people.', vocab: { word: 'Terima kasih', meaning: 'Thank you' } },
      { description: 'Learn multiple ways to say goodbye in Indonesian, from casual "Dah!" to the formal "Selamat tinggal". You\'ll also cover phrases like "sampai jumpa" used when you expect to meet again.', vocab: { word: 'Sampai jumpa', meaning: 'See you later' } },
      { description: 'Bring together everything you\'ve learned in this course with a full review and interactive conversation practice. Test yourself on greetings, introductions, and polite phrases.', vocab: { word: 'Halo!', meaning: 'Hello! (informal)' } },
    ],
    'numbers-time': [
      { description: 'Master the building blocks of Indonesian numbers by learning one through ten. These form the foundation for all higher numbers, prices, and time expressions you\'ll encounter daily.', vocab: { word: 'Satu, dua, tiga…', meaning: 'One, two, three…' } },
      { description: 'Expand your number knowledge to tackle prices, phone numbers, and larger quantities. Indonesian has a logical system — once you know the pattern, counting to 100 becomes straightforward.', vocab: { word: 'Dua puluh lima', meaning: 'Twenty-five' } },
      { description: 'Learn to read a clock in Indonesian and express times precisely. You\'ll cover "jam berapa?" (what time is it?), use of "pagi", "siang", "sore", and "malam" to indicate time of day.', vocab: { word: 'Jam berapa?', meaning: 'What time is it?' } },
      { description: 'Navigate calendars, make appointments, and discuss schedules in Indonesian. This lesson covers days of the week, months of the year, and phrases like "hari ini" and "besok".', vocab: { word: 'Besok', meaning: 'Tomorrow' } },
      { description: 'Test and consolidate your number and time knowledge with a mixed quiz covering all lesson topics. Practice reading prices, telling time, and stating dates fluently.', vocab: { word: 'Minggu depan', meaning: 'Next week' } },
    ],
    'food-warung': [
      { description: 'Build a solid foundation of food vocabulary for Indonesian cuisine. You\'ll learn names for common dishes, ingredients, and cooking methods that appear on every warung menu across Bali.', vocab: { word: 'Nasi goreng', meaning: 'Fried rice' } },
      { description: 'Confidently walk into any local warung and order your meal in Indonesian. This lesson covers how to ask for a menu, state your order, and request modifications to your dish.', vocab: { word: 'Saya mau pesan…', meaning: 'I would like to order…' } },
      { description: 'Indonesian food is famous for its bold flavors. Learn how to describe and request spice levels, from "tidak pedas" to "pedas sekali", and talk about sweet, sour, and savory tastes.', vocab: { word: 'Pedas', meaning: 'Spicy' } },
      { description: 'Never feel awkward at the end of a meal again. Learn exactly how to ask for the bill, understand the response, and handle payment situations at local warungs and restaurants.', vocab: { word: 'Minta bon', meaning: 'Can I have the bill?' } },
      { description: 'Communicate dietary needs and food allergies clearly in Indonesian. Cover phrases for vegetarian, halal, and allergy-related requests so you can eat safely and comfortably anywhere.', vocab: { word: 'Saya tidak makan daging', meaning: 'I don\'t eat meat' } },
      { description: 'Take your food vocabulary to the market and supermarket. Learn how to ask for items, enquire about prices, and navigate fresh produce sections like a confident local shopper.', vocab: { word: 'Berapa harganya?', meaning: 'How much does it cost?' } },
      { description: 'Bring all your food and warung vocabulary together in a fun role-play scenario. Practice a full meal from ordering to paying the bill, with realistic dialogue and pronunciation tips.', vocab: { word: 'Enak sekali!', meaning: 'It\'s delicious!' } },
    ],
    'directions-transport': [
      { description: 'Master the three most essential direction words in Indonesian: kiri (left), kanan (right), and lurus (straight). These three words will carry you through almost any navigation conversation.', vocab: { word: 'Lurus terus', meaning: 'Straight ahead' } },
      { description: 'Learn how to ask for directions politely and understand the answers you receive. You\'ll practice key phrases like "di mana?" and how to ask locals for help finding places around town.', vocab: { word: 'Di mana…?', meaning: 'Where is…?' } },
      { description: 'Expand your transport vocabulary to cover ojek, angkot, taxi, and bemo. Learn how to identify and refer to each mode of transport in conversation and written signs.', vocab: { word: 'Ojek', meaning: 'Motorcycle taxi' } },
      { description: 'Learn how to use Gojek and book an ojek in Indonesian, including how to confirm your destination, negotiate a price, and communicate while on the road.', vocab: { word: 'Tolong antar ke…', meaning: 'Please take me to…' } },
      { description: 'Fuel up with the right vocabulary for visiting a petrol station. Learn how to request fuel type, specify amounts, and handle payment at the SPBU (Indonesian petrol station).', vocab: { word: 'Penuh, pak', meaning: 'Fill it up, please' } },
      { description: 'Put your direction and transport skills to the test with a full navigation simulation. Practice asking for and following directions to reach a destination across a Balinese town.', vocab: { word: 'Belok kiri', meaning: 'Turn left' } },
    ],
    'shopping-bargaining': [
      { description: 'Build your shopping vocabulary for markets, boutiques, and shops across Indonesia. Learn terms for clothing, souvenirs, and everyday goods you\'ll encounter while shopping in Bali.', vocab: { word: 'Toko', meaning: 'Shop / store' } },
      { description: 'Learn how to ask about prices confidently, understand the response, and clarify amounts. You\'ll cover "berapa harganya?" and how to express that something is too expensive.', vocab: { word: 'Terlalu mahal', meaning: 'Too expensive' } },
      { description: 'Bargaining is an art in Indonesian markets. This lesson teaches you the full tawar-menawar process — how to make an offer, counter-offer, and reach an agreed price with a smile.', vocab: { word: 'Kurangi sedikit', meaning: 'Reduce the price a little' } },
      { description: 'Navigate clothing shops and market stalls with vocabulary for sizes, colours, and materials. Learn how to ask if something comes in a different size or colour.', vocab: { word: 'Ada ukuran lain?', meaning: 'Do you have another size?' } },
      { description: 'Practice a full market shopping scenario from browsing to bargaining to buying. This role-play lesson consolidates all your shopping vocabulary in a realistic Balinese market setting.', vocab: { word: 'Boleh tawar?', meaning: 'Can I bargain?' } },
    ],
    'family-relationships': [
      { description: 'Learn the Indonesian terms for immediate and extended family members. Indonesian has specific words for older and younger siblings, and this lesson unpacks the full family vocabulary you\'ll need.', vocab: { word: 'Kakak', meaning: 'Older sibling' } },
      { description: 'Describe your relationships clearly in Indonesian — spouse, partner, friend, and colleague. Practice sentences that explain how people are connected to you.', vocab: { word: 'Suami / Istri', meaning: 'Husband / Wife' } },
      { description: 'Discuss ages and generational differences in Indonesian. Learn how to ask someone\'s age politely, state your own, and refer to different generations of a family.', vocab: { word: 'Berapa umurmu?', meaning: 'How old are you?' } },
      { description: 'Practice talking about your family in a natural, conversational way. Learn how to describe how many siblings you have, where your family lives, and what they do for work.', vocab: { word: 'Saya punya dua saudara', meaning: 'I have two siblings' } },
      { description: 'Indonesian is rich with terms of endearment and forms of address. Learn the difference between "Bapak", "Ibu", "Mas", and "Mbak" and when to use warm, affectionate language.', vocab: { word: 'Sayang', meaning: 'Dear / Darling' } },
      { description: 'Review all family and relationship vocabulary with a conversational practice session. You\'ll describe your own family and ask questions about someone else\'s in a guided exercise.', vocab: { word: 'Keluarga', meaning: 'Family' } },
    ],
    'weather-nature': [
      { description: 'Learn the core vocabulary for describing Bali\'s tropical weather. From "panas" (hot) to "hujan" (rain), this lesson gives you the words to discuss the elements around you every day.', vocab: { word: 'Panas sekali hari ini', meaning: 'It\'s very hot today' } },
      { description: 'Discuss Bali\'s two seasons — the dry season (musim kemarau) and wet season (musim hujan). Learn conversational phrases for talking about the weather with locals.', vocab: { word: 'Musim hujan', meaning: 'Rainy season' } },
      { description: 'Expand your vocabulary to cover the stunning natural environment of Bali — rice terraces, volcanoes, oceans, and forests. Learn the Indonesian terms for landscapes and natural phenomena.', vocab: { word: 'Sawah', meaning: 'Rice terrace / paddy field' } },
      { description: 'Consolidate your weather and nature vocabulary with a review conversation. Practice describing your surroundings and talking about the weather in a natural, flowing dialogue.', vocab: { word: 'Indah sekali', meaning: 'So beautiful' } },
    ],
    'health-body': [
      { description: 'Learn the Indonesian names for all major body parts, from head to toe. This vocabulary is essential for any medical situation, spa visit, or physical description you may encounter.', vocab: { word: 'Kepala', meaning: 'Head' } },
      { description: 'Be prepared for minor illnesses by learning the vocabulary for common ailments. Cover terms for fever, headache, stomachache, and cold in both formal and informal contexts.', vocab: { word: 'Saya sakit perut', meaning: 'I have a stomachache' } },
      { description: 'Navigate a pharmacy or clinic in Indonesian with confidence. Learn how to describe your symptoms, ask for medication, and understand basic medical instructions from a pharmacist.', vocab: { word: 'Apotek', meaning: 'Pharmacy' } },
      { description: 'Practice describing physical symptoms clearly so a doctor or nurse can understand you. Cover intensity, duration, and location of pain using precise Indonesian vocabulary.', vocab: { word: 'Sakit di sini', meaning: 'It hurts here' } },
      { description: 'Review and consolidate all health vocabulary with a simulated medical scenario. Practice describing symptoms, visiting a clinic, and receiving treatment instructions in Indonesian.', vocab: { word: 'Obat', meaning: 'Medicine' } },
    ],
    'work-office': [
      { description: 'Build a professional vocabulary for the Indonesian workplace. Learn common office terms, job titles, and work-related nouns that appear in daily professional life across Indonesian companies.', vocab: { word: 'Kantor', meaning: 'Office' } },
      { description: 'Manage your schedule and communicate deadlines effectively in Indonesian. Learn phrases for expressing urgency, confirming availability, and discussing work timelines with colleagues.', vocab: { word: 'Batas waktu', meaning: 'Deadline' } },
      { description: 'Confidently participate in meetings and give basic presentations in Indonesian. This lesson covers phrases for taking turns speaking, expressing agreement, and presenting ideas formally.', vocab: { word: 'Rapat', meaning: 'Meeting' } },
      { description: 'Write professional emails and messages in Indonesian. Learn how to open and close formal correspondence, make requests politely, and maintain a professional tone in written communication.', vocab: { word: 'Dengan hormat', meaning: 'Dear (formal letter opening)' } },
      { description: 'Navigate workplace relationships with Indonesian social etiquette. Learn how to make small talk with colleagues, offer help, and maintain positive professional relationships.', vocab: { word: 'Sama-sama kita bisa', meaning: 'Together we can do it' } },
      { description: 'Apply all your professional vocabulary in a realistic office role-play. Simulate a meeting, respond to a colleague\'s request, and practice professional email phrases in context.', vocab: { word: 'Terima kasih atas kerjasama', meaning: 'Thank you for your cooperation' } },
    ],
    'ceremonies-culture': [
      { description: 'Gain a meaningful understanding of Balinese Hindu ceremonies and the vocabulary surrounding them. Learn key terms like "upacara", "pura", and "sesaji" to discuss religious life with locals respectfully.', vocab: { word: 'Upacara', meaning: 'Ceremony' } },
      { description: 'Know exactly what to say and do when visiting a Balinese temple. This lesson covers the vocabulary for temple dress, ritual observance, and how to ask permission before entering sacred spaces.', vocab: { word: 'Pura', meaning: 'Hindu temple (Bali)' } },
      { description: 'Explore the rich vocabulary of Balinese performing arts. Learn the terms for gamelan music, legong dance, and wayang kulit shadow puppetry used in cultural and ceremonial contexts.', vocab: { word: 'Gamelan', meaning: 'Traditional Balinese orchestra' } },
      { description: 'Learn the Indonesian names for major national and Balinese holidays, and the phrases used to greet and celebrate them. Cover Nyepi, Galungan, Idul Fitri, and more.', vocab: { word: 'Selamat Hari Raya', meaning: 'Happy holiday / Happy feast day' } },
      { description: 'Navigate cultural situations with awareness and sensitivity. This lesson covers Indonesian taboos, customs around food and hospitality, and the vocabulary needed to show respect in daily life.', vocab: { word: 'Maaf', meaning: 'Sorry / Excuse me' } },
      { description: 'Discuss Balinese art and crafts with the vocabulary to describe traditional media, techniques, and artisans. Perfect for visiting galleries, workshops, and craft villages.', vocab: { word: 'Ukiran', meaning: 'Wood carving / engraving' } },
      { description: 'A comprehensive review of all ceremonies and culture topics, with an immersive cultural deep-dive exercise. Reflect on what you\'ve learned and practice key phrases in cultural context.', vocab: { word: 'Adat', meaning: 'Custom / tradition' } },
    ],
    'slang-casual': [
      { description: 'Sound natural with the everyday abbreviations and slang that Indonesians use in real speech. Learn shorthand expressions like "nggak" (no), "gimana" (how), and popular informal words.', vocab: { word: 'Nggak', meaning: 'No / not (informal)' } },
      { description: 'Keep up with how young Indonesians communicate online and in everyday life. This lesson covers current youth slang, social media language, and text abbreviations in common use today.', vocab: { word: 'Kepo', meaning: 'Nosy / curious (slang)' } },
      { description: 'Learn how to joke, tease, and exchange banter in Indonesian without causing offence. Discover the culture of Indonesian humour and the language used to be funny and playful.', vocab: { word: 'Bercanda', meaning: 'Just joking' } },
      { description: 'Tune your ear to the regional variations in Indonesian speech. Learn how Balinese Indonesian, Javanese-influenced Indonesian, and Jakartan slang differ in vocabulary and pronunciation.', vocab: { word: 'Tiang', meaning: 'I / me (Balinese Indonesian)' } },
      { description: 'Finish your Indonesian learning journey with a fast-paced review and fun conversation simulation. Put all your slang, casual speech, and cultural knowledge together in one flowing chat.', vocab: { word: 'Yuk!', meaning: 'Let\'s go! / Come on!' } },
    ],
  };

  const lessons = contentMap[courseId];
  if (lessons && lessons[lessonIndex]) return lessons[lessonIndex];
  return {
    description: `In this lesson you'll explore "${lesson.title}" — building your confidence and fluency with core Indonesian vocabulary and phrases. Practice the key structures, listen to native examples, and apply what you learn in a short exercise.`,
    vocab: { word: 'Belajar', meaning: 'To learn / study' },
  };
}

/* ─────────────────────────────────────────────
   PROGRESS BAR (animated on mount)
───────────────────────────────────────────── */
function AnimatedProgressBar({ pct, height = 6, color = '#3A8FA3', bg = '#F0EDE8' }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 80);
    return () => clearTimeout(t);
  }, [pct]);
  return (
    <div style={{ height, background: bg, borderRadius: 4, overflow: 'hidden' }}>
      <div style={{
        height: '100%',
        width: `${width}%`,
        background: color,
        borderRadius: 4,
        transition: 'width 600ms ease',
      }} />
    </div>
  );
}

/* ─────────────────────────────────────────────
   COURSE CARD
───────────────────────────────────────────── */
function CourseCard({ course, progress, index, onClick }) {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 60);
    return () => clearTimeout(t);
  }, [index]);

  const done = progress?.lessonsCompleted?.length ?? 0;
  const total = course.totalLessons;
  const pct = Math.round((done / total) * 100);
  const lvl = LEVEL_COLORS[course.level];

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#FFFFFF',
        borderRadius: 16,
        overflow: 'hidden',
        border: '1px solid #E8E4DE',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: hovered
          ? '0 12px 32px rgba(0,0,0,0.14)'
          : '0 2px 12px rgba(0,0,0,0.07)',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        transition: 'box-shadow 200ms ease, transform 200ms ease, opacity 400ms ease',
        opacity: visible ? 1 : 0,
        animation: visible ? `courseCardIn 400ms ease ${index * 60}ms forwards` : 'none',
      }}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', height: 160, overflow: 'hidden', flexShrink: 0 }}>
        <img
          src={course.thumbnail}
          alt={course.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
          onError={e => {
            e.target.style.display = 'none';
            e.target.parentElement.style.background = `linear-gradient(135deg, #3A8FA3 0%, #2a7a8c 100%)`;
          }}
        />
        {/* Gradient overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.55) 100%)',
        }} />
        {/* Level badge on image */}
        <span style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: lvl.bg,
          color: lvl.color,
          borderRadius: 20,
          padding: '3px 10px',
          fontSize: 11,
          fontWeight: 700,
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          letterSpacing: '0.3px',
        }}>
          {course.level}
        </span>
        {/* Emoji bottom-left on image */}
        <span style={{
          position: 'absolute',
          bottom: 12,
          left: 14,
          fontSize: 26,
          lineHeight: 1,
        }}>
          {course.emoji}
        </span>
      </div>

      {/* Card body */}
      <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', flex: 1, gap: 10 }}>
        <h3 style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 700,
          fontSize: 17,
          color: '#1A1A1A',
          margin: 0,
          lineHeight: 1.3,
        }}>
          {course.title}
        </h3>

        <p style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 12,
          color: '#8A8A8A',
          margin: 0,
          fontWeight: 500,
        }}>
          {total} lessons
        </p>

        {/* Progress */}
        <div style={{ marginTop: 'auto' }}>
          <AnimatedProgressBar pct={pct} height={5} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ fontSize: 12, color: '#8A8A8A', fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 500 }}>
              {done}/{total} lessons
            </span>
            <span style={{ fontSize: 12, color: '#3A8FA3', fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700 }}>
              {pct}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   COURSE DETAIL VIEW
───────────────────────────────────────────── */
function CourseDetail({ course, courseProgress, completeLesson, onBack, setBookingModalOpen }) {
  const progress = courseProgress[course.id];
  const completed = progress?.lessonsCompleted ?? [];
  const [selectedLesson, setSelectedLesson] = useState(0);
  const [pulseLesson, setPulseLesson] = useState(null);

  const done = completed.length;
  const total = course.totalLessons;
  const pct = Math.round((done / total) * 100);

  const isCompleted = useCallback((idx) => completed.includes(idx), [completed]);
  const isLocked = useCallback((idx) => {
    if (idx === 0) return false;
    return !completed.includes(idx - 1);
  }, [completed]);

  function handleComplete(idx) {
    if (isLocked(idx) || isCompleted(idx)) return;
    completeLesson(course.id, idx);
    setPulseLesson(idx);
    setTimeout(() => setPulseLesson(null), 700);
  }

  const lesson = course.lessons[selectedLesson];
  const locked = isLocked(selectedLesson);
  const done_lesson = isCompleted(selectedLesson);
  const content = getLessonContent(course.id, selectedLesson, lesson);

  return (
    <div style={{
      animation: 'slideInRight 300ms ease forwards',
    }}>
      {/* Back button */}
      <button
        onClick={onBack}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 600,
          fontSize: 14,
          color: '#3A8FA3',
          padding: '0 0 20px 0',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        ← All Courses
      </button>

      {/* Layout: sidebar + main */}
      <div className="detail-layout" style={{
        display: 'flex',
        gap: 24,
        alignItems: 'flex-start',
      }}>
        {/* ── SIDEBAR ── */}
        <div className="detail-sidebar" style={{
          width: 300,
          flexShrink: 0,
          background: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #E8E4DE',
          overflow: 'hidden',
          position: 'sticky',
          top: 24,
        }}>
          {/* Sidebar thumbnail */}
          <div style={{ height: 180, overflow: 'hidden', position: 'relative' }}>
            <img
              src={course.thumbnail}
              alt={course.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={e => {
                e.target.style.display = 'none';
                e.target.parentElement.style.background = 'linear-gradient(135deg, #3A8FA3 0%, #2a7a8c 100%)';
              }}
            />
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.5) 100%)',
            }} />
            <span style={{
              position: 'absolute', bottom: 12, left: 14,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800, fontSize: 16, color: '#fff',
            }}>
              {course.emoji} {course.title}
            </span>
          </div>

          <div style={{ padding: '16px 18px' }}>
            {/* Level badge */}
            <span style={{
              display: 'inline-block',
              background: LEVEL_COLORS[course.level].bg,
              color: LEVEL_COLORS[course.level].color,
              borderRadius: 20,
              padding: '3px 10px',
              fontSize: 11,
              fontWeight: 700,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              marginBottom: 14,
            }}>
              {course.level}
            </span>

            {/* Progress summary */}
            <p style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 13,
              color: '#5A5A5A',
              margin: '0 0 8px',
              fontWeight: 500,
            }}>
              <span style={{ fontWeight: 700, color: '#1A1A1A' }}>{done}</span> of{' '}
              <span style={{ fontWeight: 700, color: '#1A1A1A' }}>{total}</span> lessons complete
            </p>
            <AnimatedProgressBar pct={pct} height={6} />

            {/* 1-on-1 CTA */}
            <button
              onClick={() => setBookingModalOpen(true)}
              style={{
                marginTop: 16,
                width: '100%',
                background: 'linear-gradient(135deg, #8B1A1A 0%, #A52828 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '10px 14px',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              Book a 1-on-1 Lesson
            </button>
          </div>

          {/* Lesson list */}
          <div style={{ borderTop: '1px solid #E8E4DE' }}>
            {course.lessons.map((l, i) => {
              const lCompleted = isCompleted(i);
              const lLocked = isLocked(i);
              const lActive = selectedLesson === i;
              return (
                <div
                  key={i}
                  onClick={() => setSelectedLesson(i)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '11px 18px',
                    cursor: lLocked ? 'not-allowed' : 'pointer',
                    background: lActive ? 'rgba(58,143,163,0.07)' : 'transparent',
                    borderLeft: lActive ? '3px solid #3A8FA3' : '3px solid transparent',
                    borderBottom: '1px solid #F7F5F2',
                    transition: 'background 0.15s',
                    opacity: lLocked ? 0.55 : 1,
                  }}
                >
                  {/* Number / check circle */}
                  <div style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    flexShrink: 0,
                    background: lCompleted ? '#3A8FA3' : lActive ? 'rgba(58,143,163,0.12)' : '#F0EDE8',
                    border: lCompleted ? '2px solid #3A8FA3' : lActive ? '2px solid #3A8FA3' : '2px solid #E8E4DE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: lCompleted ? 13 : 11,
                    fontWeight: 700,
                    color: lCompleted ? '#fff' : lActive ? '#3A8FA3' : '#8A8A8A',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}>
                    {lCompleted ? '✓' : i + 1}
                  </div>

                  {/* Title + duration */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: lActive ? 700 : 500,
                      fontSize: 13,
                      color: lActive ? '#1A1A1A' : '#3A3A3A',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      marginBottom: 2,
                    }}>
                      {l.title}
                    </div>
                    <div style={{ fontSize: 11, color: '#8A8A8A', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                      {l.duration}
                    </div>
                  </div>

                  {/* Lock or check */}
                  {lLocked && <span style={{ fontSize: 13, flexShrink: 0 }}>🔒</span>}
                  {lCompleted && !lLocked && (
                    <span style={{ fontSize: 13, color: '#3A8FA3', flexShrink: 0 }}>✓</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── MAIN CONTENT ── */}
        <div className="detail-main" style={{ flex: 1, minWidth: 0 }}>
          {locked ? (
            /* Locked state */
            <div style={{
              background: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid #E8E4DE',
              padding: '48px 32px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
              <h2 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 800, fontSize: 22, color: '#1A1A1A', marginBottom: 12,
              }}>
                Lesson Locked
              </h2>
              <p style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 15, color: '#5A5A5A', marginBottom: 24,
              }}>
                Complete the previous lesson first to unlock this one.
              </p>
              <button
                onClick={() => setSelectedLesson(selectedLesson - 1)}
                style={{
                  background: '#3A8FA3',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '12px 28px',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                Go to Previous Lesson
              </button>
            </div>
          ) : (
            <>
              {/* Lesson header */}
              <div style={{
                background: '#FFFFFF',
                borderRadius: 16,
                border: '1px solid #E8E4DE',
                padding: '24px 28px 20px',
                marginBottom: 18,
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                  <div>
                    <p style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontSize: 12,
                      color: '#8A8A8A',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.8px',
                      margin: '0 0 6px',
                    }}>
                      Lesson {selectedLesson + 1} of {total}
                    </p>
                    <h2 style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 800,
                      fontSize: 22,
                      color: '#1A1A1A',
                      margin: 0,
                      lineHeight: 1.3,
                    }}>
                      {lesson.title}
                    </h2>
                  </div>
                  <span style={{
                    background: '#F0EDE8',
                    color: '#5A5A5A',
                    borderRadius: 20,
                    padding: '5px 14px',
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    flexShrink: 0,
                  }}>
                    {lesson.duration}
                  </span>
                </div>
              </div>

              {/* Your Progress card */}
              <div style={{
                background: '#FFFFFF',
                borderRadius: 16,
                border: '1px solid #E8E4DE',
                padding: '20px 24px',
                marginBottom: 18,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
              }}>
                {/* Donut visual */}
                <svg width="72" height="72" viewBox="0 0 72 72" style={{ flexShrink: 0 }}>
                  <circle cx="36" cy="36" r="26" fill="none" stroke="#F0EDE8" strokeWidth="8" />
                  <circle
                    cx="36" cy="36" r="26"
                    fill="none"
                    stroke="#3A8FA3"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 26}`}
                    strokeDashoffset={`${2 * Math.PI * 26 * (1 - pct / 100)}`}
                    transform="rotate(-90 36 36)"
                    style={{ transition: 'stroke-dashoffset 600ms ease' }}
                  />
                  <text
                    x="36" y="40"
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="800"
                    fill="#1A1A1A"
                    fontFamily="'Plus Jakarta Sans', sans-serif"
                  >
                    {pct}%
                  </text>
                </svg>
                <div>
                  <p style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: 700, fontSize: 15, color: '#1A1A1A', margin: '0 0 4px',
                  }}>
                    Your Progress
                  </p>
                  <p style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: 13, color: '#5A5A5A', margin: 0,
                  }}>
                    {done} of {total} lessons complete in this course
                  </p>
                  <div style={{ marginTop: 10, width: 220 }}>
                    <AnimatedProgressBar pct={pct} height={5} />
                  </div>
                </div>
              </div>

              {/* Lesson description */}
              <div style={{
                background: '#FFFFFF',
                borderRadius: 16,
                border: '1px solid #E8E4DE',
                padding: '22px 28px',
                marginBottom: 18,
              }}>
                <h3 style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 700, fontSize: 15, color: '#1A1A1A', margin: '0 0 10px',
                }}>
                  What You'll Learn
                </h3>
                <p style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: 14, color: '#3A3A3A', lineHeight: 1.7, margin: '0 0 18px',
                }}>
                  {content.description}
                </p>

                {/* Vocabulary highlight */}
                <div style={{
                  background: 'rgba(58,143,163,0.06)',
                  border: '1px solid rgba(58,143,163,0.2)',
                  borderRadius: 12,
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}>
                  <span style={{ fontSize: 22 }}>💡</span>
                  <div>
                    <p style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 800, fontSize: 16, color: '#3A8FA3', margin: '0 0 2px',
                    }}>
                      {content.vocab.word}
                    </p>
                    <p style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontSize: 13, color: '#5A5A5A', margin: 0,
                    }}>
                      {content.vocab.meaning}
                    </p>
                  </div>
                </div>
              </div>

              {/* Exercise section */}
              <div style={{
                background: '#FFFFFF',
                borderRadius: 16,
                border: '1px solid #E8E4DE',
                padding: '22px 28px',
                marginBottom: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
              }}>
                <div>
                  <h3 style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: 700, fontSize: 15, color: '#1A1A1A', margin: '0 0 5px',
                  }}>
                    Practice Exercise
                  </h3>
                  <p style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: 13, color: '#5A5A5A', margin: 0,
                  }}>
                    Test your knowledge with an interactive exercise for this lesson.
                  </p>
                </div>
                <button style={{
                  background: '#3A8FA3',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '11px 22px',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'opacity 0.15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                >
                  Start Exercise
                </button>
              </div>

              {/* Mark Complete button */}
              <div style={{ paddingBottom: 32 }}>
                {done_lesson ? (
                  <button
                    disabled
                    style={{
                      width: '100%',
                      background: '#F0EDE8',
                      color: '#8A8A8A',
                      border: '1.5px solid #E8E4DE',
                      borderRadius: 12,
                      padding: '15px 24px',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 700,
                      fontSize: 16,
                      cursor: 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                    }}
                  >
                    Completed ✓
                  </button>
                ) : (
                  <button
                    onClick={() => handleComplete(selectedLesson)}
                    style={{
                      width: '100%',
                      background: 'linear-gradient(135deg, #8B1A1A 0%, #A52828 100%)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 12,
                      padding: '15px 24px',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 700,
                      fontSize: 16,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      animation: pulseLesson === selectedLesson ? 'completePulse 600ms ease' : 'none',
                      transition: 'opacity 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                  >
                    Mark Lesson Complete ✓
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN EXPORT
───────────────────────────────────────────── */
export default function CoursesPage() {
  const { courseProgress, completeLesson, setBookingModalOpen } = useApp();
  const [filter, setFilter] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState(null);

  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const filtered = filter === 'All' ? COURSES : COURSES.filter(c => c.level === filter);

  return (
    <>
      <style>{`
        @keyframes courseCardIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(40px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes progressFill {
          from { width: 0%; }
          to   { width: var(--progress); }
        }
        @keyframes completePulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(58,143,163,0); }
          50%     { box-shadow: 0 0 0 12px rgba(58,143,163,0.3); }
        }
        @keyframes checkDraw {
          from { stroke-dashoffset: 30; }
          to   { stroke-dashoffset: 0; }
        }
        @media (max-width: 768px) {
          .detail-layout {
            flex-direction: column !important;
          }
          .detail-sidebar {
            width: 100% !important;
            position: static !important;
          }
          .detail-main {
            width: 100% !important;
          }
          .courses-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (min-width: 769px) and (max-width: 1024px) {
          .courses-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>

      <div style={{
        maxWidth: 1100,
        margin: '0 auto',
        padding: '32px 32px 64px',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}>
        {selectedCourse ? (
          <CourseDetail
            course={selectedCourse}
            courseProgress={courseProgress}
            completeLesson={completeLesson}
            onBack={() => setSelectedCourse(null)}
            setBookingModalOpen={setBookingModalOpen}
          />
        ) : (
          <>
            {/* Page header */}
            <div style={{ marginBottom: 28 }}>
              <h1 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 800,
                fontSize: 36,
                color: '#1A1A1A',
                margin: '0 0 6px',
              }}>
                Courses
              </h1>
              <p style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 15,
                color: '#5A5A5A',
                margin: 0,
              }}>
                11 courses · From beginner greetings to advanced slang
              </p>
            </div>

            {/* Filter pills */}
            <div style={{
              display: 'flex',
              gap: 8,
              marginBottom: 28,
              flexWrap: 'wrap',
            }}>
              {levels.map(l => (
                <button
                  key={l}
                  onClick={() => setFilter(l)}
                  style={{
                    background: filter === l ? '#3A8FA3' : '#FFFFFF',
                    border: `1.5px solid ${filter === l ? '#3A8FA3' : '#E8E4DE'}`,
                    borderRadius: 20,
                    padding: '7px 18px',
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    color: filter === l ? '#fff' : '#5A5A5A',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  {l}
                </button>
              ))}
            </div>

            {/* Course grid */}
            <div
              className="courses-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 20,
              }}
            >
              {filtered.map((course, index) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  progress={courseProgress[course.id]}
                  index={index}
                  onClick={() => setSelectedCourse(course)}
                />
              ))}
            </div>

            {/* Booking banner */}
            <div style={{
              marginTop: 52,
              background: 'linear-gradient(135deg, #8B1A1A 0%, #A52828 100%)',
              borderRadius: 16,
              padding: '24px 32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              flexWrap: 'wrap',
            }}>
              <div>
                <p style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 700, fontSize: 17, color: '#fff', margin: '0 0 5px',
                }}>
                  Want faster progress?
                </p>
                <p style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: 14, color: 'rgba(255,255,255,0.82)', margin: 0,
                }}>
                  Book a 1-on-1 lesson with Dhea and accelerate your fluency.
                </p>
              </div>
              <button
                onClick={() => setBookingModalOpen(true)}
                style={{
                  background: '#fff',
                  color: '#8B1A1A',
                  border: 'none',
                  borderRadius: 10,
                  padding: '11px 24px',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'opacity 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                Book a Lesson →
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
