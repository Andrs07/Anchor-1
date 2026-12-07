import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Home,
  BookMarked,
  BarChart3,
  Star,
  FolderUp,
  BookA,
  Moon,
  Sun,
  Anchor,
  Languages,
  Menu,
  X,
  Compass,
  Wrench,
  Layers,
  FileBadge2,
  ShieldAlert
} from 'lucide-react';
import { App as CapApp } from '@capacitor/app';
import type {
  ActiveTab,
  AppSettings,
  ExamAttempt,
  Question,
  QuestionStats,
  QuizConfig,
  ThemeMode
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

const THEME_ORDER: ThemeMode[] = ['light', 'dark', 'maritime'];
export function App() {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [tab, setTab] = useState<ActiveTab>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [statsMap, setStatsMap] = useState<Record<string, QuestionStats>>({});
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<QuizConfig | null>(null);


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
      setSettings(s);
      applyThemeToDocument(s.theme || 'maritime');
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

  const starredCount = useMemo(
    () => Object.values(statsMap).filter((s) => s.bookmarked).length,
    [statsMap]
  );

  const toggleLanguage = async () => {
    const nextLang = settings.language === 'es' ? 'en' : 'es';
    const next: AppSettings = { ...settings, language: nextLang };
    setSettings(next);
    await db.settings.put(next);
  };

  const setTheme = async (theme: ThemeMode) => {
    const next: AppSettings = { ...settings, theme, darkMode: theme !== 'light' };
    setSettings(next);
    applyThemeToDocument(theme);
    await db.settings.put(next);
  };

  const cycleTheme = async () => {
    const currentIdx = THEME_ORDER.indexOf(settings.theme || 'maritime');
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

  const lang = settings.language;
  const currentTheme: ThemeMode = settings.theme || 'maritime';

  const ThemeIcon =
    currentTheme === 'light' ? Sun : currentTheme === 'dark' ? Moon : Anchor;
  const themeLabel =
    currentTheme === 'light'
      ? t(lang, 'themeLight')
      : currentTheme === 'dark'
        ? t(lang, 'themeDark')
        : t(lang, 'themeMaritime');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-hidden">
      {/* Top Bar: lowered comfortably below status bar, centered title, left menu, right EN/ES + Theme */}
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 pb-3.5 safe-top">
        <div className="max-w-3xl mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* Left: Menu Drawer Trigger */}
          <div className="flex items-center justify-start">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label={t(lang, 'menuTitle')}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Center: App Title */}
          <div className="text-center">
            <span className="font-black text-lg tracking-tight text-slate-900 dark:text-white">
              Anchor
            </span>
          </div>

          {/* Right: EN/ES + Theme Mode */}
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              <Languages className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {lang === 'es' ? 'ES' : 'EN'}
            </button>
            <button
              onClick={cycleTheme}
              title={`${t(lang, 'themeLabel')}: ${themeLabel}`}
              aria-label={themeLabel}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              <ThemeIcon className="w-4 h-4 text-blue-600 dark:text-amber-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Left Slide-Over Drawer Menu (contains Cargar Docs + Quick Links + Theme Selector) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[82vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col safe-top safe-bottom">
            <div className="px-5 pb-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="./icon.png"
                  alt="Anchor"
                  className="w-9 h-9 rounded-lg object-cover shadow-sm"
                />
                <div>
                  <div className="font-black text-base leading-tight">Anchor</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t(lang, 'offlineBadge')}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {/* Primary Drawer Feature: Cargar Docs */}
              <button
                onClick={() => {
                  setTab('import');
                  setDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-bold transition ${
                  tab === 'import'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50'
                }`}
              >
                <FolderUp className="w-5 h-5" />
                <span>{t(lang, 'navImport')}</span>
              </button>

              {/* Emergency Action Cards */}
              <button
                onClick={() => {
                  setTab('emergency');
                  setDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-bold transition ${
                  tab === 'emergency'
                    ? 'bg-red-600 text-white'
                    : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/40'
                }`}
              >
                <ShieldAlert className="w-5 h-5" />
                <span>{t(lang, 'navEmergency')}</span>
              </button>

              {/* Officer Certificates */}
              <button
                onClick={() => {
                  setTab('certs');
                  setDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-bold transition ${
                  tab === 'certs'
                    ? 'bg-teal-600 text-white'
                    : 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/40'
                }`}
              >
                <FileBadge2 className="w-5 h-5" />
                <span>{t(lang, 'navCerts')}</span>
              </button>

              {/* Study Flashcards */}
              <button
                onClick={() => {
                  setTab('flashcards');
                  setDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-bold transition ${
                  tab === 'flashcards'
                    ? 'bg-purple-600 text-white'
                    : 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40'
                }`}
              >
                <Layers className="w-5 h-5" />
                <span>{t(lang, 'navFlashcards')}</span>
              </button>

              {/* Onboard Tools */}
              <button
                onClick={() => {
                  setTab('tools');
                  setDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-bold transition ${
                  tab === 'tools'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40'
                }`}
              >
                <Wrench className="w-5 h-5" />
                <span>{t(lang, 'navTools')}</span>
              </button>

              {/* Quick Reference Guide */}
              <button
                onClick={() => {
                  setTab('guide');
                  setDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-bold transition ${
                  tab === 'guide'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                }`}
              >
                <Compass className="w-5 h-5" />
                <span>{t(lang, 'navGuide')}</span>
              </button>

              {/* Maritime Glossary */}
              <button
                onClick={() => {
                  setTab('glossary');
                  setDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-bold transition ${
                  tab === 'glossary'
                    ? 'bg-cyan-600 text-white'
                    : 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-100 dark:hover:bg-cyan-900/40'
                }`}
              >
                <BookA className="w-5 h-5" />
                <span>{t(lang, 'navGlossary')}</span>
              </button>

              <div className="pt-2 pb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t(lang, 'menuTitle')}
              </div>

              {(
                [
                  { id: 'home', icon: Home, label: t(lang, 'navHome') },
                  { id: 'bank', icon: BookMarked, label: t(lang, 'navBank') },
                  { id: 'stats', icon: BarChart3, label: t(lang, 'navStats') },
                  { id: 'starred', icon: Star, label: `${t(lang, 'navStarred')} (${starredCount})` }
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setTab(item.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition ${
                      active
                        ? 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {/* Theme Picker inside Drawer */}
              <div className="pt-4 mt-3 border-t border-slate-200 dark:border-slate-800 px-2 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t(lang, 'themeLabel')}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'light', icon: Sun, label: t(lang, 'themeLight') },
                      { id: 'dark', icon: Moon, label: t(lang, 'themeDark') },
                      { id: 'maritime', icon: Anchor, label: t(lang, 'themeMaritime') }
                    ] as const
                  ).map((th) => {
                    const Icon = th.icon;
                    const selected = currentTheme === th.id;
                    return (
                      <button
                        key={th.id}
                        onClick={() => setTheme(th.id)}
                        className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg border text-[11px] font-bold transition ${
                          selected
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{th.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Active Page */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-5">
        {tab === 'home' && (
          <HomeView
            lang={lang}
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
        {tab === 'tools' && <ToolsView lang={lang} />}
        {tab === 'flashcards' && <FlashcardsView lang={lang} questions={questions} />}
        {tab === 'certs' && <CertificatesView lang={lang} />}
        {tab === 'emergency' && <EmergencyGuideView lang={lang} />}
      </main>

      {/* Bottom Navigation: Inicio | Banco | Estadísticas | Destacadas (bottom-right) */}
      <nav className="fixed bottom-0 inset-x-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 safe-bottom">
        <div className="max-w-3xl mx-auto grid grid-cols-4">
          {(
            [
              { id: 'home', icon: Home, label: t(lang, 'navHome') },
              { id: 'bank', icon: BookMarked, label: t(lang, 'navBank') },
              { id: 'stats', icon: BarChart3, label: t(lang, 'navStats') },
              { id: 'starred', icon: Star, label: t(lang, 'navStarred') }
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateToTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-2.5 gap-1 text-[11px] font-bold transition ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 ${
                      item.id === 'starred' && active ? 'fill-current' : ''
                    }`}
                  />
                  {item.id === 'starred' && starredCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center">
                      {starredCount}
                    </span>
                  )}
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
