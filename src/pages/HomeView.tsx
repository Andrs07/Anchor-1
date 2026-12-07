import React, { useMemo, useState } from 'react';
import {
  Anchor,
  BookOpen,
  Clock,
  AlertTriangle,
  Play,
  SlidersHorizontal,
  ShieldCheck,
  ChevronRight,
  Award
} from 'lucide-react';
import type { Language, Question, QuestionStats, QuizConfig } from '../types';
import { t } from '../i18n/translations';
import { getCategorySubtitle, isCesTestCategory } from '../utils/categories';

type UserProfile = 'all' | 'deck' | 'engine';
const DECK_PRIORITY = ['COLREGS', 'IALA', 'ICS', 'SMCP', 'LSA', 'SOLAS', 'MARPOL', 'OMI', 'FFS', 'ES'];
const ENGINE_PRIORITY = ['MACHINERY', 'ES', 'FFS', 'MARPOL', 'SOLAS', 'LSA', 'OMI', 'SMCP', 'COLREGS', 'IALA', 'ICS'];

interface HomeViewProps {
  lang: Language;
  questions: Question[];
  statsMap: Record<string, QuestionStats>;
  onStartQuiz: (config: QuizConfig) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const HomeView: React.FC<HomeViewProps> = ({
  lang,
  questions,
  statsMap,
  onStartQuiz
}) => {
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('anchor_profile_v1');
      if (saved === 'deck' || saved === 'engine' || saved === 'all') return saved;
    } catch { /* ignore */ }
    return 'all';
  });
  const [selectedCat, setSelectedCat] = useState<string>('ALL');

  const changeProfile = (p: UserProfile) => {
    setProfile(p);
    try {
      localStorage.setItem('anchor_profile_v1', p);
    } catch { /* ignore */ }
  };
  const [customCount, setCustomCount] = useState<number>(40);
  const [customMinutes, setCustomMinutes] = useState<number>(30);
  const [showCustomExam, setShowCustomExam] = useState(false);

  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const q of questions) {
      counts[q.category] = (counts[q.category] || 0) + 1;
    }
    const entries = Object.entries(counts);
    if (profile === 'deck') {
      return entries.sort((a, b) => {
        const ia = DECK_PRIORITY.indexOf(a[0]);
        const ib = DECK_PRIORITY.indexOf(b[0]);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
    }
    if (profile === 'engine') {
      return entries.sort((a, b) => {
        const ia = ENGINE_PRIORITY.indexOf(a[0]);
        const ib = ENGINE_PRIORITY.indexOf(b[0]);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
    }
    return entries.sort((a, b) => b[1] - a[1]);
  }, [questions, profile]);

  const cesCategories = useMemo(
    () => categories.filter(([cat]) => isCesTestCategory(cat)),
    [categories]
  );

  const otherCategories = useMemo(
    () => categories.filter(([cat]) => !isCesTestCategory(cat)),
    [categories]
  );

  const cesTotalCount = useMemo(
    () => cesCategories.reduce((sum, [, count]) => sum + count, 0),
    [cesCategories]
  );

  const wrongQuestions = useMemo(
    () => questions.filter((q) => statsMap[q.id]?.isWrongPending),
    [questions, statsMap]
  );

  const getPool = (cat: string) => {
    if (cat === 'ALL') return questions;
    if (cat === 'CES_TEST') return questions.filter((q) => isCesTestCategory(q.category));
    return questions.filter((q) => q.category === cat);
  };

  const launchPractice = (cat: string, startIdx?: number, endIdx?: number) => {
    const pool = getPool(cat);
    const slice =
      startIdx !== undefined && endIdx !== undefined ? pool.slice(startIdx, endIdx) : pool;
    if (slice.length === 0) return;
    const baseLabel =
      cat === 'ALL'
        ? t(lang, 'allCategories')
        : cat === 'CES_TEST'
          ? 'CES-TEST'
          : isCesTestCategory(cat)
            ? `CES-TEST · ${cat}`
            : cat;
    const label =
      startIdx !== undefined
        ? `${baseLabel} (${startIdx + 1}–${Math.min(endIdx!, pool.length)})`
        : baseLabel;
    onStartQuiz({
      mode: 'practice',
      title: `${t(lang, 'practiceMode')} · ${label}`,
      category: cat,
      questions: slice
    });
  };

  const launchExam = (cat: string, count: number, minutes: number) => {
    const pool = getPool(cat);
    const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
    if (picked.length === 0) return;
    const label =
      cat === 'ALL'
        ? t(lang, 'allCategories')
        : cat === 'CES_TEST'
          ? 'CES-TEST'
          : isCesTestCategory(cat)
            ? `CES-TEST · ${cat}`
            : cat;
    onStartQuiz({
      mode: 'exam',
      title: `${t(lang, 'examMode')} · ${label}`,
      category: cat,
      questions: picked,
      durationSec: minutes * 60
    });
  };

  const renderCategoryCard = (cat: string, count: number, highlighted: boolean) => {
    const blocks = Math.ceil(count / 30);
    const subtitle = getCategorySubtitle(cat, lang);

    return (
      <div
        key={cat}
        className={`rounded-2xl p-4 space-y-3 transition ${
          highlighted
            ? 'border-2 border-amber-400/70 dark:border-amber-500/50 bg-gradient-to-br from-amber-50/80 via-white to-blue-50/40 dark:from-amber-950/25 dark:via-slate-900 dark:to-blue-950/30 shadow-sm'
            : 'border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              {highlighted && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black tracking-wide uppercase shadow-sm">
                  <Award className="w-3 h-3" />
                  CES-TEST
                </span>
              )}
              <span className="font-extrabold text-sm text-slate-900 dark:text-white">{cat}</span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                · {count} {t(lang, 'questionsCount')}
              </span>
            </div>
            {subtitle && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
            )}
          </div>
          <button
            onClick={() => launchPractice(cat)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              highlighted
                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {t(lang, 'fullCategory')}
          </button>
        </div>

        {blocks > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: blocks }).map((_, idx) => {
              const s = idx * 30;
              const e = Math.min((idx + 1) * 30, count);
              return (
                <button
                  key={idx}
                  onClick={() => launchPractice(cat, s, e)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                    highlighted
                      ? 'bg-white dark:bg-slate-900 border-amber-300/80 dark:border-amber-700/60 hover:border-amber-500 hover:text-amber-700 dark:hover:text-amber-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:text-blue-600'
                  }`}
                >
                  {s + 1}–{e}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-6 shadow-lg border border-blue-900/40">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
              <Anchor className="w-6 h-6 text-cyan-300" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{t(lang, 'appTitle')}</h1>
              <p className="text-xs text-blue-200/80">{t(lang, 'appSubtitle')}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t(lang, 'offlineBadge')}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-5">
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
            <div className="text-2xl font-bold">{questions.length}</div>
            <div className="text-[11px] text-slate-300 uppercase tracking-wider">
              {t(lang, 'questionsCount')}
            </div>
          </div>
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
            <div className="text-2xl font-bold">{categories.length}</div>
            <div className="text-[11px] text-slate-300 uppercase tracking-wider">
              {t(lang, 'categoryLabel')}s
            </div>
          </div>
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
            <div className="text-2xl font-bold text-amber-300">{wrongQuestions.length}</div>
            <div className="text-[11px] text-slate-300 uppercase tracking-wider">
              {t(lang, 'pendingMistakes')}
            </div>
          </div>
        </div>
  
        {/* Profile Selector (Cadete / Cubierta / Máquinas) */}
        <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-200/80">
            {lang === 'es' ? 'Perfil:' : 'Profile:'}
          </span>
          <div className="inline-flex rounded-xl bg-white/10 p-0.5 gap-0.5">
            {(
              [
                { id: 'all', es: 'Cadete', en: 'Cadet' },
                { id: 'deck', es: 'Cubierta', en: 'Deck' },
                { id: 'engine', es: 'Máquinas', en: 'Engine' }
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                onClick={() => changeProfile(p.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  profile === p.id
                    ? 'bg-cyan-400 text-slate-950 shadow-sm'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                {p[lang]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Wrong Questions Quick Card */}
      <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 p-4 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-amber-100 text-sm">
              {t(lang, 'wrongBank')} ({wrongQuestions.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-amber-200/70 mt-0.5">
              {wrongQuestions.length > 0
                ? lang === 'es'
                  ? 'Repasa tus fallos hasta responderlos bien 2 veces seguidas.'
                  : 'Review missed questions until answered right twice in a row.'
                : t(lang, 'wrongBankEmpty')}
            </p>
          </div>
        </div>
        {wrongQuestions.length > 0 && (
          <button
            onClick={() =>
              onStartQuiz({
                mode: 'practice',
                title: t(lang, 'wrongBank'),
                category: 'WRONG_BANK',
                questions: shuffle(wrongQuestions)
              })
            }
            className="shrink-0 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition"
          >
            {t(lang, 'reviewWrongBtn')}
          </button>
        )}
      </div>

      {/* Exam Simulator Section */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base">{t(lang, 'examMode')}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'examDesc')}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => launchExam('CES_TEST', 75, 60)}
            className="flex items-center justify-between p-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition"
          >
            <span className="flex items-center gap-2">
              <Play className="w-4 h-4 fill-current" />
              {t(lang, 'startOfficialExam')}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowCustomExam((v) => !v)}
            className="flex items-center justify-between p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm transition"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" />
              {t(lang, 'customExam')}
            </span>
            <ChevronRight className={`w-4 h-4 transition-transform ${showCustomExam ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {showCustomExam && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t(lang, 'categoryLabel')}
                </label>
                <select
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value="ALL">{t(lang, 'allCategories')} ({questions.length})</option>
                  {cesTotalCount > 0 && (
                    <option value="CES_TEST">
                      ★ {t(lang, 'cesTestAllOption')} ({cesTotalCount})
                    </option>
                  )}
                  {categories.map(([cat, count]) => (
                    <option key={cat} value={cat}>
                      {isCesTestCategory(cat) ? `CES-TEST · ${cat}` : cat} ({count})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t(lang, 'countLabel')}
                </label>
                <input
                  type="number"
                  min={5}
                  max={200}
                  value={customCount}
                  onChange={(e) => setCustomCount(Math.max(5, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t(lang, 'durationLabel')}
                </label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(Math.max(5, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button
              onClick={() => launchExam(selectedCat, customCount, customMinutes)}
              className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white font-bold text-sm hover:opacity-90 transition"
            >
              {t(lang, 'startExam')}
            </button>
          </div>
        )}
      </section>

      {/* Practice Mode by Category & Blocks */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-base">{t(lang, 'practiceMode')}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'practiceDesc')}</p>
          </div>
        </div>

        {/* Highlighted CES-TEST Group (ES, FFS, LSA) */}
        {cesCategories.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[11px] font-black tracking-wider uppercase">
                    <Award className="w-3.5 h-3.5" />
                    CES-TEST
                  </span>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {t(lang, 'cesTestSectionTitle')}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t(lang, 'cesTestSectionDesc')} ({cesTotalCount} {t(lang, 'questionsCount')})
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {cesCategories.map(([cat, count]) => renderCategoryCard(cat, count, true))}
            </div>
          </div>
        )}

        {/* Other Modules (SOLAS, MARPOL, SMCP, OMI, etc.) */}
        {otherCategories.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t(lang, 'otherModulesTitle')}
            </h3>
            <div className="space-y-3">
              {otherCategories.map(([cat, count]) => renderCategoryCard(cat, count, false))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
