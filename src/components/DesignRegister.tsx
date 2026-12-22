import React, { useState } from 'react';
import type { BodyLevel, CervicalFluid, CycleSymptom, DailyLog, EnergyFeel, FeltState, SleepState } from '../types';
import type { EnergyBand } from '../plan/proposal';
import { energyBandFromLog } from '../plan/dayContext';
import type { ActivitySuggestion } from '../utils/activities';

const SCALES = [
  { key: 'energy', label: 'Energía', hint: '1 muy baja · 5 muy alta' },
  { key: 'concentration', label: 'Concentración', hint: '1 poca · 5 mucha' },
  { key: 'fatigue', label: 'Cansancio', hint: '1 nada · 5 mucho' },
  { key: 'mood', label: 'Ánimo', hint: '1 muy bien · 5 muy triste' },
  { key: 'stress', label: 'Estrés', hint: '1 bajo · 5 alto' },
  { key: 'sleepQuality', label: 'Sueño', hint: '1 excelente · 5 muy malo' },
  { key: 'pain', label: 'Dolor físico', hint: '1 nada · 5 mucho' },
] as const;

const FLUIDS: Array<{ value: CervicalFluid; label: string }> = [
  { value: 'seco', label: 'Seco' },
  { value: 'pegajoso', label: 'Pegajoso' },
  { value: 'cremoso', label: 'Cremoso' },
  { value: 'clara_de_huevo', label: 'Clara de huevo' },
];

const MOODS: Array<{ value: FeltState; label: string }> = [
  { value: 'Serena', label: '🌙 Serena' },
  { value: 'Enfocada', label: '🎯 Enfocada' },
  { value: 'Radiante', label: '✨ Radiante' },
  { value: 'Reflexiva', label: '🌿 Reflexiva' },
  { value: 'Sensible', label: '💗 Sensible' },
];

const STEP_COPY = [
  'Cuenta cómo amaneciste y el ánimo de este día. Después sigue la salud.',
  'La energía que elijas mueve el número de más abajo.',
  'Toca lo que notes. Ninguno también es una respuesta.',
  'Ahora los números. En energía, 5 es mucha. En cansancio y dolor, 5 es peor.',
  'Una frase alcanza. Después puedes ver tu gráfica.',
];

const ENERGIES: Array<{ value: EnergyFeel; label: string; score: number }> = [
  { value: 'baja', label: '🔋 Baja', score: 2 },
  { value: 'estable', label: '🌿 Estable', score: 3 },
  { value: 'radiante', label: '🌟 Radiante', score: 5 },
  { value: 'inquieta', label: '🌬️ Inquieta', score: 3 },
];

const LEVELS: Array<{ value: BodyLevel; label: string }> = [
  { value: 'ninguno', label: 'Ninguno' },
  { value: 'leve', label: 'Leve' },
  { value: 'medio', label: 'Medio' },
];

const BODY: Array<{ key: 'headache' | 'bloating' | 'breastSensitivity' | 'pelvicCramps'; label: string; code: CycleSymptom }> = [
  { key: 'headache', label: 'Dolor de cabeza', code: 'dolor_cabeza' },
  { key: 'bloating', label: 'Retención / hinchazón', code: 'hinchazon' },
  { key: 'breastSensitivity', label: 'Sensibilidad mamaria', code: 'sensibilidad_mamaria' },
  { key: 'pelvicCramps', label: 'Cólicos pélvicos', code: 'colicos' },
];

const SYMPTOMS: Array<{ label: string; code?: CycleSymptom }> = [
  { label: 'Antojos', code: 'antojos' },
  { label: 'Irritabilidad', code: 'irritabilidad' },
  { label: 'Sequedad vaginal', code: 'sequedad_vaginal' },
  { label: 'Bochornos', code: 'bochornos' },
  { label: 'Sudores nocturnos', code: 'sudores_nocturnos' },
  { label: 'Ninguno' },
];

