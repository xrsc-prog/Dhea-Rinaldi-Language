import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

function useLocalState(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage errors
    }
  }, [key, value]);

  return [value, setValue];
}

function parseDateLocal(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function AppProvider({ children }) {
  const [currentTab, setCurrentTab] = useState('');

  const [courseProgress, setCourseProgress] = useLocalState('courseProgress', {
    'greetings-basics': { lessonsCompleted: [0, 1], totalLessons: 6 },
    'numbers-time': { lessonsCompleted: [0], totalLessons: 5 },
    'food-warung': { lessonsCompleted: [], totalLessons: 7 },
    'directions-transport': { lessonsCompleted: [], totalLessons: 6 },
    'shopping-bargaining': { lessonsCompleted: [], totalLessons: 5 },
    'family-relationships': { lessonsCompleted: [], totalLessons: 6 },
    'weather-nature': { lessonsCompleted: [], totalLessons: 4 },
    'health-body': { lessonsCompleted: [], totalLessons: 5 },
    'work-office': { lessonsCompleted: [], totalLessons: 6 },
    'ceremonies-culture': { lessonsCompleted: [], totalLessons: 7 },
    'slang-casual': { lessonsCompleted: [], totalLessons: 5 },
  });

  const [flashcardProgress, setFlashcardProgress] = useLocalState('flashcardProgress', {
    'common-words': { seen: [], correct: [] },
    'verbs': { seen: [], correct: [] },
    'food': { seen: [], correct: [] },
    'numbers': { seen: [], correct: [] },
    'places': { seen: [], correct: [] },
  });

  const [bookmarkedPhrases, setBookmarkedPhrases] = useLocalState('bookmarkedPhrases', []);
  const [streakDays, setStreakDays] = useLocalState('streakDays', 3);
  const [dailyCompleted, setDailyCompleted] = useLocalState('dailyCompleted', false);

  // Booking state
  const [bookings, setBookings] = useLocalState('bookings', []);
  const [blockedDates, setBlockedDates] = useLocalState('blockedDates', []);
  const [blockedSlots, setBlockedSlots] = useLocalState('blockedSlots', {});

  // UI state (not persisted)
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingDurationPreset, setBookingDurationPreset] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const completeLesson = useCallback((courseId, lessonIndex) => {
    setCourseProgress(prev => {
      const course = prev[courseId] || { lessonsCompleted: [], totalLessons: 5 };
      if (course.lessonsCompleted.includes(lessonIndex)) return prev;
      return {
        ...prev,
        [courseId]: {
          ...course,
          lessonsCompleted: [...course.lessonsCompleted, lessonIndex],
        },
      };
    });
  }, [setCourseProgress]);

  const markFlashcard = useCallback((deckId, cardId, correct) => {
    setFlashcardProgress(prev => {
      const deck = prev[deckId] || { seen: [], correct: [] };
      const newSeen = deck.seen.includes(cardId) ? deck.seen : [...deck.seen, cardId];
      const newCorrect = correct
        ? (deck.correct.includes(cardId) ? deck.correct : [...deck.correct, cardId])
        : deck.correct.filter(id => id !== cardId);
      return { ...prev, [deckId]: { seen: newSeen, correct: newCorrect } };
    });
  }, [setFlashcardProgress]);

  const toggleBookmark = useCallback((phraseId) => {
    setBookmarkedPhrases(prev =>
      prev.includes(phraseId) ? prev.filter(id => id !== phraseId) : [...prev, phraseId]
    );
  }, [setBookmarkedPhrases]);

  const addBooking = useCallback((bookingData) => {
    const ref = `DHEA-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking = {
      ...bookingData,
      ref,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setBookings(prev => [...prev, newBooking]);
    return ref;
  }, [setBookings]);

  const updateBookingStatus = useCallback((ref, status) => {
    setBookings(prev => prev.map(b => b.ref === ref ? { ...b, status } : b));
  }, [setBookings]);

  const toggleBlockedDate = useCallback((date) => {
    setBlockedDates(prev =>
      prev.includes(date) ? prev.filter(d => d !== date) : [...prev, date]
    );
  }, [setBlockedDates]);

  const toggleBlockedSlot = useCallback((date, slot) => {
    setBlockedSlots(prev => {
      const dateSlots = prev[date] || [];
      const newSlots = dateSlots.includes(slot)
        ? dateSlots.filter(s => s !== slot)
        : [...dateSlots, slot];
      return { ...prev, [date]: newSlots };
    });
  }, [setBlockedSlots]);

  const clearBlockedDate = useCallback((date) => {
    setBlockedDates(prev => prev.filter(d => d !== date));
    setBlockedSlots(prev => {
      const next = { ...prev };
      delete next[date];
      return next;
    });
  }, [setBlockedDates, setBlockedSlots]);

  const blockEntireWeek = useCallback((dateStr) => {
    const d = parseDateLocal(dateStr);
    const day = d.getDay(); // 0=Sun ... 6=Sat
    const weekDates = [];
    for (let i = 1; i <= 6; i++) { // Mon=1 to Sat=6
      const wd = new Date(d);
      wd.setDate(d.getDate() - day + i);
      weekDates.push(
        `${wd.getFullYear()}-${String(wd.getMonth()+1).padStart(2,'0')}-${String(wd.getDate()).padStart(2,'0')}`
      );
    }
    setBlockedDates(prev => {
      const toAdd = weekDates.filter(w => !prev.includes(w));
      return [...prev, ...toAdd];
    });
  }, [setBlockedDates]);

  return (
    <AppContext.Provider value={{
      currentTab, setCurrentTab,
      courseProgress, completeLesson,
      flashcardProgress, markFlashcard,
      bookmarkedPhrases, toggleBookmark,
      streakDays, setStreakDays,
      dailyCompleted, setDailyCompleted,
      bookings, addBooking, updateBookingStatus,
      blockedDates, toggleBlockedDate, blockEntireWeek,
      blockedSlots, toggleBlockedSlot, clearBlockedDate,
      bookingModalOpen, setBookingModalOpen,
      bookingDurationPreset, setBookingDurationPreset,
      adminOpen, setAdminOpen,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
