// Ancient Mysteries by Sperry Lion (CC0), original loop version.
// https://opengameart.org/content/ancient-mysteries
export function installMusic(read, store, notify) {
  const panel = document.getElementById('hotel-music');
  const toggle = document.getElementById('music-toggle');
  const slider = document.getElementById('music-volume');
  const level = document.getElementById('music-level');
  const saved = read('music-volume');
  slider.value = saved !== '' && Number.isFinite(Number(saved)) ? saved : '25';
  let context, gain, recording, source;
  let offset = 0, started = 0;
  function updateVolume() {
    level.textContent = slider.value + '%';
    slider.setAttribute('aria-valuetext', level.textContent);
    if (gain) gain.gain.setTargetAtTime(Number(slider.value) / 100, context.currentTime, 0.015);
  }
  slider.addEventListener('input', () => {
    updateVolume();
    store('music-volume', slider.value);
  });
  updateVolume();
  panel.hidden = false;
  toggle.addEventListener('click', async () => {
    if (source) {
      offset = (offset + context.currentTime - started) % recording.duration;
      source.stop();
      source.disconnect();
      source = null;
      toggle.textContent = 'Play music';
      toggle.setAttribute('aria-pressed', 'false');
      return;
    }
    toggle.disabled = true;
    toggle.textContent = 'Loading music…';
    try {
      if (!context) {
        const AudioEngine = window.AudioContext || window.webkitAudioContext;
        context = new AudioEngine();
        gain = context.createGain();
        gain.gain.value = Number(slider.value) / 100;
        gain.connect(context.destination);
      }
      await context.resume();
      if (!recording) {
        const response = await fetch('/hotel/audio/ancient-mysteries.mp3');
        if (!response.ok) throw Error('Music download failed');
        recording = await context.decodeAudioData(await response.arrayBuffer());
      }
      source = context.createBufferSource();
      source.buffer = recording;
      source.loop = true;
      source.connect(gain);
      started = context.currentTime;
      source.start(0, offset);
      toggle.textContent = 'Pause music';
      toggle.setAttribute('aria-pressed', 'true');
    } catch {
      source?.disconnect();
      source = null;
      toggle.textContent = 'Play music';
      notify('Music could not start. Tap Play music to try again.');
    } finally {
      toggle.disabled = false;
    }
  });
}
