const filePicker = document.getElementById("file-picker");
const screens = document.querySelectorAll(".screen");
const startButton = document.getElementById("start-button");
const readyButton = document.getElementById("ready-button");
const nextSongButton = document.getElementById("next-song-button");
const skipSongButton = document.getElementById("skip-song-button");
const guessButton = document.getElementById("guess-form-button");
const guessInput = document.getElementById("guess-input");
const guessSongForm = document.getElementById("guess-form");
const playerList = document.getElementById("player-list");
const playerListContainer = document.getElementById("player-list-container");
const playersForm = document.getElementById("players-form");
const playerNamesForm = document.getElementById("player-names-form");
const playerNameFields = document.getElementById("player-name-fields");
const playersBackButton = document.getElementById("players-back-button");
const songDifficulty = document.getElementById("song-difficulty");
const songTheme = document.getElementById("song-theme");
const displayedLyrics = document.getElementById("lyrics-list");

const playlist = [];
const defaultCSVFile = "default.csv";
let currentSong = { artist:"", title:"", difficulty:1, theme:"Non renseigné", lyrics:[] };
let players = [];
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

function setupPlayerNameInputFields(count) {
  playerNameFields.replaceChildren();

  for (let index = 0; index < count; index++) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    const playerNumber = index + 1;
    label.htmlFor = `player-name-${playerNumber}`;
    label.textContent = `Joueur ${playerNumber}`;
    input.type = "text";
    input.id = `player-name-${playerNumber}`;
    input.name = "player-name";
    input.required = true;
    input.placeholder = `Nom du joueur ${playerNumber}`;
    playerNameFields.append(label, input);
  }
}

function setDisplayedPlayerList() {
  playerList.replaceChildren();

  players.forEach((player) => {
    const item = document.createElement("li");
    item.textContent = `${player.name}`;
    playerList.appendChild(item);
  });

  playerListContainer.hidden = players.length === 0;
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
  if (!playersForm.checkValidity()) {
    playersForm.reportValidity();
    return;
  }

  const playerCount = Number(new FormData(playersForm).get("player-count"));
  setupPlayerNameInputFields(playerCount);
  playersForm.hidden = true;
  playerNamesForm.hidden = false;
});

playerNamesForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!playerNamesForm.checkValidity()) {
    playerNamesForm.reportValidity();
    return;
  }

  const nameInputs = playerNameFields.querySelectorAll('input[name="player-name"]');
  players = Array.from(nameInputs, (input) => ({name: input.value.trim()}));
  if (players.some((player) => player.name.length === 0)) {
    nameInputs.forEach((input) => {
      input.required = true;
      input.value = input.value.trim();
    });
    return;
  }

  setDisplayedPlayerList();
  showScreen("ready-screen");
});

playersBackButton.addEventListener("click", () => {
  playerNamesForm.hidden = true;
  playersForm.hidden = false;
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


//TODO : scoring? calculer + incrémenter du score
//TODO : multi? assigner le score a une personne (menu déroulant truc du genre)
//TODO : multi : attribution des points (choix joueur) uniquement si GG
//TODO : QoL, redémarrer partie, changer nb joueurs
//TODO : stocker score max en local? possibilité de réset score