import { useState, useEffect, useRef } from 'react';
import { useApp } from '../AppContext';

const QUESTION_SETS = [
  [
    {
      id: 'q1',
      type: 'translate',
      prompt: 'What does "Terima kasih" mean?',
      options: ['Good morning', 'Thank you', 'Excuse me', 'Goodbye'],
      answer: 'Thank you',
      explanation: '"Terima kasih" literally means "receive love" — Indonesia\'s beautiful way of saying thank you.',
    },
    {
      id: 'q2',
      type: 'translate',
      prompt: 'How do you say "Where is the bathroom?" in Indonesian?',
      options: ['Di mana kamar mandi?', 'Apa ini?', 'Berapa harganya?', 'Saya lapar.'],
      answer: 'Di mana kamar mandi?',
      explanation: '"Di mana" = where, "kamar mandi" = bathroom (literally "bath room").',
    },
    {
      id: 'q3',
      type: 'translate',
      prompt: 'What does "Enak sekali!" mean?',
      options: ['Very expensive!', 'So delicious!', 'Very far!', 'So beautiful!'],
      answer: 'So delicious!',
      explanation: '"Enak" means tasty/delicious. "Sekali" intensifies it — "very much so".',
    },
    {
      id: 'q4',
      type: 'translate',
      prompt: 'Which word means "expensive" in Indonesian?',
      options: ['Murah', 'Mahal', 'Besar', 'Baru'],
      answer: 'Mahal',
      explanation: '"Mahal" = expensive. Its opposite is "murah" (cheap). Useful for bargaining!',
    },
    {
      id: 'q5',
      type: 'translate',
      prompt: 'How do you say "I don\'t understand" in Indonesian?',
      options: ['Saya tidak tahu', 'Saya tidak mengerti', 'Saya tidak mau', 'Saya tidak ada'],
      answer: 'Saya tidak mengerti',
      explanation: '"Mengerti" means to understand. "Tidak" negates it. A very handy phrase when learning!',
    },
  ],
  [
    {
      id: 'q6',
      type: 'translate',
      prompt: 'What does "Makan" mean?',
      options: ['To drink', 'To sleep', 'To eat', 'To walk'],
      answer: 'To eat',
      explanation: '"Makan" is one of the most useful verbs — you\'ll hear "sudah makan?" (have you eaten?) constantly.',
    },
    {
      id: 'q7',
      type: 'translate',
      prompt: 'How do you say "How much?" in Indonesian?',
      options: ['Apa ini?', 'Di mana?', 'Berapa harganya?', 'Kapan?'],
      answer: 'Berapa harganya?',
      explanation: '"Berapa" = how much/many. "Harganya" = its price. Essential for shopping.',
    },
    {
      id: 'q8',
      type: 'translate',
      prompt: 'What does "Pelan-pelan" mean?',
      options: ['Quickly', 'Slowly', 'Loudly', 'Far away'],
      answer: 'Slowly',
      explanation: 'Reduplication in Indonesian often means doing something repeatedly or moderately. "Pelan-pelan" = slowly/gently.',
    },
    {
      id: 'q9',
      type: 'translate',
      prompt: 'Which phrase means "I live in Bali"?',
      options: ['Saya pergi ke Bali', 'Saya tinggal di Bali', 'Saya dari Bali', 'Saya cinta Bali'],
      answer: 'Saya tinggal di Bali',
      explanation: '"Tinggal" means to live/reside. "Di" is the location preposition.',
    },
    {
      id: 'q10',
      type: 'translate',
      prompt: 'What is the Indonesian word for "beach"?',
      options: ['Hutan', 'Gunung', 'Pantai', 'Sungai'],
      answer: 'Pantai',
      explanation: '"Pantai" = beach. "Hutan" = forest, "gunung" = mountain, "sungai" = river.',
    },
  ],
  [
    {
      id: 'q11',
      type: 'translate',
      prompt: 'How do you say "Good afternoon"?',
      options: ['Selamat pagi', 'Selamat malam', 'Selamat siang', 'Selamat tidur'],
      answer: 'Selamat siang',
      explanation: '"Siang" covers roughly midday to late afternoon. "Selamat sore" is used for the late afternoon.',
    },
    {
      id: 'q12',
      type: 'translate',
      prompt: 'What does "Tidak apa-apa" mean?',
      options: ['No problem / It\'s okay', 'I don\'t know', 'Not yet', 'No thank you'],
      answer: 'No problem / It\'s okay',
      explanation: '"Tidak apa-apa" literally "nothing nothing" — a wonderfully casual "no worries".',
    },
    {
      id: 'q13',
      type: 'translate',
      prompt: 'Which word means "spicy"?',
      options: ['Manis', 'Asin', 'Asam', 'Pedas'],
      answer: 'Pedas',
      explanation: '"Pedas" = spicy/hot. "Manis" = sweet, "asin" = salty, "asam" = sour.',
    },
    {
      id: 'q14',
      type: 'translate',
      prompt: 'How do you say "Please help me"?',
      options: ['Maafkan saya', 'Tolong bantu saya', 'Terima kasih', 'Sampai jumpa'],
      answer: 'Tolong bantu saya',
      explanation: '"Tolong" on its own means "please" or "help". "Bantu" = help. Together they\'re emphatic.',
    },
    {
      id: 'q15',
      type: 'translate',
      prompt: 'What does "Sudah" mean in Indonesian?',
      options: ['Not yet', 'Always', 'Already / done', 'Still'],
      answer: 'Already / done',
      explanation: '"Sudah" indicates completion. "Sudah makan?" = have you eaten already? Its opposite is "belum" (not yet).',
    },
  ],
];

