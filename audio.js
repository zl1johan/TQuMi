const AUDIO_START_TIMES = {
  inicio: 5, // duki-fondo.mp3 (segundos)
  cofres: [0, 5, 28, 26, 10], // carta-1.mp3 a carta-5.mp3 (segundos)
  final: 7 // diomedes-cumple.mp3 (segundos)
};

(() => {
  const routes = {
    inicio: "assets/audio/duki-fondo.mp3",
    cofres: [
      "assets/audio/carta-1.mp3",
      "assets/audio/carta-2.mp3",
      "assets/audio/carta-3.mp3",
      "assets/audio/carta-4.mp3",
      "assets/audio/carta-5.mp3"
    ],
    final: "assets/audio/diomedes-cumple.mp3"
  };

  function createAudio(path, loop) {
    const audio = new Audio(path);
    audio.preload = "auto";
    audio.loop = loop;
    return audio;
  }

  const tracks = {
    inicio: createAudio(routes.inicio, true),
    cofres: routes.cofres.map(path => createAudio(path, true)),
    final: createAudio(routes.final, false)
  };
  const allTracks = [tracks.inicio, ...tracks.cofres, tracks.final];
  const startTimesByAudio = new Map([
    [tracks.inicio, AUDIO_START_TIMES.inicio],
    ...tracks.cofres.map((audio, index) => [audio, AUDIO_START_TIMES.cofres[index]]),
    [tracks.final, AUDIO_START_TIMES.final]
  ]);
  const routesByAudio = new Map([
    [tracks.inicio, routes.inicio],
    ...tracks.cofres.map((audio, index) => [audio, routes.cofres[index]]),
    [tracks.final, routes.final]
  ]);
  let activeAudio = null;
  let isMuted = false;
  let fadeInterval = null;
  let playRequestId = 0;
  let fadeId = 0;

  function warnPlayFailure(audio, error) {
    console.warn(`No se pudo reproducir ${routesByAudio.get(audio) || audio.src}`, error);
  }

  function unlockAndStart() {
    [...tracks.cofres, tracks.final].forEach(audio => {
      audio.muted = true;
      try {
        audio.play().then(() => {
          if (audio !== activeAudio) {
            audio.pause();
            audio.currentTime = 0;
            audio.muted = false;
          }
        }).catch(() => {});
      } catch {
        audio.muted = false;
      }
    });

    tracks.inicio.muted = isMuted;
    tracks.inicio.volume = 0.30;
    activeAudio = tracks.inicio;
    try {
      tracks.inicio.currentTime = startTimesByAudio.get(tracks.inicio) || 0;
      const playPromise = tracks.inicio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(error => warnPlayFailure(tracks.inicio, error));
      }
    } catch (error) {
      warnPlayFailure(tracks.inicio, error);
    }
  }

  function playTrack(targetAudio, targetVol = 0.45) {
    if (!targetAudio || targetAudio === activeAudio) return;

    const requestId = ++playRequestId;
    let playPromise;
    try {
      targetAudio.currentTime = startTimesByAudio.get(targetAudio) || 0;
      targetAudio.muted = isMuted;
      targetAudio.volume = 0;
      playPromise = targetAudio.play();
    } catch (error) {
      warnPlayFailure(targetAudio, error);
      return;
    }

    Promise.resolve(playPromise).then(() => {
      if (requestId !== playRequestId) {
        if (targetAudio !== activeAudio) {
          targetAudio.pause();
          targetAudio.volume = 0;
        }
        return;
      }

      if (fadeInterval !== null) clearInterval(fadeInterval);
      fadeId += 1;
      const currentFadeId = fadeId;
      const previous = activeAudio;
      allTracks.forEach(audio => {
        if (audio !== previous && audio !== targetAudio) {
          audio.pause();
          audio.volume = 0;
        }
      });

      activeAudio = targetAudio;
      targetAudio.muted = isMuted;
      const previousVolume = previous ? previous.volume : 0;
      const startTime = Date.now();

      const intervalId = setInterval(() => {
        if (currentFadeId !== fadeId) {
          clearInterval(intervalId);
          return;
        }

        const progress = Math.min((Date.now() - startTime) / 800, 1);
        targetAudio.muted = isMuted;
        targetAudio.volume = targetVol * progress;
        if (previous) {
          previous.muted = isMuted;
          previous.volume = previousVolume * (1 - progress);
        }

        if (progress >= 1) {
          clearInterval(intervalId);
          if (fadeInterval === intervalId) fadeInterval = null;
          if (previous) {
            previous.pause();
            previous.volume = 0;
          }
          targetAudio.volume = targetVol;
        }
      }, 50);
      fadeInterval = intervalId;
    }).catch(error => {
      if (requestId === playRequestId && targetAudio !== activeAudio) {
        targetAudio.pause();
        targetAudio.volume = 0;
      }
      warnPlayFailure(targetAudio, error);
    });
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (activeAudio) activeAudio.muted = isMuted;
    return isMuted;
  }

  window.GameAudio = {
    routes,
    tracks,
    unlockAndStart,
    playTrack,
    toggleMute
  };
})();
