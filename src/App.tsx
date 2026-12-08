import React, { useCallback, useEffect, useState } from 'react';
import {
  Anchor,
  Home,
  BookOpen,
  BarChart3,
  Star,
  Upload,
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
  getAllAttempts,
  getAllQuestions,
  getAllStats,
  getSettings,
  initializeDatabase,
  recordAnswer,
  saveExamAttempt,
  saveSettings,
  toggleBookmark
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

function applyThemeToDocument(theme: ThemeMode) {
  const root = document.documentElement;
  root.classList.remove('dark', 'theme-light', 'theme-dark', 'theme-maritime');
  root.classList.add('dark');
  if (theme === 'dark') {
    root.classList.add('theme-dark');
  } else {
    root.classList.add('theme-maritime');
  }
}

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
    icon: BookOpen,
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
    icon: Upload,
    drawerAccent: 'bg-blue-950/50 text-blue-300 hover:bg-blue-900/50',
    activeBg: 'bg-blue-600 text-white'
  }
};

export function App() {
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<ActiveTab>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [statsMap, setStatsMap] = useState<Record<string, QuestionStats>>({});
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    id: 'main',
    language: 'es',
    theme: 'maritime',
    darkMode: true,
    passThreshold: 70,
    masteryStreak: 2
  });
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

  const refreshData = useCallback(async () => {
    const [qs, st, att, s] = await Promise.all([
      getAllQuestions(),
      getAllStats(),
      getAllAttempts(),
      getSettings()
    ]);
    setQuestions(qs);
    setStatsMap(st);
    setAttempts(att);
    const safeTheme: ThemeMode = s.theme === 'dark' ? 'dark' : 'maritime';
    setSettings({ ...s, theme: safeTheme, darkMode: true });
    applyThemeToDocument(safeTheme);
  }, []);

  useEffect(() => {
    (async () => {
      await initializeDatabase();
      await refreshData();
      setLoading(false);
    })();
  }, [refreshData]);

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
    const next: AppSettings = { ...settings, language: settings.language === 'es' ? 'en' : 'es' };
    setSettings(next);
    await saveSettings(next);
  };

  const setTheme = async (theme: ThemeMode) => {
    const next: AppSettings = { ...settings, theme, darkMode: true };
    setSettings(next);
    applyThemeToDocument(theme);
    await saveSettings(next);
  };

  const cycleTheme = async () => {
    const currentIdx = THEME_ORDER.indexOf(settings.theme || 'maritime');
    const nextTheme = THEME_ORDER[(currentIdx + 1) % THEME_ORDER.length];
    await setTheme(nextTheme);
  };

  const handleRecordAnswer = async (questionId: string, isCorrect: boolean) => {
    const updated = await recordAnswer(questionId, isCorrect, settings.masteryStreak);
    setStatsMap((prev) => ({ ...prev, [questionId]: updated }));
  };

  const handleToggleBookmark = async (questionId: string) => {
    const updated = await toggleBookmark(questionId);
    setStatsMap((prev) => ({ ...prev, [questionId]: updated }));
  };

  const handleSaveAttempt = async (attempt: Omit<ExamAttempt, 'id'>) => {
    await saveExamAttempt(attempt);
    const att = await getAllAttempts();
    setAttempts(att);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white gap-3">
        <Anchor className="w-12 h-12 text-blue-400 animate-bounce" />
        <p className="text-sm font-semibold tracking-wide text-slate-300">
          Anchor · Initializing offline database...
        </p>
      </div>
    );
  }

  if (activeQuiz) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <header className="sticky top-0 z-20 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 pb-3 safe-top">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 font-black text-blue-400">
              <Anchor className="w-5 h-5" />
              <span>{t(lang, 'appName')}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-xs font-bold"
              >
                <Languages className="w-3.5 h-3.5" />
                {lang.toUpperCase()}
              </button>
              <button
                onClick={cycleTheme}
                className="p-2 rounded-lg bg-slate-800"
                title={t(lang, 'themeLabel')}
              >
                {settings.theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-amber-300" />
                ) : (
                  <Anchor className="w-4 h-4 text-cyan-300" />
                )}
              </button>
            </div>
          </div>
        </header>
        <main className="max-w-3xl mx-auto px-4 pt-4">
          <QuizSession
            config={activeQuiz}
            appLang={lang}
            statsMap={statsMap}
            passThreshold={settings.passThreshold}
            onRecordAnswer={handleRecordAnswer}
            onToggleBookmark={handleToggleBookmark}
            onSaveAttempt={handleSaveAttempt}
            onExit={() => {
              setActiveQuiz(null);
              refreshData();
            }}
          />
        </main>
      </div>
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
                      setTab(id);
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
                    setTab('settings');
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
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-4">
        {tab === 'home' && (
          <HomeView
            lang={lang}
            profile={profile}
            onChangeProfile={handleChangeProfile}
            questions={questions}
            statsMap={statsMap}
            onStartQuiz={(cfg) => setActiveQuiz(cfg)}
            onGoToImport={() => setTab('import')}
          />
        )}
        {tab === 'bank' && (
          <QuestionBankView
            lang={lang}
            questions={questions}
            statsMap={statsMap}
            onToggleBookmark={handleToggleBookmark}
            onDataChanged={refreshData}
          />
        )}
        {tab === 'stats' && (
          <StatsView
            lang={lang}
            questions={questions}
            statsMap={statsMap}
            attempts={attempts}
            onDataChanged={refreshData}
          />
        )}
        {tab === 'starred' && (
          <StarredView
            lang={lang}
            questions={questions}
            statsMap={statsMap}
            onToggleBookmark={handleToggleBookmark}
            onStartStarredQuiz={(qs) =>
              setActiveQuiz({
                mode: 'practice',
                title: t(lang, 'practiceStarred'),
                category: 'STARRED',
                questions: qs
              })
            }
          />
        )}
        {tab === 'import' && (
          <ImportManagerView
            lang={lang}
            questions={questions}
            onDataChanged={refreshData}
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
                onClick={() => setTab(id)}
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
