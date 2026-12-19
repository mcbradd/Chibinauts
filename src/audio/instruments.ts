import type { Instrument, Material } from "../games/edition/words";

const voices: Record<Instrument, [OscillatorType, number[], number]> = {
  bell: ["sine", [784, 1175], 0.42],
  gong: ["sine", [147, 227, 304], 0.62],
  drum: ["triangle", [132, 98], 0.115],
  keys: ["triangle", [330, 415, 494], 0.28],
  strings: ["triangle", [294, 440, 587], 0.32],
  horn: ["sawtooth", [220, 294], 0.19],
  flute: ["sine", [659, 880], 0.27],
  speaker: ["triangle", [392, 523, 659], 0.22],
  alarm: ["square", [494, 740, 494], 0.11],
};

// The button is the only way to create an audio context. Simulation never depends on it.
export function instruments(button: HTMLButtonElement) {
  let audio: AudioContext | undefined;
  const last = new Map<Instrument, number>();
  function mute() {
    void audio?.close().catch(() => {});
    audio = undefined;
    last.clear();
    button.textContent = "Sound off";
    button.setAttribute("aria-pressed", "false");
  }
  function play(voice: Instrument, material?: Material) {
    if (
      !audio ||
      audio.state !== "running" ||
      audio.currentTime < (last.get(voice) ?? 0) ||
      document.hidden
    )
      return;
    const [wave, notes, duration] = voices[voice];
    last.set(voice, audio.currentTime + 0.18);
    const decay = duration * (material === "fabric" ? 0.36 : material === "wood" ? 0.75 : 1);
    for (const [i, pitch] of notes.entries()) {
      const start = audio.currentTime + i * (voice === "gong" ? 0.003 : 0.085);
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(pitch, start);
      if (voice === "drum") osc.frequency.exponentialRampToValueAtTime(46, start + decay);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(
        wave === "square" || wave === "sawtooth" ? 0.024 : 0.065,
        start + 0.01,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
      osc.connect(gain).connect(audio.destination);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(start);
      osc.stop(start + decay + 0.01);
    }
  }
  button.hidden = typeof AudioContext === "undefined";
  button.onclick = async () => {
    if (audio) return mute();
    try {
      const context = (audio = new AudioContext());
      await context.resume();
      if (context !== audio) return;
      button.textContent = "Sound on";
      button.setAttribute("aria-pressed", "true");
      play("bell");
    } catch {
      mute();
    }
  };
  window.addEventListener("pagehide", mute);
  return play;
}
