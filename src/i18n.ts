export type Language = 'en' | 'de';

const translations = {
  en: {
    appTitle: 'Working Hours',
    docTitle: 'Working Hours Calculator',
    dailyTarget: 'Daily target',
    workDay: 'Work day',
    startTime: 'Start time',
    lunchBreak: 'Lunch break',
    duration: 'Duration',
    fromTo: 'From–to',
    from: 'From',
    to: 'To',
    now: "Now",
    extraBreaks: 'Extra breaks',
    noExtraBreaks: 'No extra breaks yet.',
    addBreak: '+ Add break',
    removeBreak: 'Remove break',
    totalBreaks: 'Total breaks',
    endOfWork: 'End of work',
    doneForToday: 'Done for today',
    nextDay: '+1 day',
    workedSoFar: 'Worked so far',
    notStarted: 'not started',
    remaining: 'Remaining',
    overtime: 'Overtime',
    target: 'Target',
    breaks: 'Breaks',
    switchLanguage: 'Switch to German',
  },
  de: {
    appTitle: 'Arbeitszeit',
    docTitle: 'Arbeitszeit Rechner',
    dailyTarget: 'Tagesziel',
    workDay: 'Arbeitstag',
    startTime: 'Startzeit',
    lunchBreak: 'Mittagspause',
    duration: 'Dauer',
    fromTo: 'Von–bis',
    from: 'Von',
    to: 'Bis',
    now: "Jetzt",
    extraBreaks: 'Weitere Pausen',
    noExtraBreaks: 'Noch keine weiteren Pausen.',
    addBreak: '+ Pause hinzufügen',
    removeBreak: 'Pause entfernen',
    totalBreaks: 'Pausen gesamt',
    endOfWork: 'Feierabend um',
    doneForToday: 'Feierabend!',
    nextDay: '+1 Tag',
    workedSoFar: 'Bisher gearbeitet',
    notStarted: 'noch nicht begonnen',
    remaining: 'Verbleibend',
    overtime: 'Überstunden',
    target: 'Ziel',
    breaks: 'Pausen',
    switchLanguage: 'Auf Englisch wechseln',
  },
} as const;

export type TranslationKey = keyof (typeof translations)['en'];

export function detectLanguage(): Language {
  const saved = localStorage.getItem('whc-language');
  if (saved === 'en' || saved === 'de') return saved;
  return navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';
}

export function translate(lang: Language, key: TranslationKey): string {
  return translations[lang][key];
}
