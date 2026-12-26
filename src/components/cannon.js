// Makes a low boom in the browser, so no sound file is needed.
let audio;

export function cannon(shots) {
  try {
    audio ||= new AudioContext();
    audio.resume();
  } catch {
    return undefined;
  }
  const master = audio.createGain();
  master.connect(audio.destination);
  for (let i = 0; i < Math.min(shots, 12); i++) {
    const at = audio.currentTime + 0.1 + i * 0.75;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.setValueAtTime(110, at);
    tone.frequency.exponentialRampToValueAtTime(32, at + 0.5);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.7, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);
    tone.connect(gain).connect(master);
    tone.start(at);
    tone.stop(at + 1.2);
  }
  // Leaving the round stops any shots still waiting.
  return () => master.disconnect();
}
