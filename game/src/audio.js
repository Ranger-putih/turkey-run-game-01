// Synthesised sound only: every effect is a small WebAudio patch (oscillator sweeps
// and filtered noise), so the game needs no audio files and no network. The context
// is created lazily on the first player gesture; before that the game stays silent.
export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    try {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.22;
      master.connect(context.destination);
    } catch {
      return false;
    }
    return true;
  }

  function tone(freqFrom, freqTo, seconds, type, volume, delay) {
    if (!ensure() || muted) return;
    const start = context.currentTime + (delay || 0);
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  function noise(seconds, volume, lowpass, delay) {
    if (!ensure() || muted) return;
    const start = context.currentTime + (delay || 0);
    const length = Math.max(1, Math.floor(context.sampleRate * seconds));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
  }

  return {
    /** Call from any real gesture so the browser unlocks sound. */
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    /** Wing flap as the turkey leaves the ground. */
    flap() {
      noise(0.16, 0.5, 900);
      tone(300, 520, 0.12, 'sine', 0.25);
    },
    /** A soft thud when the turkey lands. */
    land() {
      noise(0.07, 0.3, 420);
    },
    /** Corn picked up: a bright two-note blip. */
    pickup() {
      tone(660, 660, 0.07, 'triangle', 0.4);
      tone(990, 990, 0.1, 'triangle', 0.35, 0.07);
    },
    /** Golden feather: a rising little arpeggio. */
    feather() {
      tone(523, 523, 0.09, 'triangle', 0.35);
      tone(659, 659, 0.09, 'triangle', 0.35, 0.08);
      tone(784, 1046, 0.16, 'triangle', 0.35, 0.16);
    },
    /** Heart: a warm low-high chime. */
    heart() {
      tone(392, 392, 0.12, 'sine', 0.4);
      tone(587, 587, 0.18, 'sine', 0.35, 0.1);
    },
    /** The farmer hurls a carving knife: a sharp whistle. */
    throwKnife() {
      tone(1400, 500, 0.22, 'sawtooth', 0.14);
    },
    /** The farmer spots the turkey: a short alarm call. */
    alarm() {
      tone(440, 440, 0.1, 'square', 0.22);
      tone(440, 440, 0.1, 'square', 0.22, 0.14);
      tone(587, 587, 0.16, 'square', 0.22, 0.28);
    },
    /** The turkey is hit: a squawk and a thump. */
    hit() {
      tone(700, 180, 0.25, 'sawtooth', 0.4);
      noise(0.18, 0.45, 700);
    },
    /** Caught by the farmer: a descending sad trombone of two notes. */
    caught() {
      tone(392, 370, 0.3, 'triangle', 0.4);
      tone(370, 233, 0.55, 'triangle', 0.4, 0.3);
    },
    /** Escaped into the forest: a cheerful rising fanfare. */
    escaped() {
      tone(523, 523, 0.12, 'triangle', 0.4);
      tone(659, 659, 0.12, 'triangle', 0.4, 0.12);
      tone(784, 784, 0.12, 'triangle', 0.4, 0.24);
      tone(1046, 1046, 0.3, 'triangle', 0.4, 0.36);
    },
    /** A menu click. */
    click() {
      tone(880, 880, 0.05, 'sine', 0.3);
    },
  };
}
