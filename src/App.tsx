import React, { useCallback, useEffect, useState } from 'react';
import {
  Anchor,
  Home,
  BookMarked,
  BarChart3,
  Star,
  FolderUp,
  Moon,
  Languages,
  BookA,
  Menu,
  X,
  Compass,
  Wrench,
  Layers,
  FileBadge2,
  ShieldAlert,
  Settings
} from 'lucide-react';
import { App as CapApp } from '@capacitor/app';
import type {
  ActiveTab,
  AppSettings,
  ExamAttempt,
  Language,
  Question,
  QuestionStats,
  QuizConfig,
  ThemeMode,
  UserProfile
} from './types';
import {
  DEFAULT_SETTINGS,
  applyThemeToDocument,
  db,
  initializeDatabase
} from './db/database';
import { t } from './i18n/translations';
import { HomeView } from './pages/HomeView';
import { QuizSession } from './pages/QuizSession';
import { QuestionBankView } from './pages/QuestionBankView';
import { StatsView } from './pages/StatsView';
import { StarredView } from './pages/StarredView';
import { ImportManagerView } from './pages/ImportManagerView';
import { GlossaryView } from './pages/GlossaryView';
import { ReferenceGuideView } from './pages/ReferenceGuideView';
import { ToolsView } from './pages/ToolsView';
import { FlashcardsView } from './pages/FlashcardsView';
import { CertificatesView } from './pages/CertificatesView';
import { EmergencyGuideView } from './pages/EmergencyGuideView';
import { SettingsView } from './pages/SettingsView';
import {
  loadNavLayout,
  saveNavLayout,
  type NavItemId,
  type NavLayout
} from './utils/navigation';

const THEME_ORDER: ThemeMode[] = ['dark', 'maritime'];

const NAV_META: Record<
  NavItemId,
  { icon: React.ComponentType<{ className?: string }>; drawerAccent: string; activeBg: string }
> = {
  home: {
    icon: Home,
    drawerAccent: 'text-slate-200 hover:bg-slate-800',
    activeBg: 'bg-blue-600 text-white'
  },
  bank: {
    icon: BookMarked,
    drawerAccent: 'text-slate-200 hover:bg-slate-800',
    activeBg: 'bg-blue-600 text-white'
  },
  stats: {
    icon: BarChart3,
    drawerAccent: 'text-slate-200 hover:bg-slate-800',
    activeBg: 'bg-blue-600 text-white'
  },
  starred: {
    icon: Star,
    drawerAccent: 'text-amber-300 hover:bg-slate-800',
    activeBg: 'bg-amber-600 text-white'
  },
  emergency: {
    icon: ShieldAlert,
    drawerAccent: 'bg-red-950/40 text-red-300 hover:bg-red-900/40',
    activeBg: 'bg-red-600 text-white'
  },
  certs: {
    icon: FileBadge2,
    drawerAccent: 'bg-teal-950/40 text-teal-300 hover:bg-teal-900/40',
    activeBg: 'bg-teal-600 text-white'
  },
  flashcards: {
    icon: Layers,
    drawerAccent: 'bg-purple-950/40 text-purple-300 hover:bg-purple-900/40',
    activeBg: 'bg-purple-600 text-white'
  },
  tools: {
    icon: Wrench,
    drawerAccent: 'bg-indigo-950/40 text-indigo-300 hover:bg-indigo-900/40',
    activeBg: 'bg-indigo-600 text-white'
  },
  guide: {
    icon: Compass,
    drawerAccent: 'bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/40',
    activeBg: 'bg-emerald-600 text-white'
  },
  glossary: {
    icon: BookA,
    drawerAccent: 'bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/40',
    activeBg: 'bg-cyan-600 text-white'
  },
  import: {
    icon: FolderUp,
    drawerAccent: 'bg-blue-950/50 text-blue-300 hover:bg-blue-900/50',
    activeBg: 'bg-blue-600 text-white'
  }
};

