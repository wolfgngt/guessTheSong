const filePicker = document.getElementById("file-picker");
const screens = document.querySelectorAll(".screen");
const startButton = document.getElementById("start-button");
const readyButton = document.getElementById("ready-button");
const nextSongButton = document.getElementById("next-song-button");
const skipSongButton = document.getElementById("skip-song-button");
const guessButton = document.getElementById("guess-form-button");
const guessInput = document.getElementById("guess-input");
const guessSongForm = document.getElementById("guess-form");
const playersForm = document.getElementById("players-form");
const songDifficulty = document.getElementById("song-difficulty");
const songTheme = document.getElementById("song-theme");
const displayedLyrics = document.getElementById("lyrics-list");

const playlist = [];
const defaultCSVFile = "default.csv";
let currentSong = { artist:"", title:"", difficulty:1, theme:"Non renseigné", lyrics:[] };
let lyricsShownCount = 0;

async function loadDefaultPlaylist() {
  const response = await fetch(defaultCSVFile);
  const text = await response.text();
  playlist.length=0;
  playlist.push(... parseCSV(text));
  selectNewSong();
}

function selectNewSong() {
  currentSong = playlist[Math.floor(Math.random() * playlist.length)];

  lyricsShownCount = 0;
  displayedLyrics.innerHTML = "";
  displayedLyrics.scrollTop = displayedLyrics.scrollHeight;
  songTheme.textContent = `Thème: ${currentSong.theme}`;
  songDifficulty.textContent =  `Difficulté: ${currentSong.difficulty}`;

  showNextLyric();
}

function showNextLyric() {
  if (lyricsShownCount < currentSong.lyrics.length) {
    addLyricLine(currentSong.lyrics[lyricsShownCount]);
    lyricsShownCount++;
  }
}

function addLyricLine(text) {
  const li = document.createElement("li");
  li.appendChild(document.createTextNode(text));
  displayedLyrics.appendChild(li);
  displayedLyrics.scrollTop = displayedLyrics.scrollHeight;
}

function revealSong(success) {  
  addLyricLine("FIN DU JEU:")
  addLyricLine(success ? "✨ BRAVO !!! ✨" : "😭 Oh non... 😭")
  addLyricLine("C'était \"" + currentSong.title + "\" de " + currentSong.artist);
  displayedLyrics.scrollTop = displayedLyrics.scrollHeight;

  toggleEndOfRoundVisibility();
}

function toggleEndOfRoundVisibility(){
  guessInput.value = "";
  guessInput.disabled = !guessInput.disabled;
  
  guessButton.hidden = !guessButton.hidden;
  skipSongButton.hidden = !skipSongButton.hidden;
  nextSongButton.hidden = !nextSongButton.hidden;
}

function showScreen(screenId) {
  screens.forEach((screen) => {
    const isActive = screen.id === screenId;
    screen.hidden = !isActive;
    screen.classList.toggle("is-active", isActive);
  });
}

filePicker.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) {
    return;
  }

  let reader = new FileReader();  
  reader.addEventListener("load", () => {
    playlist.length=0;
    playlist.push(... parseCSV(reader.result));
    selectNewSong();
  });
  
  reader.readAsText(file, "UTF-8");
});

startButton.addEventListener("click", () => {
  showScreen("players-screen");
});

playersForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (event.currentTarget.checkValidity()) {
    showScreen("ready-screen");
  }
});

readyButton.addEventListener("click", () => {
  showScreen("game-screen");
  document.querySelector("#guess-input").focus();
});

guessSongForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (isMatch(guessInput.value,currentSong.title)) {
    revealSong(true);
    return;
  }

  if (lyricsShownCount < currentSong.lyrics.length) {
    showNextLyric();
  } else {
    revealSong(false);
  }

  guessInput.value = "";
});

skipSongButton.addEventListener("click", () => {
  while (lyricsShownCount < currentSong.lyrics.length) {
    showNextLyric();
  }
  revealSong(false);
});

nextSongButton.addEventListener("click", () => {
  toggleEndOfRoundVisibility();
  selectNewSong();
});

loadDefaultPlaylist();


//TODO : nettoyage du guess (espaces, typos, accents)
//TODO : ajouter un bouton pour skip
//TODO : scoring? calculer + incrémenter du score
//TODO : multi? assigner le score a une personne (menu déroulant truc du genre)
//TODO : multi : attribution des points (choix joueur) uniquement si GG
//TODO : QoL, redémarrer partie, changer nb joueurs
//TODO : stocker score max en local? possibilité de réset score