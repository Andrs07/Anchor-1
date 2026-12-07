import React, { useState } from 'react';
import { ShieldAlert, LifeBuoy, Wind, Droplets, Compass } from 'lucide-react';
import type { Language } from '../types';
import { t } from '../i18n/translations';

interface EmergencyGuideViewProps {
  lang: Language;
}

type EmergTab = 'mob' | 'enclosed' | 'sopep' | 'steering';

export const EmergencyGuideView: React.FC<EmergencyGuideViewProps> = ({ lang }) => {
  const [tab, setTab] = useState<EmergTab>('mob');

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/60 p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold">{t(lang, 'emergTitle')}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(lang, 'emergSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              { id: 'mob', icon: LifeBuoy, label: 'MOB' },
              { id: 'enclosed', icon: Wind, label: lang === 'es' ? 'Confinados' : 'Enclosed' },
              { id: 'sopep', icon: Droplets, label: 'SOPEP' },
              { id: 'steering', icon: Compass, label: lang === 'es' ? 'Gobierno' : 'Steering' }
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl text-[11px] font-bold border transition ${
                  active
                    ? 'bg-red-600 text-white border-red-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: MOB (Man Overboard) */}
      {tab === 'mob' && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <h3 className="font-extrabold text-sm text-red-600 dark:text-red-400">
              {lang === 'es' ? 'Acciones Inmediatas · Hombre al Agua (MOB)' : 'Immediate Actions · Man Overboard (MOB)'}
            </h3>
            <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              <li>{lang === 'es' ? 'Lanzar aro salvavidas con luz y humo (banda de caída) y pulsar botón MOB en GPS/ECDIS.' : 'Release lifebuoy with light & smoke on side of fall and press MOB on GPS/ECDIS.'}</li>
              <li>{lang === 'es' ? 'Meter toda la caña hacia la banda donde cayó la persona (aparta la hélice).' : 'Put rudder hard over toward the side the person fell (swings stern/propeller away).'}</li>
              <li>{lang === 'es' ? 'Designar un vigía exclusivo que no pierda de vista al náufrago e informar al Capitán.' : 'Post a dedicated lookout keeping continuous sight of casualty and call the Master.'}</li>
              <li>{lang === 'es' ? 'Emitir 3 pitadas largas (letra O — Oscar), izar bandera O y alistar bote de rescate.' : 'Sound 3 prolonged blasts (Oscar), hoist flag O, and prepare rescue boat.'}</li>
            </ol>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <h3 className="font-extrabold text-sm">
              {lang === 'es' ? 'Maniobras de Retorno (Curvas MOB)' : 'MOB Recovery Manoeuvres'}
            </h3>
            <img
              src="./images/svg/mob_turns.svg"
              alt="MOB Turns"
              className="w-full max-h-44 object-contain rounded-xl bg-slate-950"
            />
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <strong className="text-sky-600 dark:text-sky-400">Williamson:</strong>{' '}
                {lang === 'es'
                  ? 'Ideal con baja visibilidad o de noche. Caña a la banda de caída; al caer 60° cambiar toda la caña a la banda opuesta hasta rumbo recíproco (180°).'
                  : 'Best in reduced visibility or night. Hard over to side of fall; at 60° off course, hard over opposite until reciprocal heading (180°).'}
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <strong className="text-emerald-600 dark:text-emerald-400">Anderson (Single Turn):</strong>{' '}
                {lang === 'es'
                  ? 'La más rápida cuando la caída se ve de inmediato y hay buena visibilidad. Caña toda a la banda de caída hasta girar 250°, luego a la vía y parar máquina.'
                  : 'Fastest for immediate action in good visibility. Hard over to side of fall through 250°, then midships and stop engines.'}
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <strong className="text-orange-600 dark:text-orange-400">Scharnow:</strong>{' '}
                {lang === 'es'
                  ? 'Cuando se nota la ausencia tiempo después (no sirve para acción inmediata). Caña toda a una banda hasta 240°, luego opuesta hasta rumbo recíproco.'
                  : 'Used when person is reported missing later (not for immediate action). Hard over through 240°, then opposite to reciprocal track.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ENCLOSED SPACE ENTRY */}
      {tab === 'enclosed' && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <h3 className="font-extrabold text-sm text-amber-600 dark:text-amber-400">
              {lang === 'es' ? 'Límites Seguros de Atmósfera (IMO Res. A.1050(27))' : 'Safe Atmosphere Limits (IMO Res. A.1050(27))'}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">Oxígeno (O₂)</div>
                <div className="text-lg font-black font-mono">20.9% vol</div>
                <div className="text-[10px] text-slate-500">{lang === 'es' ? 'Nunca entrar si < 20.8%' : 'Never enter if < 20.8%'}</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800">
                <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">Gases Inflamables</div>
                <div className="text-lg font-black font-mono">&lt; 1% LEL</div>
                <div className="text-[10px] text-slate-500">{lang === 'es' ? 'Límite inferior explosividad' : 'Lower Explosive Limit'}</div>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                <div className="text-[11px] font-bold text-blue-700 dark:text-blue-300">CO (Monóxido)</div>
                <div className="text-lg font-black font-mono">&lt; 25 ppm</div>
                <div className="text-[10px] text-slate-500">TWA / TLV (&lt; 50% OEL)</div>
              </div>
              <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
                <div className="text-[11px] font-bold text-purple-700 dark:text-purple-300">H₂S (Sulfhídrico)</div>
                <div className="text-lg font-black font-mono">&lt; 5 ppm</div>
                <div className="text-[10px] text-slate-500">{lang === 'es' ? 'Altamente tóxico' : 'Highly toxic'}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2">
            <h4 className="font-extrabold text-sm">
              {lang === 'es' ? 'Protocolo Obligatorio antes de Entrar' : 'Mandatory Pre-Entry Protocol'}
            </h4>
            <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              <li>{lang === 'es' ? 'Aislar tuberías, válvulas y energía (Lock-out / Tag-out) y ventilar mecánicamente.' : 'Isolate pipelines, valves & power (Lock-out / Tag-out) and ventilate mechanically.'}</li>
              <li>{lang === 'es' ? 'Detener ventilación 10 min antes de medir atmósfera con multigas calibrado en varios niveles.' : 'Stop ventilation 10 min prior to testing atmosphere with calibrated multigas meter at multiple levels.'}</li>
              <li>{lang === 'es' ? 'Emitir Permiso de Entrada firmado, mantener vigilante en boca de acceso y comunicaciones continuas.' : 'Issue signed Entry Permit, station standby attendant at entrance, and maintain continuous comms.'}</li>
              <li>{lang === 'es' ? 'Equipo de rescate (SCBA, trípode/arnés, reanimador) listo en la entrada. NUNCA entrar sin SCBA a rescatar.' : 'Rescue gear (SCBA, harness/tripod, resuscitator) ready at entrance. NEVER enter without SCBA to rescue.'}</li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB 3: SOPEP / OIL SPILL */}
      {tab === 'sopep' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
          <h3 className="font-extrabold text-sm text-orange-600 dark:text-orange-400">
            {lang === 'es' ? 'SOPEP · Derrame de Hidrocarburos en Cubierta o Mar' : 'SOPEP · Oil Spill on Deck or Overboard'}
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            <li>{lang === 'es' ? 'PARAR inmediatamente la transferencia o bunkering y cerrar válvulas de manifold.' : 'STOP transfer/bunkering immediately and close manifold valves.'}</li>
            <li>{lang === 'es' ? 'Dar la alarma de emergencia / avisar al Puente, Jefe de Máquinas y terminal/barcaza.' : 'Sound emergency alarm / notify Bridge, Chief Engineer, and terminal/barge.'}</li>
            <li>{lang === 'es' ? 'Verificar que todos los imbornales (scuppers) estén taponados para evitar caída al mar.' : 'Confirm all deck scuppers are plugged to prevent oil escaping overboard.'}</li>
            <li>{lang === 'es' ? 'Eliminar fuentes de ignición en la zona y contener el derrame con barreras/absorbentes del pañol SOPEP.' : 'Eliminate ignition sources and contain spill using booms/pads from SOPEP locker.'}</li>
            <li>{lang === 'es' ? 'Bombear el residuo con bomba neumática Wilden a tanque de lodos/slops (no usar dispersantes sin autorización).' : 'Recover oil with pneumatic Wilden pump to sludge/slop tank (never use dispersants without authority approval).'}</li>
            <li>{lang === 'es' ? 'Notificar a la Autoridad Portuaria / Costera (Estado Ribereño) y registrar en el Diario y ORB.' : 'Notify Port/Coastal State authorities and record all actions in Logbook & ORB.'}</li>
          </ol>
        </div>
      )}

      {/* TAB 4: EMERGENCY STEERING */}
      {tab === 'steering' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
          <h3 className="font-extrabold text-sm text-blue-600 dark:text-cyan-300">
            {lang === 'es' ? 'Fallo de Gobierno (Emergency Steering · SOLAS V/26)' : 'Steering Gear Failure (SOLAS V/26)'}
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            <li>{lang === 'es' ? 'Cambiar de Piloto Automático a Manual (NFU / Tiller) y encender la segunda bomba del servomotor.' : 'Switch from Autopilot to Manual (NFU / Tiller) and start the second steering gear pump.'}</li>
            <li>{lang === 'es' ? 'Avisar al Capitán y Sala de Máquinas; reducir velocidad o parar máquina según el tráfico.' : 'Call Master & Engine Room; reduce speed or stop engine depending on traffic.'}</li>
            <li>{lang === 'es' ? 'Exhibir luces/marcas de Buque Sin Gobierno (NUC: 2 rojas verticales / 2 bolas negras) y avisar por VHF.' : 'Exhibit NUC lights/shapes (2 red vertical / 2 black balls) and broadcast VHF warning.'}</li>
            <li>{lang === 'es' ? 'Enviar personal al local del servomotor (Steering Gear Room) para gobierno local manual.' : 'Send crew to Steering Gear Room to engage local emergency steering.'}</li>
            <li>{lang === 'es' ? 'Establecer comunicación directa Puente ↔ Servomotor (teléfono autogenerado / UHF) y verificar rumbo en el repetidor de girocompás.' : 'Establish Bridge ↔ Steering Room comms (sound-powered phone / UHF) and check gyro repeater.'}</li>
          </ol>
        </div>
      )}
    </div>
  );
};