const animationCSS = `
  @keyframes questionIn {
    from { opacity: 0; transform: translateX(30px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes correctPulse {
    0%,100% { transform: scale(1); box-shadow: none; }
    50%      { transform: scale(1.02); box-shadow: 0 0 0 6px rgba(34,197,94,0.25); }
  }
  @keyframes wrongShake {
    0%,100% { transform: translateX(0); }
    25%     { transform: translateX(-6px); }
    75%     { transform: translateX(6px); }
  }
  @keyframes scoreCount {
    from { opacity: 0; transform: scale(0.5); }
    to   { opacity: 1; transform: scale(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

function ProgressDots({ total, current, correct }) {
  return (
    <div style={dotStyles.row}>
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          style={{
            ...dotStyles.dot,
            ...(i < current
              ? (correct[i] ? dotStyles.dotCorrect : dotStyles.dotWrong)
              : i === current
              ? dotStyles.dotCurrent
              : dotStyles.dotPending),
          }}
        />
      ))}
    </div>
  );
}

function ScoreRing({ score, total }) {
  const pct = total > 0 ? score / total : 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const [animatedOffset, setAnimatedOffset] = useState(circumference);

  useEffect(() => {
    const target = circumference * (1 - pct);
    let start = null;
    const duration = 900;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedOffset(circumference - eased * (circumference - target));
      if (progress < 1) requestAnimationFrame(step);
    };
    const raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [pct, circumference]);

  const ringColor = pct >= 0.8 ? '#22C55E' : pct >= 0.6 ? '#3A8FA3' : '#F59E0B';

  return (
    <svg width={128} height={128} viewBox="0 0 128 128" style={{ display: 'block' }}>
      <circle cx={64} cy={64} r={radius} fill="none" stroke="#E8E4DE" strokeWidth={10} />
      <circle
        cx={64}
        cy={64}
        r={radius}
        fill="none"
        stroke={ringColor}
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={animatedOffset}
        transform="rotate(-90 64 64)"
        style={{ transition: 'stroke 0.3s' }}
      />
      <text x={64} y={58} textAnchor="middle" fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight={800} fontSize={26} fill="#1A1A1A">
        {Math.round(pct * 100)}%
      </text>
      <text x={64} y={76} textAnchor="middle" fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight={600} fontSize={13} fill="#8A8A8A">
        score
      </text>
    </svg>
  );
}

function AnimatedScore({ target }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (target === 0) { setDisplay(0); return; }
    let current = 0;
    const duration = 800;
    const steps = target;
    const interval = duration / steps;
    const timer = setInterval(() => {
      current += 1;
      setDisplay(current);
      if (current >= target) clearInterval(timer);
    }, interval);
    return () => clearInterval(timer);
  }, [target]);

  return <span style={styles.scoreNum}>{display}</span>;
}

export default function DailyPracticePage() {
  const { streakDays, setStreakDays, dailyCompleted, setDailyCompleted } = useApp();
  const [started, setStarted] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [correctTracker, setCorrectTracker] = useState([]);
  // wrongAnswerMap: { [questionId]: userAnswerString }
  const [wrongAnswerMap, setWrongAnswerMap] = useState({});
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [mistakesView, setMistakesView] = useState(false);
  const [optionAnimation, setOptionAnimation] = useState(null); // { option, type: 'correct'|'wrong' }

  const questionSet = QUESTION_SETS[Math.floor(Date.now() / 86400000) % QUESTION_SETS.length];
  const totalQuestions = questionSet.length;
  const question = questionSet[questionIndex];

  const handleSelect = (option) => {
    if (confirmed) return;
    setSelected(option);
  };

  const handleConfirm = () => {
    if (!selected) return;
    const isCorrect = selected === question.answer;
    setConfirmed(true);
    setCorrectTracker(prev => [...prev, isCorrect]);
    if (isCorrect) {
      setScore(s => s + 1);
    } else {
      setWrongAnswerMap(prev => ({ ...prev, [question.id]: selected }));
    }
    setOptionAnimation({ option: selected, type: isCorrect ? 'correct' : 'wrong' });
  };

  const handleNext = () => {
    setOptionAnimation(null);
    if (questionIndex + 1 >= totalQuestions) {
      setFinished(true);
      setDailyCompleted(true);
      setStreakDays(s => s + 1);
    } else {
      setQuestionIndex(i => i + 1);
      setSelected(null);
      setConfirmed(false);
    }
  };

  const handleRestart = () => {
    setStarted(false);
    setQuestionIndex(0);
    setSelected(null);
    setConfirmed(false);
    setCorrectTracker([]);
    setWrongAnswerMap({});
    setScore(0);
    setFinished(false);
    setMistakesView(false);
    setOptionAnimation(null);
  };

  // --- Review mistakes screen ---
  if (finished && mistakesView) {
    const wrongAnswers = questionSet.filter((q, i) => !correctTracker[i]);
    return (
      <>
        <style>{animationCSS}</style>
        <div style={styles.page}>
          <div style={styles.resultCard}>
            <h2 style={{ ...styles.resultTitle, fontSize: 22, marginBottom: 4 }}>Review Mistakes</h2>
            <p style={{ fontSize: 13, color: '#8A8A8A', marginBottom: 8 }}>
              {wrongAnswers.length === 0
                ? 'No mistakes — perfect score!'
                : `${wrongAnswers.length} question${wrongAnswers.length !== 1 ? 's' : ''} to review`}
            </p>

            {wrongAnswers.length === 0 ? (
              <div style={{ fontSize: 48, margin: '16px 0' }}>🎯</div>
            ) : (
              <div style={styles.mistakesList}>
                {wrongAnswers.map((q) => (
                  <div key={q.id} style={styles.mistakeItem}>
                    <p style={styles.mistakeQuestion}>{q.prompt}</p>
                    <div style={styles.mistakeAnswerRow}>
                      <div style={styles.mistakeWrong}>
                        <span style={styles.mistakeLabel}>Your answer</span>
                        <span style={styles.mistakeAnswerText}>{wrongAnswerMap[q.id] || '—'}</span>
                      </div>
                      <div style={styles.mistakeCorrect}>
                        <span style={styles.mistakeLabel}>Correct answer</span>
                        <span style={styles.mistakeAnswerText}>{q.answer}</span>
                      </div>
                    </div>
                    <p style={styles.mistakeExplanation}>{q.explanation}</p>
                  </div>
                ))}
              </div>
            )}

            <button style={styles.retryBtn} onClick={() => setMistakesView(false)}>
              ← Back to Results
            </button>
          </div>
        </div>
      </>
    );
  }

  // --- Result screen ---
  if (finished) {
    const pct = Math.round((score / totalQuestions) * 100);
    const missedCount = totalQuestions - score;
    const encouragingMsg = pct >= 80
      ? "You're building real fluency. Your streak is growing!"
      : pct >= 60
      ? 'Solid effort! Review the ones you missed and try again tomorrow.'
      : 'Indonesian takes practice — every day you come back, it gets easier.';

    return (
      <>
        <style>{animationCSS}</style>
        <div style={styles.page}>
          <div style={styles.resultCard}>
            <div style={styles.resultEmoji}>{pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '💪'}</div>
            <h2 style={styles.resultTitle}>
              {pct >= 80 ? 'Fantastic!' : pct >= 60 ? 'Good work!' : 'Keep going!'}
            </h2>

            <ScoreRing score={score} total={totalQuestions} />

            <div style={styles.scoreCircle}>
              <AnimatedScore target={score} />
              <span style={styles.scoreDenom}>/{totalQuestions}</span>
            </div>

            {missedCount > 0 && (
              <div style={styles.missedBadge}>
                You missed {missedCount} question{missedCount !== 1 ? 's' : ''}
              </div>
            )}

            <p style={styles.resultMsg}>{encouragingMsg}</p>

            <div style={styles.newStreak}>
              🔥 {streakDays}-day streak!
            </div>

            <ProgressDots total={totalQuestions} current={totalQuestions} correct={correctTracker} />

            <div style={styles.resultActions}>
              {missedCount > 0 && (
                <button style={styles.reviewBtn} onClick={() => setMistakesView(true)}>
                  Review Mistakes →
                </button>
              )}
              <button style={styles.retryBtn} onClick={handleRestart}>Practice Again</button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // --- Landing screen ---
  if (!started) {
    return (
      <>
        <style>{animationCSS}</style>
        <div style={styles.page}>
          <div style={styles.landingCard}>
            <div style={styles.landingEmoji}>⚡</div>
            <h1 style={styles.landingTitle}>Daily Practice</h1>
            <p style={styles.landingSub}>
              5 questions · ~3 minutes · Keeps your streak alive
            </p>
            <div style={styles.streakBadge}>
              🔥 {streakDays}-day streak
            </div>
            {dailyCompleted ? (
              <div style={styles.completedMsg}>
                <div style={styles.completedIcon}>✅</div>
                <div style={styles.completedText}>You've completed today's practice!</div>
                <p style={styles.completedSub}>Come back tomorrow to keep your streak going.</p>
                <button style={styles.retryBtn} onClick={handleRestart}>Practice Again</button>
              </div>
            ) : (
              <button style={styles.startBtn} onClick={() => setStarted(true)}>
                Start Today's Challenge →
              </button>
            )}
          </div>
        </div>
      </>
    );
  }

  // --- Quiz screen ---
  return (
    <>
      <style>{animationCSS}</style>
      <div style={styles.page}>
        <div style={styles.quizHeader}>
          <span style={styles.quizCounter}>Question {questionIndex + 1} of {totalQuestions}</span>
          <span style={styles.quizStreak}>🔥 {streakDays} days</span>
        </div>

        <ProgressDots
          total={totalQuestions}
          current={questionIndex}
          correct={correctTracker}
        />

        <div
          key={questionIndex}
          style={{
            ...styles.questionCard,
            animation: 'questionIn 250ms ease forwards',
          }}
        >
          <p style={styles.questionText}>{question.prompt}</p>

          <div style={styles.options}>
            {question.options.map(option => {
              let optStyle = { ...styles.option };
              let animStyle = {};

              if (confirmed) {
                if (option === question.answer) {
                  optStyle = { ...styles.option, ...styles.optionCorrect };
                } else if (option === selected) {
                  optStyle = { ...styles.option, ...styles.optionWrong };
                } else {
                  optStyle = { ...styles.option, ...styles.optionDimmed };
                }

                if (optionAnimation) {
                  if (
                    option === optionAnimation.option &&
                    optionAnimation.type === 'correct' &&
                    option === question.answer
                  ) {
                    animStyle = { animation: 'correctPulse 600ms ease forwards' };
                  } else if (
                    option === optionAnimation.option &&
                    optionAnimation.type === 'wrong' &&
                    option !== question.answer
                  ) {
                    animStyle = { animation: 'wrongShake 400ms ease forwards' };
                  }
                }
              } else if (option === selected) {
                optStyle = { ...styles.option, ...styles.optionSelected };
              }

              return (
                <button
                  key={option}
                  style={{ ...optStyle, ...animStyle }}
                  onClick={() => handleSelect(option)}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {confirmed && (
            <div style={{
              ...styles.explanation,
              background: selected === question.answer ? '#E8F9F1' : '#FEF2F2',
              borderColor: selected === question.answer ? '#A7F3D0' : '#FECACA',
            }}>
              <span style={styles.explanationIcon}>{selected === question.answer ? '✓' : '✗'}</span>
              <div>
                <div style={{
                  ...styles.explanationTitle,
                  color: selected === question.answer ? '#166534' : '#991B1B',
                }}>
                  {selected === question.answer ? 'Correct!' : `Correct answer: ${question.answer}`}
                </div>
                <p style={styles.explanationText}>{question.explanation}</p>
              </div>
            </div>
          )}
        </div>

        <div style={styles.actionRow}>
          {!confirmed ? (
            <button
              style={selected ? styles.confirmBtn : styles.confirmBtnDisabled}
              onClick={handleConfirm}
              disabled={!selected}
            >
              Check Answer
            </button>
          ) : (
            <button style={styles.nextBtn} onClick={handleNext}>
              {questionIndex + 1 >= totalQuestions ? 'See Results →' : 'Next Question →'}
            </button>
          )}
        </div>
      </div>
    </>
  );
}

const styles = {
  page: {
    maxWidth: 680,
    margin: '0 auto',
    padding: '40px 32px 64px',
  },
  landingCard: {
    background: '#FFFFFF',
    borderRadius: 20,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    padding: '48px 40px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },
  landingEmoji: { fontSize: 52 },
  landingTitle: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 800,
    fontSize: 32,
    color: '#1A1A1A',
  },
  landingSub: { fontSize: 16, color: '#5A5A5A', lineHeight: 1.5 },
  streakBadge: {
    background: '#FFF7ED',
    border: '1px solid #FED7AA',
    borderRadius: 20,
    padding: '6px 18px',
    fontSize: 14,
    fontWeight: 700,
    color: '#92400E',
  },
  startBtn: {
    background: '#3A8FA3',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '14px 36px',
    fontSize: 16,
    fontWeight: 700,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    cursor: 'pointer',
    marginTop: 8,
  },
  completedMsg: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  completedIcon: { fontSize: 40 },
  completedText: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 17,
    color: '#166534',
  },
  completedSub: { fontSize: 14, color: '#5A5A5A' },
  retryBtn: {
    background: 'none',
    border: '1.5px solid #E8E4DE',
    borderRadius: 10,
    padding: '10px 24px',
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: '#5A5A5A',
    cursor: 'pointer',
    marginTop: 8,
  },
  reviewBtn: {
    background: '#3A8FA3',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '10px 24px',
    fontSize: 14,
    fontWeight: 700,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    cursor: 'pointer',
    marginTop: 8,
  },
  resultActions: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    width: '100%',
  },
  // Quiz UI
  quizHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  quizCounter: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 14,
    color: '#5A5A5A',
  },
  quizStreak: {
    fontSize: 14,
    fontWeight: 600,
    color: '#92400E',
  },
  questionCard: {
    background: '#FFFFFF',
    borderRadius: 20,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    padding: '32px 32px 24px',
    marginTop: 20,
  },
  questionText: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 22,
    color: '#1A1A1A',
    lineHeight: 1.35,
    marginBottom: 24,
  },
  options: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  option: {
    background: '#FAF8F5',
    border: '1.5px solid #E8E4DE',
    borderRadius: 12,
    padding: '14px 20px',
    fontSize: 15,
    fontWeight: 600,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: '#1A1A1A',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'border-color 0.15s, background 0.15s',
  },
  optionSelected: {
    borderColor: '#3A8FA3',
    background: 'rgba(58, 143, 163, 0.07)',
    color: '#3A8FA3',
  },
  optionCorrect: {
    borderColor: '#A7F3D0',
    background: '#E8F9F1',
    color: '#166534',
  },
  optionWrong: {
    borderColor: '#FECACA',
    background: '#FEF2F2',
    color: '#991B1B',
  },
  optionDimmed: {
    opacity: 0.45,
    cursor: 'default',
  },
  explanation: {
    display: 'flex',
    gap: 12,
    alignItems: 'flex-start',
    borderRadius: 12,
    border: '1.5px solid',
    padding: '14px 16px',
    marginTop: 16,
  },
  explanationIcon: {
    fontSize: 20,
    flexShrink: 0,
    marginTop: 1,
  },
  explanationTitle: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 14,
    marginBottom: 4,
  },
  explanationText: {
    fontSize: 13,
    color: '#5A5A5A',
    lineHeight: 1.55,
  },
  actionRow: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: 20,
  },
  confirmBtn: {
    background: '#3A8FA3',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '14px 40px',
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    cursor: 'pointer',
  },
  confirmBtnDisabled: {
    background: '#E8E4DE',
    color: '#B0ACA6',
    border: 'none',
    borderRadius: 12,
    padding: '14px 40px',
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    cursor: 'default',
  },
  nextBtn: {
    background: '#3A8FA3',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '14px 40px',
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    cursor: 'pointer',
  },
  // Result screen
  resultCard: {
    background: '#FFFFFF',
    borderRadius: 20,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    padding: '48px 40px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },
  resultEmoji: { fontSize: 56 },
  resultTitle: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 800,
    fontSize: 28,
    color: '#1A1A1A',
  },
  scoreCircle: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 2,
  },
  scoreNum: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 800,
    fontSize: 52,
    color: '#3A8FA3',
    lineHeight: 1,
    animation: 'scoreCount 400ms ease forwards',
  },
  scoreDenom: {
    fontSize: 24,
    color: '#8A8A8A',
    fontWeight: 600,
  },
  missedBadge: {
    background: '#FEF2F2',
    border: '1px solid #FECACA',
    borderRadius: 20,
    padding: '5px 14px',
    fontSize: 13,
    fontWeight: 600,
    color: '#991B1B',
  },
  resultMsg: {
    fontSize: 15,
    color: '#5A5A5A',
    lineHeight: 1.6,
    maxWidth: 360,
  },
  newStreak: {
    background: '#FFF7ED',
    border: '1px solid #FED7AA',
    borderRadius: 20,
    padding: '6px 18px',
    fontSize: 14,
    fontWeight: 700,
    color: '#92400E',
  },
  // Mistakes review screen
  mistakesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    width: '100%',
    textAlign: 'left',
    maxHeight: 480,
    overflowY: 'auto',
  },
  mistakeItem: {
    background: '#FAF8F5',
    border: '1.5px solid #E8E4DE',
    borderRadius: 14,
    padding: '16px 18px',
  },
  mistakeQuestion: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontWeight: 700,
    fontSize: 15,
    color: '#1A1A1A',
    lineHeight: 1.4,
    marginBottom: 10,
  },
  mistakeAnswerRow: {
    display: 'flex',
    gap: 10,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  mistakeWrong: {
    flex: 1,
    minWidth: 120,
    background: '#FEF2F2',
    border: '1px solid #FECACA',
    borderRadius: 8,
    padding: '8px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  mistakeCorrect: {
    flex: 1,
    minWidth: 120,
    background: '#E8F9F1',
    border: '1px solid #A7F3D0',
    borderRadius: 8,
    padding: '8px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  mistakeLabel: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#8A8A8A',
  },
  mistakeAnswerText: {
    fontSize: 13,
    fontWeight: 600,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: '#1A1A1A',
  },
  mistakeExplanation: {
    fontSize: 13,
    color: '#5A5A5A',
    lineHeight: 1.55,
    borderTop: '1px solid #E8E4DE',
    paddingTop: 10,
    marginTop: 2,
  },
};

const dotStyles = {
  row: {
    display: 'flex',
    gap: 6,
    justifyContent: 'center',
    marginBottom: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: '50%',
    transition: 'background 0.2s',
  },
  dotPending: { background: '#E8E4DE' },
  dotCurrent: { background: '#3A8FA3', boxShadow: '0 0 0 3px rgba(58,143,163,0.25)' },
  dotCorrect: { background: '#22C55E' },
  dotWrong: { background: '#EF4444' },
};
