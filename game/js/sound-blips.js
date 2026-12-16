// Sound blips: every noise in Double Take is a tiny WebAudio oscillator
// phrase composed live — no audio files, no network. Finds chirp upward
// with the streak, misses thud, hints shimmer, the win plays a fanfare.

export function createSoundBlips() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      context = new AudioCtor();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, startOffset, duration, type = 'sine', volume = 0.12) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + startOffset;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playFind(streak = 1) {
      const lift = Math.min(streak, 8) * 40;
      tone(660 + lift, 0, 0.12, 'sine', 0.14);
      tone(990 + lift, 0.07, 0.16, 'sine', 0.12);
    },
    playMiss() {
      tone(160, 0, 0.18, 'triangle', 0.14);
      tone(120, 0.05, 0.2, 'triangle', 0.1);
    },
    playHint() {
      tone(880, 0, 0.14, 'sine', 0.08);
      tone(1174, 0.1, 0.18, 'sine', 0.08);
      tone(1568, 0.2, 0.22, 'sine', 0.06);
    },
    playClick() {
      tone(520, 0, 0.06, 'square', 0.04);
    },
    playStreakMilestone() {
      tone(1046, 0, 0.12, 'triangle', 0.1);
      tone(1318, 0.08, 0.18, 'triangle', 0.1);
    },
    playLevelComplete() {
      [523, 659, 784, 1046].forEach((note, i) => tone(note, i * 0.11, 0.24, 'sine', 0.13));
    },
    playCampaignWin() {
      [523, 659, 784, 1046, 784, 1046, 1318].forEach((note, i) =>
        tone(note, i * 0.14, 0.32, 'triangle', 0.14),
      );
    },
  };
}
