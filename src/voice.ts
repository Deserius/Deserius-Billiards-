// Spoken lines for the circuit.
//
// A welcome is a performance, not an interface sound: once it starts it should
// run to the end even if the player taps through the invitation and lands on
// another screen. So the element lives here, outside React, and only the mute
// switch or the next line can stop it.

let current: HTMLAudioElement | null = null;
let enabled = true;

export const voice = {
  setEnabled(on: boolean) {
    enabled = on;
    if (!on) voice.stop();
  },
  isEnabled() {
    return enabled;
  },
  /** Starts a line, replacing whatever was speaking. */
  play(src: string): HTMLAudioElement | null {
    if (!enabled) return null;
    voice.stop();
    const audio = new Audio(src);
    audio.volume = 0.95;
    audio.preload = "auto";
    current = audio;
    audio.addEventListener("ended", () => {
      if (current === audio) current = null;
    });
    void audio.play().catch(() => {
      // Autoplay refused — the animation still carries the story.
      if (current === audio) current = null;
    });
    return audio;
  },
  stop() {
    if (!current) return;
    current.pause();
    current = null;
  },
  isSpeaking() {
    return Boolean(current && !current.paused && !current.ended);
  },
};
