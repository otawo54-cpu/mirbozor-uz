export const uiSounds = ['hover', 'click', 'transition', 'confirm', 'back'] as const;
export type UiSound = (typeof uiSounds)[number];

const base = import.meta.env.BASE_URL;
const levels = { hover: 0.2, click: 0.4, transition: 0.3, confirm: 0.45, back: 0.3 };

export const defaultUiAudio = { volume: 1, muted: false, levels };

const assetCache = new Map<UiSound, Promise<ArrayBuffer | null>>();
const buffers = new Map<UiSound, Promise<AudioBuffer | null>>();
let context: AudioContext | undefined;
let mix: GainNode | undefined;
let playing: { source: AudioBufferSourceNode; sound: UiSound } | undefined;
let master = 0.7;
let preferences = defaultUiAudio;
let lastHover = -Infinity;
let lastAction = -Infinity;
let lastPriority = -Infinity;
let menuPress: Promise<void> | undefined;
let request = 0;

function preload() {
  for (const sound of uiSounds) {
    if (assetCache.has(sound)) continue;
    assetCache.set(sound, fetch(base + 'audio/ui/' + sound + '.mp3')
      .then((response) => response.ok ? response.arrayBuffer() : null)
      .catch(() => null));
  }
}

function unlock() {
  try {
    if (!context) {
      context = new AudioContext();
      mix = context.createGain();
      mix.connect(context.destination);
      mix.gain.value = master * preferences.volume;
      preload();
      const audio = context;
      for (const sound of uiSounds) {
        buffers.set(sound, assetCache.get(sound)!.then((data) =>
          data ? audio.decodeAudioData(data) : null,
        ).catch(() => null));
      }
    }
    if (context.state !== 'running') void context.resume().catch(() => undefined);
  } catch {
    // Audio is optional on devices without Web Audio.
  }
}

function stop() {
  if (!playing) return;
  const { source } = playing;
  playing = undefined;
  source.stop();
}

async function play(sound: UiSound, preview = false, waitForEnd = false) {
  const time = performance.now();
  if (!preview) {
    if (sound === 'hover') {
      if (time - lastHover < 100 || time - lastAction < 110 || (playing && playing.sound !== 'hover')) return;
      lastHover = time;
    } else if (sound === 'click' || sound === 'transition') {
      if (time - lastPriority < 110) return;
    } else {
      lastPriority = time;
    }
  }
  if (sound !== 'hover') lastAction = time;

  if (!context || !mix || preferences.muted || master * preferences.volume * preferences.levels[sound] === 0) return;
  const ticket = ++request;
  const audio = context;
  const output = mix;
  const buffer = await buffers.get(sound);
  if (!buffer || ticket !== request || preferences.muted) return;
  try {
    if (audio.state !== 'running') await audio.resume();
    if (ticket !== request || preferences.muted) return;
    stop();
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    gain.gain.value = preferences.levels[sound];
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(output);
    let finish: (() => void) | undefined;
    const completion = waitForEnd ? new Promise<void>((resolve) => { finish = resolve; }) : undefined;
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (playing?.source === source) playing = undefined;
      finish?.();
    };
    source.start();
    playing = { source, sound };
    if (completion) await completion;
  } catch {
    // A failed sound never interrupts the interface.
  }
}

export const uiAudio = {
  preload,
  unlock,
  playHover: () => void play('hover'),
  playClick: () => void play('click'),
  playMenuPress() {
    const pending = play('click', true, true);
    menuPress = pending;
    void pending.then(() => {
      if (menuPress === pending) menuPress = undefined;
    });
  },
  playTransition() {
    const pending = menuPress;
    if (!pending) return void play('transition');
    void pending.then(() => {
      if (!menuPress || menuPress === pending) void play('transition');
    });
  },
  playConfirm: () => void play('confirm'),
  playBack: () => void play('back'),
  preview: (sound: UiSound) => void play(sound, true),
  setVolume(volume: number, ui = preferences) {
    master = volume;
    preferences = ui;
    if (mix) mix.gain.value = master * ui.volume;
  },
  setMuted(muted: boolean) {
    preferences = { ...preferences, muted };
    if (muted) {
      request += 1;
      stop();
    }
  },
};
