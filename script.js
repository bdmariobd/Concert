document.addEventListener("DOMContentLoaded", () => {
  const repoTextElement = document.querySelector(".repo-text");
  const winampPlayer = document.querySelector(".winamp-player");
  const typed = new Typed(repoTextElement, {
    strings: ["!Felicidades Guapísima Moreno! 25 añitos"],
    typeSpeed: 90,
    startDelay: 500,
    autoInsertCss: false,

    onComplete: () => {
      repoTextElement.classList.add("pulsing");

      winampPlayer.classList.add("player-visible");

      document.body.classList.add("background-active");
    },
  });
  const audioPlayer = document.getElementById("audioPlayer");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const volumeControl = document.getElementById("volumeControl");
  const currentTrackSpan = document.getElementById("currentTrack");
  const visualizerCanvas = document.getElementById("visualizerCanvas");
  const playerBottom = document.querySelector(".player-bottom");

  const ctx = visualizerCanvas.getContext("2d");
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const analyser = audioCtx.createAnalyser();

  let source = null;

  analyser.fftSize = 256;
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  const tracks = [
    {
      name: "El Tesoro",
      artist: "El Mato a un Policía Motorizado",
      src: "el_tesoro.mp3",
    },
    {
      name: "Más o Menos Bien",
      artist: "El Mato a un Policía Motorizado",
      src: "mas_o_menos_bien.mp3",
    },
    {
      name: "Chica de Oro",
      artist: "El Mato a un Policía Motorizado",
      src: "chica_de_oro.mp3",
    },
  ];
  let currentTrackIndex = 0;
  let isPlaying = false;

  function loadTrack(index) {
    currentTrackIndex = index;
    const track = tracks[currentTrackIndex];
    audioPlayer.src = track.src;
    currentTrackSpan.textContent = `${track.name} - ${track.artist}`;

    if (isPlaying) {
      audioPlayer.play();
    }
  }

  function playPause() {
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    if (!source) {
      source = audioCtx.createMediaElementSource(audioPlayer);
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      drawVisualizer();
    }

    if (isPlaying) {
      audioPlayer.pause();
      playPauseBtn.classList.remove("pause");
      playPauseBtn.classList.add("play");
      playerBottom.classList.remove("playing");
    } else {
      audioPlayer.play();
      playPauseBtn.classList.remove("play");
      playPauseBtn.classList.add("pause");
      playerBottom.classList.add("playing");
    }
    isPlaying = !isPlaying;
  }

  function playNextTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
    loadTrack(currentTrackIndex);
  }

  function playPrevTrack() {
    currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    loadTrack(currentTrackIndex);
  }

  function drawVisualizer() {
    requestAnimationFrame(drawVisualizer);

    analyser.getByteFrequencyData(dataArray);

    ctx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);

    const barWidth = (visualizerCanvas.width / bufferLength) * 2.5;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      const barHeight = dataArray[i] / 2;

      const gradient = ctx.createLinearGradient(
        0,
        visualizerCanvas.height,
        0,
        0
      );
      gradient.addColorStop(0, "#00ff00");
      gradient.addColorStop(0.5, "#ffff00");
      gradient.addColorStop(1, "#ff0000");
      ctx.fillStyle = gradient;

      ctx.fillRect(x, visualizerCanvas.height - barHeight, barWidth, barHeight);

      x += barWidth + 1;
    }
  }

  playPauseBtn.addEventListener("click", playPause);
  prevBtn.addEventListener("click", playPrevTrack);
  nextBtn.addEventListener("click", playNextTrack);
  audioPlayer.addEventListener("ended", playNextTrack);

  volumeControl.addEventListener("input", (e) => {
    audioPlayer.volume = e.target.value;
  });

  loadTrack(currentTrackIndex);
  audioPlayer.volume = volumeControl.value;

  winampPlayer.addEventListener(
    "transitionend",
    () => {
      document.body.classList.add("stickers-visible");
      setTimeout(() => {
        if (isPlaying) {
          playPause();
        }
      }, 3000);
    },
    { once: true }
  );
});
