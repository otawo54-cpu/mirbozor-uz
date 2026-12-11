import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { uiAudio, uiSounds, type UiSound } from '@/lib/uiAudio';
import { useSettings } from '@/store/settings';
import { useToast } from '@/store/toast';
import { QUALITY_PRESETS, type Quality } from '@mirbozor/game-core';

const qualities: Quality[] = ['low', 'medium', 'high'];
const qualityDetail = { low: 'Soyalar o‘chiq · DPR 1×', medium: 'Soyalar 1024 · DPR 1,5×', high: 'Soyalar 2048 · DPR 2×' };
const soundLabels: Record<UiSound, string> = {
  hover: 'Hover', click: 'Click', transition: 'Transition', confirm: 'Confirm', back: 'Back',
};

export default function Settings() {
  const settings = useSettings();
  const pushToast = useToast((state) => state.push);

  return (
    <AppShell>
      <PageHeader title="Sozlamalar" subtitle="Grafika, boshqaruv va ovoz." />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="grid gap-4">
          <section className="glass-strong p-5">
            <SectionTitle icon="gauge">Grafika sifati</SectionTitle>
            <div className="mt-3 grid grid-cols-3 gap-1">
              {qualities.map((quality) => {
                const { label } = QUALITY_PRESETS[quality];
                return (
                  <button key={quality} type="button" aria-pressed={settings.quality === quality} className="signature-control flex-col !items-start justify-center gap-0.5 py-2"
                    onClick={() => {
                      settings.setQuality(quality);
                      pushToast('Grafika yangilandi', label + ' rejim tanlandi.', 'success');
                    }}
                  >
                    <strong>{label}</strong><small className="text-[10px] opacity-75">{qualityDetail[quality]}</small>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="glass-strong p-5">
            <SectionTitle icon="user">Boshqaruv</SectionTitle>
            <div className="mt-3 grid gap-1">
              <Slider id="sensitivity" label="Kamera sezgirligi" value={settings.sensitivity} min={0.3} max={2.5} step={0.1}
                display={settings.sensitivity.toFixed(1) + '×'} onChange={settings.setSensitivity} />
              <ToggleRow label="Vertikal kamerani teskari aylantirish" value={settings.inversion} onChange={() => settings.toggle('inversion')} />
              <ToggleRow label="FPS ko‘rsatkichi" value={settings.showFps} onChange={() => settings.toggle('showFps')} />
              <ToggleRow label="Boshqaruv yordamini ko‘rsatish" value={settings.showControls} onChange={() => settings.toggle('showControls')} />
            </div>
            <div className="mt-3 grid gap-1 sm:grid-cols-2" aria-label="O‘yin tugmalari">
              {[
                ['W A S D', 'Yurish'], ['Shift', 'Yugurish'], ['Sichqoncha', 'Kamera'],
                ['E', 'Do‘kon / suhbat'], ['Esc', 'Tanaffus'], ['F3', 'FPS paneli'],
              ].map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-3 border border-white/10 px-2 py-2 text-xs">
                  <span>{label}</span><kbd className="text-[10px] text-gold-200">{key}</kbd>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="glass-strong p-5" aria-label="Ovoz sozlamalari">
          <SectionTitle icon="volume">Ovoz</SectionTitle>
          <div className="mt-2 divide-y divide-white/10">
            <Slider id="volume" label="Umumiy ovoz" value={settings.volume} onChange={settings.setVolume} />
            <Slider id="ui-volume" label="Interfeys ovozlari" value={settings.uiAudio.volume} onChange={settings.setUiVolume} />
            {uiSounds.map((sound) => (
              <div key={sound} className="grid grid-cols-[1fr_auto] items-center gap-3">
                <Slider id={'ui-' + sound} label={soundLabels[sound]} value={settings.uiAudio.levels[sound]}
                  onChange={(value) => settings.setUiSound(sound, value)} />
                <button type="button" className="signature-control !min-h-9 !px-2.5 text-xs" data-ui-sound="silent"
                  aria-label={soundLabels[sound] + ' ovozini sinash'} disabled={settings.uiAudio.muted}
                  onClick={() => uiAudio.preview(sound)}
                >
                  <Icon name="play" size={14} /> Sinash
                </button>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-1">
            <ToggleRow label="Interfeys ovozlarini o‘chirish" value={settings.uiAudio.muted}
              silent onChange={() => settings.setUiMuted(!settings.uiAudio.muted)} />
            <button type="button" className="signature-control" onClick={() => {
              settings.resetAudio();
              pushToast('Ovoz sozlamalari tiklandi', undefined, 'success');
            }}>
              <Icon name="back" size={16} /> Standart ovoz sozlamalarini tiklash
              <Icon name="chevron" size={14} className="ml-auto opacity-60" />
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function SectionTitle({ icon, children }: { icon: 'gauge' | 'user' | 'volume'; children: string }) {
  return <h2 className="flex items-center gap-2 text-sm font-bold"><Icon name={icon} size={17} className="text-gold-200" />{children}</h2>;
}

function Slider({ id, label, value, onChange, min = 0, max = 1, step = 0.01, display }: {
  id: string; label: string; value: number; onChange: (value: number) => void;
  min?: number; max?: number; step?: number; display?: string;
}) {
  return (
    <div className="py-2">
      <div className="flex justify-between gap-2 text-xs">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="font-semibold tabular-nums text-gold-200">{display ?? Math.round(value * 100) + '%'}</output>
      </div>
      <input id={id} className="mt-2 block w-full" type="range" min={min} max={max} step={step} value={value}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)} />
    </div>
  );
}

function ToggleRow({ label, value, onChange, silent }: { label: string; value: boolean; onChange: () => void; silent?: boolean }) {
  return (
    <button type="button" aria-pressed={value} onClick={onChange} data-ui-sound={silent ? 'silent' : undefined}
      className="signature-control w-full justify-between gap-4 text-xs">
      <span>{label}</span><span className="font-bold">{value ? 'Ha' : 'Yo‘q'}</span>
    </button>
  );
}
