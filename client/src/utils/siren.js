// A simple two-tone siren built with the Web Audio API, so the Safety flow
// can play a loud alert sound without shipping an audio file. Always
// user-stoppable - see the mute control on the Bystander page - since an
// emergency app should never trap someone with an inescapable sound.

let audioCtx = null;
let oscillator = null;
let gainNode = null;
let sweepTimer = null;

export function startSiren() {
  if (oscillator) return; // already playing
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  oscillator = audioCtx.createOscillator();
  gainNode = audioCtx.createGain();
  oscillator.type = 'sine';
  gainNode.gain.value = 0.15; // kept moderate; this runs in a browser tab, not a physical siren
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();

  let goingUp = true;
  let freq = 700;
  sweepTimer = setInterval(() => {
    freq = goingUp ? freq + 60 : freq - 60;
    if (freq >= 1100) goingUp = false;
    if (freq <= 700) goingUp = true;
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
  }, 60);
}

export function stopSiren() {
  if (sweepTimer) clearInterval(sweepTimer);
  sweepTimer = null;
  if (oscillator) {
    try {
      oscillator.stop();
    } catch {
      /* already stopped */
    }
    oscillator.disconnect();
    oscillator = null;
  }
  if (gainNode) {
    gainNode.disconnect();
    gainNode = null;
  }
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
}

export function isSirenPlaying() {
  return !!oscillator;
}
