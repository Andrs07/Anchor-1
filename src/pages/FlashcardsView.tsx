import React, { useMemo, useState } from 'react';
import {
  Layers,
  Shuffle,
  Volume2,
  RotateCw,
  CheckCircle2,
  RotateCcw,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import type { GlossaryTerm, Language, Question } from '../types';
import { t } from '../i18n/translations';
import glossaryData from '../data/glossaryTerms.json';
import { speakText } from '../utils/speech';

interface FlashcardsViewProps {
  lang: Language;
  questions: Question[];
}

interface FlashcardItem {
  id: string;
  tag: string;
  frontEn: string;
  frontEs: string;
  backEn: string;
  backEs: string;
  extra?: string;
  image?: string;
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({ lang, questions }) => {
  const [deckType, setDeckType] = useState<'glossary' | 'questions'>('glossary');
  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [index, setIndex] = useState<number>(0);
  const [flipped, setFlipped] = useState<boolean>(false);
  const [knownIds, setKnownIds] = useState<Record<string, boolean>>({});

  const glossaryTerms = glossaryData as GlossaryTerm[];

  const categories = useMemo(() => {
    if (deckType === 'glossary') {
      return ['ALL', ...Array.from(new Set(glossaryTerms.map((g) => g.category))).sort()];
    }
    return ['ALL', ...Array.from(new Set(questions.map((q) => q.category))).sort()];
  }, [deckType, glossaryTerms, questions]);

  const cards = useMemo<FlashcardItem[]>(() => {
    let list: FlashcardItem[] = [];
    if (deckType === 'glossary') {
      list = glossaryTerms
        .filter((g) => selectedCat === 'ALL' || g.category === selectedCat)
        .map((g) => ({
          id: g.id,
          tag: g.abbr ? `${g.category} · ${g.abbr}` : g.category,
          frontEn: g.en,
          frontEs: g.es,
          backEn: g.definition.en,
          backEs: g.definition.es,
          extra: g.tip ? g.tip[lang] : undefined
        }));
    } else {
      list = questions
        .filter((q) => selectedCat === 'ALL' || q.category === selectedCat)
        .map((q) => {
          const correct = q.options[q.correctIndex] || { en: '', es: '' };
          return {
            id: q.id,
            tag: `${q.category} · #${q.id}`,
            frontEn: q.text.en,
            frontEs: q.text.es?.trim() ? q.text.es : q.text.en,
            backEn: correct.en,
            backEs: correct.es?.trim() ? correct.es : correct.en,
            extra: (lang === 'es' ? q.explanation.es : q.explanation.en) || q.reference || undefined,
            image: q.image
          };
        });
    }
    return shuffleSeed > 0 ? shuffleArr(list) : list;
  }, [deckType, selectedCat, glossaryTerms, questions, lang, shuffleSeed]);

  const safeIndex = cards.length > 0 ? Math.min(index, cards.length - 1) : 0;
  const current = cards[safeIndex];
  const knownCount = cards.filter((c) => knownIds[c.id]).length;

  const switchDeck = (nextDeck: 'glossary' | 'questions') => {
    setDeckType(nextDeck);
    setSelectedCat('ALL');
    setIndex(0);
    setFlipped(false);
  };

  const handleNext = () => {
    if (cards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i + 1) % cards.length);
  };

  const handlePrev = () => {
    if (cards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i - 1 + cards.length) % cards.length);
  };

  const toggleKnown = () => {
    if (!current) return;
    setKnownIds((prev) => ({ ...prev, [current.id]: !prev[current.id] }));
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header & Controls */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold">{t(lang, 'flashcardsTitle')}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t(lang, 'flashcardsSubtitle')}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
            {knownCount}/{cards.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => switchDeck('glossary')}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
              deckType === 'glossary'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {lang === 'es' ? 'Glosario y Siglas' : 'Glossary & Terms'}
          </button>
          <button
            onClick={() => switchDeck('questions')}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
              deckType === 'questions'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {lang === 'es' ? 'Banco de Preguntas' : 'Question Bank'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedCat}
            onChange={(e) => {
              setSelectedCat(e.target.value);
              setIndex(0);
              setFlipped(false);
            }}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-bold"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? t(lang, 'allCategories') : c}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              setShuffleSeed((s) => s + 1);
              setIndex(0);
              setFlipped(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{lang === 'es' ? 'Mezclar' : 'Shuffle'}</span>
          </button>
        </div>
      </div>

      {/* Flashcard */}
      {current ? (
        <div className="space-y-3">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 shadow-md overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
                {current.tag} · {safeIndex + 1}/{cards.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakText(current.frontEn, 'en');
                  }}
                  title={lang === 'es' ? 'Escuchar en inglés' : 'Listen in English'}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>EN</span>
                </button>
                <button
                  onClick={toggleKnown}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                    knownIds[current.id]
                      ? 'bg-emerald-100 border-emerald-400 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{knownIds[current.id] ? (lang === 'es' ? 'Dominada' : 'Known') : (lang === 'es' ? 'Marcar' : 'Mark')}</span>
                </button>
              </div>
            </div>

            <button
              onClick={() => setFlipped((f) => !f)}
              className="w-full text-left p-6 min-h-[240px] flex flex-col justify-between gap-4 focus:outline-none"
            >
              {!flipped ? (
                <div className="space-y-3">
                  <span className="inline-block text-[10px] font-black uppercase tracking-widest text-slate-400">
                    {lang === 'es' ? 'Frente · Toca para voltear' : 'Front · Tap to flip'}
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                    {lang === 'es' ? current.frontEs : current.frontEn}
                  </h3>
                  {current.frontEs !== current.frontEn && (
                    <p className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
                      {lang === 'es' ? `EN: ${current.frontEn}` : `ES: ${current.frontEs}`}
                    </p>
                  )}
                  {current.image && (
                    <img
                      src={current.image}
                      alt="Visual"
                      className="max-h-36 rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-1.5 object-contain"
                    />
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <span className="inline-block text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                    {lang === 'es' ? 'Respuesta / Definición' : 'Answer / Definition'}
                  </span>
                  <p className="text-base sm:text-lg font-bold text-emerald-800 dark:text-emerald-200 leading-snug">
                    {lang === 'es' ? current.backEs : current.backEn}
                  </p>
                  {current.extra && (
                    <div className="text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 leading-relaxed">
                      {current.extra}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-400 pt-2">
                <RotateCw className="w-3.5 h-3.5" />
                <span>{flipped ? (lang === 'es' ? 'Ver frente' : 'Show front') : (lang === 'es' ? 'Voltear tarjeta' : 'Flip card')}</span>
              </div>
            </button>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={handlePrev}
              className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              {t(lang, 'previous')}
            </button>
            <button
              onClick={() => setKnownIds({})}
              className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {lang === 'es' ? 'Reiniciar' : 'Reset'}
            </button>
            <button
              onClick={handleNext}
              className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-sm"
            >
              {t(lang, 'next')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          {lang === 'es' ? 'No hay tarjetas en esta categoría.' : 'No cards in this category.'}
        </div>
      )}
    </div>
  );
};
