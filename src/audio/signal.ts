let context: AudioContext | undefined;
let timer: number | undefined;
export function toggle() {
  if (timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
    void context?.suspend();
    return false;
  }
  context ??= new AudioContext();
  const audio = context;
  void audio.resume();
  let beat = 0;
  function pulse() {
    const note = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime;
    note.type = "triangle";
    note.frequency.value = [
      147, 220, 294, 349, 131, 196, 262, 330, 110, 165, 220, 294, 98, 147, 196, 247,
    ][beat++ % 16];
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    note.connect(gain).connect(audio.destination);
    note.start(t);
    note.stop(t + 0.56);
  }
  pulse();
  timer = window.setInterval(pulse, 220);
  return true;
}