export default function DesignRegister({
  dateStr,
  dateLabel,
  phaseLabel,
  cycleDay,
  showVasomotor = false,
  existing,
  onSave,
  onSaveAndAnalyze,
  onBack,
  suggestion,
  onSchedule,
}: {
  dateStr: string;
  dateLabel: string;
  phaseLabel: string;
  cycleDay: number;
  showVasomotor?: boolean;
  existing?: DailyLog;
  onSave: (log: DailyLog) => void;
  onSaveAndAnalyze: (log: DailyLog) => void;
  onBack?: () => void;
  suggestion?: ActivitySuggestion | null;
  onSchedule?: (title: string) => void;
}) {
  const [values, setValues] = useState({
    fatigue: existing?.fatigue || 3,
    mood: existing?.mood || 3,
    stress: existing?.stress || 3,
    sleepQuality: existing?.sleepQuality || 3,
    pain: existing?.pain || 1,
    energy: existing?.energy || 3,
    concentration: existing?.concentration || 3,
  });
  const [symptoms, setSymptoms] = useState<string[]>(() => SYMPTOMS.filter((item) => item.code && existing?.symptoms?.includes(item.code)).map((item) => item.label));
  const [fluid, setFluid] = useState<CervicalFluid | ''>(existing?.cervicalFluid || '');
  const [felt, setFelt] = useState<FeltState | ''>(existing?.feltState || '');
  const [morning, setMorning] = useState<SleepState | ''>(existing?.sleepState || '');
  const [energyFeel, setEnergyFeel] = useState<EnergyFeel | ''>(existing?.energyFeel || '');
  const [energyBand, setEnergyBand] = useState<EnergyBand | ''>(energyBandFromLog(existing) || '');
  const levelFrom = (key: (typeof BODY)[number]['key'], code: CycleSymptom): BodyLevel => existing?.[key] || (existing?.symptoms?.includes(code) ? 'leve' : 'ninguno');
  const [body, setBody] = useState<Record<(typeof BODY)[number]['key'], BodyLevel>>({
    headache: levelFrom('headache', 'dolor_cabeza'),
    bloating: levelFrom('bloating', 'hinchazon'),
    breastSensitivity: levelFrom('breastSensitivity', 'sensibilidad_mamaria'),
    pelvicCramps: levelFrom('pelvicCramps', 'colicos'),
  });
  const [spotting, setSpotting] = useState(Boolean(existing?.spotting));
  const [sleepDetails, setSleepDetails] = useState(existing?.sleepDetails || '');
  const [behavior, setBehavior] = useState(existing?.behavior || '');
  const [notes, setNotes] = useState(existing?.additionalNotes || '');
  const [step, setStep] = useState(0);

  const buildLog = (): DailyLog => {
    const symptomLine = symptoms.length ? `Síntomas: ${symptoms.join(', ')}` : '';
    const extra = [notes.trim(), symptomLine].filter(Boolean).join('\n');
    const sleepState: SleepState = morning || (values.sleepQuality <= 2 ? 'bien' : values.sleepQuality === 3 ? 'regular' : 'mal');
    const codes = SYMPTOMS.flatMap((item) => item.code && symptoms.includes(item.label) ? [item.code] : []);
    BODY.forEach((item) => {
      if (body[item.key] !== 'ninguno') codes.push(item.code);
    });
    return {
      date: dateStr,
      fatigue: values.fatigue,
      mood: values.mood,
      stress: values.stress,
      sleepQuality: values.sleepQuality,
      pain: values.pain,
      energy: values.energy,
      concentration: values.concentration,
      sleepState,
      spotting,
      symptoms: codes,
      cervicalFluid: fluid || undefined,
      feltState: felt || undefined,
      energyFeel: energyFeel || undefined,
      energyBand: energyBand || undefined,
      headache: body.headache,
      bloating: body.bloating,
      breastSensitivity: body.breastSensitivity,
      pelvicCramps: body.pelvicCramps,
      hotFlashCount: existing?.hotFlashCount,
      hotFlashIntensity: existing?.hotFlashIntensity,
      nightSweatCount: existing?.nightSweatCount,
      nightSweatIntensity: existing?.nightSweatIntensity,
      sleepDetails: sleepDetails.trim(),
      behavior: behavior.trim(),
      additionalNotes: extra,
      aiAnalysis: existing?.aiAnalysis,
    };
  };

  const toggleSymptom = (name: string) => {
    setSymptoms((current) => {
      if (name === 'Ninguno') return current.includes('Ninguno') ? [] : ['Ninguno'];
      const without = current.filter((item) => item !== 'Ninguno' && item !== name);
      return current.includes(name) ? without : [...without, name];
    });
  };

  return (
    <div className="flex flex-col gap-3 pb-4">
      <header className="flex flex-col gap-1 px-1 pt-6">
        {onBack && <button type="button" onClick={onBack} className="mb-1 w-fit cursor-pointer py-2 text-sm font-semibold text-[#069494]">← Mi ciclo</button>}
        <span className="font-serif text-[15px] tracking-[0.18em] text-[#069494]">CAMILAPP</span>
        <h1 className="m-0 text-[28px] font-extrabold text-[#153E40]">¿Cómo estás hoy?</h1>
        <p className="m-0 text-sm text-[#3E6466]">{dateLabel} · Día {cycleDay} · {phaseLabel}</p>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {STEP_COPY.map((_, index) => (
            <span key={index} className="h-2 flex-1 rounded-full" style={{ background: index <= step ? '#FF8243' : '#EAD9CE' }} />
          ))}
        </div>
        <p className="m-0 text-[13px] font-extrabold text-[#069494]">Paso {step + 1} de {STEP_COPY.length}. {STEP_COPY[step]}</p>
      </header>
      {step === 0 && <section className="flex flex-col gap-4 rounded-[20px] bg-[#FFF8EE] p-4">
        <h2 className="m-0 text-base font-extrabold">¿Cómo amaneciste?</h2>
        <div className="grid grid-cols-3 gap-2">
          {([
            ['bien', 'Bien', 1],
            ['regular', 'Regular', 3],
            ['mal', 'Mal', 5],
          ] as const).map(([value, label, score]) => (
            <Choice
              key={value}
              selected={morning === value}
              onClick={() => {
                const next = morning === value ? '' : value;
                setMorning(next);
                if (next) setValues((current) => ({ ...current, sleepQuality: score }));
              }}
            >
              {label}
            </Choice>
          ))}
        </div>
        <h2 className="m-0 text-base font-extrabold">Estado de ánimo</h2>
        <div className="flex flex-col gap-2">
          {MOODS.map((item) => (
            <Choice key={item.value} selected={felt === item.value} onClick={() => setFelt((current) => current === item.value ? '' : item.value)}>{item.label}</Choice>
          ))}
        </div>
      </section>}
      {step === 1 && <section className="flex flex-col gap-4 rounded-[20px] bg-[#FFF8EE] p-4">
        <h2 className="m-0 text-base font-extrabold">Nivel de energía</h2>
        <div className="grid grid-cols-2 gap-2">
          {([
            ['con_energia', 'Con energía'],
            ['sin_energia', 'Sin energía'],
          ] as const).map(([value, label]) => (
            <Choice
              key={value}
              selected={energyBand === value}
              onClick={() => {
                const next = energyBand === value ? '' : value;
                setEnergyBand(next);
                if (next === 'sin_energia') {
                  setEnergyFeel('baja');
                  setValues((current) => ({ ...current, energy: 2 }));
                }
                if (next === 'con_energia') {
                  setEnergyFeel((current) => current && current !== 'baja' ? current : 'estable');
                  setValues((current) => ({ ...current, energy: current.energy >= 3 ? current.energy : 4 }));
                }
              }}
            >
              {label}
            </Choice>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {ENERGIES.map((item) => (
            <Choice
              key={item.value}
              selected={energyFeel === item.value}
              onClick={() => {
                const next = energyFeel === item.value ? '' : item.value;
                setEnergyFeel(next);
                if (next) {
                  setValues((current) => ({ ...current, energy: item.score }));
                  setEnergyBand(next === 'baja' ? 'sin_energia' : next === 'inquieta' ? energyBand : 'con_energia');
                }
              }}
            >
              {item.label}
            </Choice>
          ))}
        </div>
        <p className="m-0 text-[12px] leading-relaxed text-[#3E6466]">Inquieta no es energía alta ni baja.</p>
      </section>}
      {step === 2 && <section className="flex flex-col gap-4 rounded-[20px] bg-[#FFF8EE] p-4">
        <h2 className="m-0 text-base font-extrabold">Indicadores de hoy</h2>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="p-0 text-sm font-extrabold">Fluido cervical</legend>
          <div className="grid grid-cols-2 gap-2">
            {FLUIDS.map((item) => (
              <Choice key={item.value} selected={fluid === item.value} onClick={() => setFluid((current) => current === item.value ? '' : item.value)}>{item.label}</Choice>
            ))}
          </div>
          <p className="m-0 text-[12px] leading-relaxed text-[#3E6466]">Clara de huevo es una descripción. Muchas mujeres la asocian con días fértiles. Camilapp no calcula fertilidad.</p>
        </fieldset>
        <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
          <legend className="p-0 text-sm font-extrabold">Sensaciones</legend>
          {BODY.map((item) => (
            <div key={item.key} className="flex flex-col gap-1.5">
              <span className="text-[13px] font-bold text-[#245456]">{item.label}</span>
              <div className="grid grid-cols-3 gap-1.5">
                {LEVELS.map((level) => (
                  <Choice key={level.value} selected={body[item.key] === level.value} onClick={() => setBody((current) => ({ ...current, [item.key]: level.value }))}>{level.label}</Choice>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
      </section>}
      {step === 3 && <section className="flex flex-col gap-4 rounded-[20px] bg-[#FFF8EE] p-4">
        {SCALES.map((scale) => (
          <fieldset key={scale.key} className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="p-0 text-sm font-extrabold">{scale.label} <span className="font-semibold text-[#3E6466]">· {scale.hint}</span></legend>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => {
                const selected = values[scale.key] === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setValues((current) => ({ ...current, [scale.key]: value }));
                      if (scale.key === 'sleepQuality') setMorning(value <= 2 ? 'bien' : value === 3 ? 'regular' : 'mal');
                      if (scale.key === 'energy') {
                        setEnergyBand(value <= 2 ? 'sin_energia' : 'con_energia');
                        setEnergyFeel((current) => {
                          const match = ENERGIES.find((item) => item.value === current);
                          return match && match.score === value ? current : '';
                        });
                      }
                    }}
                    className="h-11 cursor-pointer rounded-xl text-[15px] font-extrabold text-[#153E40]"
                    style={{ background: selected ? '#FF8243' : '#FFF6CF', border: `1.5px solid ${selected ? '#E56B28' : '#FCE883'}` }}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </section>}
      {step === 4 && <>
      <section className="rounded-[20px] bg-[#FFF8EE] p-4">
        <h2 className="m-0 text-sm font-extrabold">Otros síntomas</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {SYMPTOMS.filter((item) => showVasomotor || (item.code !== 'bochornos' && item.code !== 'sudores_nocturnos')).map((item) => {
            const name = item.label;
            const selected = symptoms.includes(name);
            return (
              <button
                key={name}
                type="button"
                onClick={() => toggleSymptom(name)}
                className="min-h-10 cursor-pointer rounded-full px-3.5 text-[13px] font-bold text-[#153E40]"
                style={{ background: selected ? '#FF8243' : '#FFF6CF', border: `1.5px solid ${selected ? '#E56B28' : '#FCE883'}` }}
              >
                {name}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => setSpotting((current) => !current)} className="mt-3 min-h-10 cursor-pointer rounded-full px-3.5 text-[13px] font-bold text-[#153E40]" style={{ background: spotting ? '#FF8243' : '#FFF6CF', border: `1.5px solid ${spotting ? '#E56B28' : '#FCE883'}` }}>
          {spotting ? 'Manchado o sangrado fuera de la regla' : 'Sin manchado fuera de la regla'}
        </button>
      </section>
      <section className="flex flex-col gap-3 rounded-[20px] bg-[#FFF8EE] p-4">
        {([
          { label: '¿Cómo dormiste?', value: sleepDetails, set: setSleepDetails, placeholder: 'Ej.: 7 horas, me desperté una vez' },
          { label: 'Hábitos de hoy', value: behavior, set: setBehavior, placeholder: 'Ej.: caminé 30 min, mucho café' },
          { label: 'Notas para Camilapp', value: notes, set: setNotes, placeholder: 'Algo que quieras que Camilapp tenga en cuenta' },
        ] satisfies { label: string; value: string; set: (next: string) => void; placeholder: string }[]).map((field) => (
          <label key={field.label} className="flex flex-col gap-1.5 text-sm font-extrabold">
            {field.label}
            <textarea
              rows={2}
              value={field.value}
              placeholder={field.placeholder}
              onChange={(event) => field.set(event.target.value)}
              className="resize-none rounded-xl border-[1.5px] border-[#E7D3C6] bg-[#F8F9FE] p-2.5 text-sm font-normal text-[#153E40] outline-none"
            />
          </label>
        ))}
      </section>
      </>}
      <div className="flex gap-2">
        {step > 0 && <button type="button" onClick={() => setStep((current) => current - 1)} className="h-12 flex-1 cursor-pointer rounded-full border border-[#E7D3C6] bg-[#FFF8EE] text-[15px] font-extrabold text-[#153E40]">Atrás</button>}
        {step < 4 && <button type="button" onClick={() => setStep((current) => current + 1)} className="h-12 flex-1 cursor-pointer rounded-full bg-[#FF8243] text-base font-semibold text-[#153E40]">Siguiente</button>}
      </div>
      {step === 4 && <button type="button" onClick={() => onSaveAndAnalyze(buildLog())} className="flex h-[52px] cursor-pointer items-center justify-center rounded-full bg-[#FF8243] text-base font-extrabold text-[#153E40]">Guardar y ver mi gráfica</button>}
      {step === 4 && <button type="button" onClick={() => onSave(buildLog())} className="flex h-12 cursor-pointer items-center justify-center rounded-full bg-[#FCE883] text-[15px] font-extrabold text-[#153E40]">Solo guardar</button>}
      {suggestion && onSchedule && (
        <section className="flex flex-col gap-2 rounded-[20px] bg-[#FFF8EE] p-4" aria-labelledby="schedule-suggestion">
          <h2 id="schedule-suggestion" className="m-0 text-base font-extrabold">Agendar una actividad para mí</h2>
          <p className="m-0 text-sm text-[#245456]">Sugerencia opcional: <strong className="text-[#153E40]">{suggestion.title}</strong></p>
          <p className="m-0 text-sm text-[#245456]">{suggestion.note}</p>
          <button type="button" onClick={() => onSchedule(suggestion.title)} className="flex h-12 cursor-pointer items-center justify-center rounded-full bg-[#FF8243] text-[15px] font-extrabold text-[#153E40]">Agendar una actividad para mí</button>
        </section>
      )}
      <p className="m-0 px-1 text-[12px] leading-relaxed text-[#3E6466]">Las sugerencias aprenden de ti; no reemplazan consejo médico.</p>
    </div>
  );
}

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-2xl px-3 text-left text-[15px] font-extrabold"
      style={{ background: selected ? '#153E40' : '#F8F9FE', color: selected ? '#FFFFFF' : '#153E40', border: `1.5px solid ${selected ? '#153E40' : '#EAD9CE'}` }}
    >
      <span>{children}</span>
      {selected && <span aria-hidden="true">✓</span>}
    </button>
  );
}
