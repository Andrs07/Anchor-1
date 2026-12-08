import React from 'react';
import {
  Settings,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  RotateCcw,
  Moon,
  Ship,
  Anchor,
  Compass
} from 'lucide-react';
import type { Language, ThemeMode, UserProfile } from '../types';
import { t } from '../i18n/translations';
import {
  DEFAULT_NAV_LAYOUT,
  type NavItemId,
  type NavLayout
} from '../utils/navigation';

interface SettingsViewProps {
  lang: Language;
  profile: UserProfile;
  onChangeProfile: (p: UserProfile) => void;
  layout: NavLayout;
  onChangeLayout: (next: NavLayout) => void;
  currentTheme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  getNavLabel: (id: NavItemId) => string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  lang,
  profile,
  onChangeProfile,
  layout,
  onChangeLayout,
  currentTheme,
  onChangeTheme,
  getNavLabel
}) => {
  const moveInList = (zone: 'bottom' | 'drawer', idx: number, dir: -1 | 1) => {
    const list = [...layout[zone]];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    onChangeLayout({ ...layout, [zone]: list });
  };

  const moveToDrawer = (idx: number) => {
    if (layout.bottom.length <= 1) return;
    const nextBottom = [...layout.bottom];
    const [item] = nextBottom.splice(idx, 1);
    const nextDrawer = [item, ...layout.drawer];
    onChangeLayout({ bottom: nextBottom, drawer: nextDrawer });
  };

  const moveToBottom = (idx: number) => {
    const nextDrawer = [...layout.drawer];
    const [item] = nextDrawer.splice(idx, 1);
    const nextBottom = [...layout.bottom];
    if (nextBottom.length >= 4) {
      const displaced = nextBottom.pop()!;
      nextDrawer.splice(idx, 0, displaced);
    }
    nextBottom.push(item);
    onChangeLayout({ bottom: nextBottom, drawer: nextDrawer });
  };

  const applyQuickPreset = (preset: NavItemId[]) => {
    const chosen = preset.slice(0, 4);
    const chosenSet = new Set<NavItemId>(chosen);
    const remaining: NavItemId[] = [];
    for (const id of [...layout.bottom, ...layout.drawer]) {
      if (!chosenSet.has(id) && !remaining.includes(id)) {
        remaining.push(id);
      }
    }
    onChangeLayout({ bottom: chosen, drawer: remaining });
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold truncate">{t(lang, 'settingsTitle')}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              {t(lang, 'settingsSubtitle')}
            </p>
          </div>
        </div>
        <button
          onClick={() => onChangeLayout(DEFAULT_NAV_LAYOUT)}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:text-blue-400 shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === 'es' ? 'Restaurar' : 'Reset'}</span>
        </button>
      </div>

      {/* Department Profile Quick Switch */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          {lang === 'es' ? 'Perfil Operativo' : 'Department Profile'}
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onChangeProfile('deck')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
              profile === 'deck'
                ? 'bg-cyan-500 text-slate-950 border-cyan-500 shadow-sm'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300'
            }`}
          >
            <Anchor className="w-4 h-4 shrink-0" />
            <span>{lang === 'es' ? 'Cubierta' : 'Deck'}</span>
          </button>
          <button
            onClick={() => onChangeProfile('engine')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
              profile === 'engine'
                ? 'bg-cyan-500 text-slate-950 border-cyan-500 shadow-sm'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>{lang === 'es' ? 'Máquinas' : 'Engine'}</span>
          </button>
        </div>
      </div>

      {/* Theme Selector (Dark & Maritime only) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          {t(lang, 'themeLabel')}
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: 'dark', icon: Moon, label: t(lang, 'themeDark') },
              { id: 'maritime', icon: Ship, label: t(lang, 'themeMaritime') }
            ] as const
          ).map((th) => {
            const Icon = th.icon;
            const active = currentTheme === th.id;
            return (
              <button
                key={th.id}
                onClick={() => onChangeTheme(th.id)}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{th.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Presets for Bottom Navigation */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          {lang === 'es' ? 'Accesos Rápidos Sugeridos' : 'Quick Bar Presets'}
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => applyQuickPreset(['home', 'tools', 'emergency', 'glossary'])}
            className="py-2 px-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-blue-600/20 border border-slate-200 dark:border-slate-700 text-left truncate"
          >
            {lang === 'es' ? 'Guardia y Maniobra' : 'Watch & Ops'}
          </button>
          <button
            onClick={() => applyQuickPreset(['home', 'bank', 'stats', 'starred'])}
            className="py-2 px-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-blue-600/20 border border-slate-200 dark:border-slate-700 text-left truncate"
          >
            {lang === 'es' ? 'Estudio y Examen' : 'Study & Exams'}
          </button>
        </div>
      </div>

      {/* Bottom Navigation Bar Customization */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div>
          <h3 className="font-extrabold text-sm">
            {lang === 'es' ? 'Barra de Navegación Inferior (máx. 4)' : 'Bottom Navigation Bar (max 4)'}
          </h3>
          <p className="text-[11px] text-slate-400">
            {lang === 'es'
              ? 'Ordena tus accesos rápidos principales o muévelos al menú lateral izquierdo.'
              : 'Reorder your main shortcuts or move them to the left side menu.'}
          </p>
        </div>

        <div className="space-y-2">
          {layout.bottom.map((id, idx) => (
            <div
              key={id}
              className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="text-xs sm:text-sm font-bold truncate">{getNavLabel(id)}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => moveInList('bottom', idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 disabled:opacity-30"
                  title="Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveInList('bottom', idx, 1)}
                  disabled={idx === layout.bottom.length - 1}
                  className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 disabled:opacity-30"
                  title="Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveToDrawer(idx)}
                  disabled={layout.bottom.length <= 1}
                  className="px-2 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-[11px] font-bold disabled:opacity-30"
                >
                  {lang === 'es' ? 'Al menú' : 'To menu'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Left Drawer Customization */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div>
          <h3 className="font-extrabold text-sm">
            {lang === 'es' ? 'Menú Desplegable Izquierdo' : 'Left Side Menu'}
          </h3>
          <p className="text-[11px] text-slate-400">
            {lang === 'es'
              ? 'Ordena las opciones del menú lateral o pásalas a la barra inferior (si ya hay 4, sustituye la última).'
              : 'Reorder side menu items or promote them to the bottom bar (swaps with the 4th item if full).'}
          </p>
        </div>

        <div className="space-y-2">
          {layout.drawer.map((id, idx) => (
            <div
              key={id}
              className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
            >
              <span className="text-xs sm:text-sm font-bold truncate">{getNavLabel(id)}</span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => moveInList('drawer', idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 disabled:opacity-30"
                  title="Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveInList('drawer', idx, 1)}
                  disabled={idx === layout.drawer.length - 1}
                  className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 disabled:opacity-30"
                  title="Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveToBottom(idx)}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-blue-600 text-white text-[11px] font-bold"
                >
                  <ArrowUpDown className="w-3 h-3" />
                  <span>{lang === 'es' ? 'Barra' : 'Bar'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