export function App() {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [tab, setTab] = useState<ActiveTab>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [statsMap, setStatsMap] = useState<Record<string, QuestionStats>>({});
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<QuizConfig | null>(null);

  const [navLayout, setNavLayout] = useState<NavLayout>(() => loadNavLayout());
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('anchor_profile_v1');
      if (saved === 'deck' || saved === 'engine') return saved;
    } catch {
      // ignore
    }
    return 'deck';
  });

  const handleChangeLayout = (next: NavLayout) => {
    setNavLayout(next);
    saveNavLayout(next);
  };

  const handleChangeProfile = (p: UserProfile) => {
    setProfile(p);
    try {
      localStorage.setItem('anchor_profile_v1', p);
    } catch {
      // ignore
    }
  };

  const loadData = useCallback(async () => {
    const [qs, sts, atts] = await Promise.all([
      db.questions.toArray(),
      db.stats.toArray(),
      db.attempts.orderBy('date').reverse().toArray()
    ]);
    const sMap: Record<string, QuestionStats> = {};
    for (const s of sts) sMap[s.questionId] = s;
    setQuestions(qs);
    setStatsMap(sMap);
    setAttempts(atts);
  }, []);

  useEffect(() => {
    (async () => {
      const s = await initializeDatabase();
      const safeTheme: ThemeMode = s.theme === 'dark' ? 'dark' : 'maritime';
      setSettings({ ...s, theme: safeTheme, darkMode: true });
      applyThemeToDocument(safeTheme);
      await loadData();
      setReady(true);
    })();
  }, [loadData]);

  // Handle Android hardware Back button cleanly
  useEffect(() => {
    const listener = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (drawerOpen) {
        setDrawerOpen(false);
      } else if (activeQuiz) {
        setActiveQuiz(null);
      } else if (tab !== 'home') {
        setTab('home');
      } else if (!canGoBack) {
        CapApp.exitApp();
      }
    });
    return () => {
      listener.then((l) => l.remove());
    };
  }, [activeQuiz, tab, drawerOpen]);

  const lang: Language = settings.language;

  const getNavLabel = useCallback(
    (id: NavItemId): string => {
      switch (id) {
        case 'home':
          return t(lang, 'navHome');
        case 'bank':
          return t(lang, 'navBank');
        case 'stats':
          return t(lang, 'navStats');
        case 'starred':
          return t(lang, 'navStarred');
        case 'emergency':
          return t(lang, 'navEmergency');
        case 'certs':
          return t(lang, 'navCerts');
        case 'flashcards':
          return t(lang, 'navFlashcards');
        case 'tools':
          return t(lang, 'navTools');
        case 'guide':
          return t(lang, 'navGuide');
        case 'glossary':
          return t(lang, 'navGlossary');
        case 'import':
          return t(lang, 'navImport');
      }
    },
    [lang]
  );

  const toggleLanguage = async () => {
    const nextLang = settings.language === 'es' ? 'en' : 'es';
    const next: AppSettings = { ...settings, language: nextLang };
    setSettings(next);
    await db.settings.put(next);
  };

  const setTheme = async (theme: ThemeMode) => {
    const next: AppSettings = { ...settings, theme, darkMode: true };
    setSettings(next);
    applyThemeToDocument(theme);
    await db.settings.put(next);
  };

  const cycleTheme = async () => {
    const currentIdx = THEME_ORDER.indexOf(settings.theme === 'dark' ? 'dark' : 'maritime');
    const nextTheme = THEME_ORDER[(currentIdx + 1) % THEME_ORDER.length];
    await setTheme(nextTheme);
  };

  const navigateToTab = useCallback((nextTab: ActiveTab) => {
    setTab(nextTab);
    window.scrollTo({ top: 0 });
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs tracking-widest uppercase text-slate-400">Anchor</p>
        </div>
      </div>
    );
  }

  if (activeQuiz) {
    return (
      <QuizSession
        config={activeQuiz}
        appLang={settings.language}
        passThreshold={settings.passThreshold}
        masteryStreak={settings.masteryStreak}
        statsMap={statsMap}
        onStatsUpdated={loadData}
        onExit={() => setActiveQuiz(null)}
      />
    );
  }

  const currentTheme: ThemeMode = settings.theme === 'dark' ? 'dark' : 'maritime';
  const ThemeIcon = currentTheme === 'dark' ? Moon : Anchor;
  const themeLabel = currentTheme === 'dark' ? t(lang, 'themeDark') : t(lang, 'themeMaritime');

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 overflow-x-hidden">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 pb-3.5 safe-top">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label={t(lang, 'menuLabel')}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
            >
              <Menu className="w-5 h-5" />
            </button>
            <img
              src="./icon.png"
              alt="Anchor"
              className="w-8 h-8 rounded-lg shadow-sm border border-blue-500/30"
            />
            <span className="font-black text-lg tracking-tight text-white">
              {t(lang, 'appName')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 text-xs font-bold hover:bg-slate-700 transition"
            >
              <Languages className="w-3.5 h-3.5 text-blue-400" />
              <span>{lang.toUpperCase()}</span>
            </button>
            <button
              onClick={cycleTheme}
              title={`${t(lang, 'themeLabel')}: ${themeLabel}`}
              aria-label={themeLabel}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
            >
              <ThemeIcon className="w-4 h-4 text-amber-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Left Side Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[82vw] h-full bg-slate-900 border-r border-slate-800 shadow-2xl flex flex-col safe-top safe-bottom">
            <div className="px-5 pb-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src="./icon.png" alt="Anchor" className="w-9 h-9 rounded-lg shadow" />
                <div>
                  <div className="font-black text-base leading-tight">{t(lang, 'appName')}</div>
                  <div className="text-[11px] text-slate-400">
                    {t(lang, 'appSubtitle')}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
              {navLayout.drawer.map((id) => {
                const meta = NAV_META[id];
                const Icon = meta.icon;
                const active = tab === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      navigateToTab(id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-bold transition ${
                      active ? meta.activeBg : meta.drawerAccent
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{getNavLabel(id)}</span>
                  </button>
                );
              })}

              {/* Settings (Always accessible in Drawer) */}
              <div className="pt-3 mt-2 border-t border-slate-800">
                <button
                  onClick={() => {
                    navigateToTab('settings');
                    setDrawerOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-bold transition ${
                    tab === 'settings'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800/70 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Settings className="w-5 h-5 shrink-0" />
                  <span>{t(lang, 'navSettings')}</span>
                </button>
              </div>
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-5">
        {tab === 'home' && (
          <HomeView
            lang={lang}
            profile={profile}
            onChangeProfile={handleChangeProfile}
            questions={questions}
            statsMap={statsMap}
            onStartQuiz={setActiveQuiz}
          />
        )}
        {tab === 'bank' && (
          <QuestionBankView
            lang={lang}
            questions={questions}
            statsMap={statsMap}
            onQuestionsChanged={loadData}
          />
        )}
        {tab === 'stats' && (
          <StatsView
            lang={lang}
            questions={questions}
            statsMap={statsMap}
            attempts={attempts}
            onDataCleared={loadData}
          />
        )}
        {tab === 'starred' && (
          <StarredView
            lang={lang}
            questions={questions}
            statsMap={statsMap}
            onStartQuiz={setActiveQuiz}
            onChanged={loadData}
          />
        )}
        {tab === 'import' && (
          <ImportManagerView
            lang={lang}
            existingQuestions={questions}
            onImported={loadData}
          />
        )}
        {tab === 'glossary' && <GlossaryView lang={lang} />}
        {tab === 'guide' && <ReferenceGuideView lang={lang} />}
        {tab === 'tools' && <ToolsView lang={lang} profile={profile} />}
        {tab === 'flashcards' && <FlashcardsView lang={lang} questions={questions} />}
        {tab === 'certs' && <CertificatesView lang={lang} />}
        {tab === 'emergency' && <EmergencyGuideView lang={lang} />}
        {tab === 'settings' && (
          <SettingsView
            lang={lang}
            layout={navLayout}
            onChangeLayout={handleChangeLayout}
            currentTheme={currentTheme}
            onChangeTheme={setTheme}
            getNavLabel={getNavLabel}
          />
        )}
      </main>

      {/* Customizable Bottom Navigation Bar (Pure Black in Dark Mode) */}
      <nav className="bottom-nav-bar fixed bottom-0 inset-x-0 z-20 bg-black/95 backdrop-blur border-t border-slate-800 safe-bottom">
        <div
          className="max-w-3xl mx-auto grid"
          style={{ gridTemplateColumns: `repeat(${navLayout.bottom.length}, minmax(0, 1fr))` }}
        >
          {navLayout.bottom.map((id) => {
            const Icon = NAV_META[id].icon;
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => navigateToTab(id)}
                className={`flex flex-col items-center justify-center py-2.5 gap-1 text-[11px] font-bold transition ${
                  active
                    ? 'text-blue-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'scale-110' : ''} transition-transform`} />
                <span className="truncate max-w-full px-1">{getNavLabel(id)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
