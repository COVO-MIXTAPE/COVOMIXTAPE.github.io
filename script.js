// --- CONFIGURAZIONE TRACCE ---
const tracks = [
    { title: "INTRO (ISTRUZIONI ALL'USO)", artist: "Dreza, Trav, JayPee", src: "audio/1.INTRO PODCAST.mp3", id: "t01" },
    { title: "WII PARTY", artist: "Dreza, Trav, JayPee", src: "audio/2.WII PARTY.mp3", id: "t02" },
    { title: "PP", artist: "Dreza, Trav, JayPee", src: "audio/3.pp.mp3", id: "t03" },
    { title: "RPB", artist: "Dreza, Trav, JayPee", src: "audio/4.RPB.mp3", id: "t04" },
    { title: "DIANA POR FAVOR (SKIT)", artist: "Dreza, Trav, JayPee", src: "audio/5. diana porfavor skit.mp3", id: "t05" },
    { title: "PO UP THAT LEAN RMX", artist: "Dreza, Trav, JayPee", src: "audio/5.PO UP THAT LEAN.mp3", id: "t06" },
    { title: "DIANA POR FAVOR PT2 (SKIT)", artist: "Dreza, Trav, JayPee", src: "audio/7. diana por favor pt.2.mp3", id: "t07" },
    { title: "SHIVA (SKIT)", artist: "Dreza, Trav, JayPee", src: "audio/8.shiva skit.mp3", id: "t08" },
    { title: "BILLIE EILISH (LEAN NEL BIEBERON)", artist: "Dreza, Trav, JayPee", src: "audio/9.billie eilish (lean nel bieberon).mp3", id: "t09" },
    { title: "U SAE (FEAT. LOTO, STEPHDATREND)", artist: "Dreza, Trav, JayPee feat. Loto, Stephdatrend", src: "audio/10.U SAE (acchiud).mp3", id: "t10" },
    { title: "LA MADAMA (FEAT. LOTO)", artist: "Dreza, Trav, JayPee feat. Loto", src: "audio/11.LA MADAMA.mp3", id: "t11" },
    { title: "VIAGGIO PSICHEDELICO", artist: "Dreza, Trav, JayPee", src: "audio/12.michael jackson.mp3", id: "t12" }
];

// --- VARIABILI DI STATO ---
let currentTrackIndex = 0;
let isPlaying = false;
let audio = new Audio(); // L'oggetto che riproduce i suoni
let isShuffle = false;

// --- SELEZIONE ELEMENTI HTML (DOM) ---
const tracklistEl = document.getElementById('tracklist');
// Player Grande
const playerPopup = document.getElementById('player-popup');
const playBtn = document.getElementById('play-btn');
const titleEl = document.getElementById('current-title');
const artistEl = document.getElementById('current-artist');
const seekSlider = document.getElementById('seek-slider');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
// Mini Player
const miniPlayer = document.getElementById('mini-player');
const miniTitle = document.getElementById('mini-title');
const miniArtist = document.getElementById('mini-artist');
const miniPlayBtn = document.getElementById('mini-play-btn');
const miniInfoArea = document.getElementById('mini-info-area');

// ==================================================
// FUNZIONI PRINCIPALI
// ==================================================

// 1. GENERA LA LISTA VISIVA ALL'AVVIO
tracks.forEach((track, index) => {
    const li = document.createElement('li');
    li.innerText = track.title;
    // Quando clicchi su una traccia, apri il player
    li.addEventListener('click', () => openPlayer(index));
    tracklistEl.appendChild(li);
});

// 2. APRE IL PLAYER GRANDE
function openPlayer(index) {
    miniPlayer.classList.add('hidden'); // Nasconde sempre il mini player

    // Se clicco la stessa traccia che sta già suonando...
    if (currentTrackIndex === index && audio.src) {
        playerPopup.classList.remove('hidden'); // ...apro solo il popup
        if (audio.paused) playAudio(); // Se era in pausa, riparte
        return;
    }

    // Altrimenti, carico la nuova traccia
    currentTrackIndex = index;
    loadTrack(currentTrackIndex);
    playerPopup.classList.remove('hidden');
    playAudio();
}

// 3. CHIUDE IL PLAYER GRANDE (e mostra il mini)
function closeFullPlayer() {
    playerPopup.classList.add('hidden');
    // Mostra il mini player solo se c'è una canzone caricata
    if (audio.src) {
        miniPlayer.classList.remove('hidden');
    }
}

// 4. CARICA I DATI DELLA TRACCIA
function loadTrack(index) {
    const track = tracks[index];
    audio.src = track.src;
    
    // Aggiorna testi Player Grande
    titleEl.innerText = track.title;
    artistEl.innerText = track.artist;
    
    // Aggiorna testi Mini Player
    miniTitle.innerText = track.title;
    miniArtist.innerText = track.artist;
    
    // --- GESTIONE EFFETTO POLIZIA ---
    // Se il titolo contiene "MADAMA", attiva la classe sul body
    if (track.title.includes("MADAMA")) {
        document.body.classList.add('police-mode');
    } else {
        document.body.classList.remove('police-mode');
    }
    // --------------------------------
    
    // Aggiorna info schermata di blocco telefono
    updateMediaSession(track);
}

// 5. PLAY & PAUSA
function playAudio() {
    const playPromise = audio.play();
    // Gestione sicura per evitare errori nei browser moderni
    if (playPromise !== undefined) {
        playPromise.then(_ => {
            isPlaying = true;
            // Aggiorna entrambe le icone
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            miniPlayBtn.innerHTML = '<i class="fas fa-pause"></i>';
        })
        .catch(error => {
            console.log("Autoplay bloccato dal browser.");
            isPlaying = false;
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
            miniPlayBtn.innerHTML = '<i class="fas fa-play"></i>';
        });
    }
}

function pauseAudio() {
    audio.pause();
    isPlaying = false;
    playBtn.innerHTML = '<i class="fas fa-play"></i>';
    miniPlayBtn.innerHTML = '<i class="fas fa-play"></i>';
}

// 6. TRACCIA SUCCESSIVA / PRECEDENTE
function nextTrack() {
    if(isShuffle) {
        currentTrackIndex = Math.floor(Math.random() * tracks.length);
    } else {
        currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
    }
    loadTrack(currentTrackIndex);
    playAudio();
}

function prevTrack() {
    currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    loadTrack(currentTrackIndex);
    playAudio();
}

// ==================================================
// EVENT LISTENERS (COMANDI)
// ==================================================

// Comandi Player Grande
playBtn.addEventListener('click', () => isPlaying ? pauseAudio() : playAudio());
document.getElementById('next-btn').addEventListener('click', nextTrack);
document.getElementById('prev-btn').addEventListener('click', prevTrack);
document.getElementById('close-player').addEventListener('click', closeFullPlayer);
document.getElementById('shuffle-btn').addEventListener('click', function() {
    isShuffle = !isShuffle;
    this.style.color = isShuffle ? 'white' : 'var(--neon-green)';
});

// Comandi Mini Player
miniPlayBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Evita che il click sul bottone apra anche il player grande
    isPlaying ? pauseAudio() : playAudio();
});
miniInfoArea.addEventListener('click', () => {
    // Cliccando sulla barra del mini player, si riapre quello grande
    miniPlayer.classList.add('hidden');
    playerPopup.classList.remove('hidden');
});

// Autoplay: Quando finisce la canzone, passa alla prossima
audio.addEventListener('ended', nextTrack);

// ==================================================
// GESTIONE TIMELINE (BARRA AVANZAMENTO)
// ==================================================
audio.addEventListener('timeupdate', () => {
    if(audio.duration) {
        // Calcola percentuale
        const progress = (audio.currentTime / audio.duration) * 100;
        seekSlider.value = progress;
        
        // Formatta i minuti:secondi
        let mins = Math.floor(audio.currentTime / 60);
        let secs = Math.floor(audio.currentTime % 60);
        if(secs < 10) secs = "0" + secs;
        currentTimeEl.innerText = `${mins}:${secs}`;

        let dMins = Math.floor(audio.duration / 60);
        let dSecs = Math.floor(audio.duration % 60);
        if(dSecs < 10) dSecs = "0" + dSecs;
        durationEl.innerText = `${dMins}:${dSecs}`;
    }
});

// Permette di trascinare la barra per cambiare punto della canzone
seekSlider.addEventListener('input', () => {
    audio.currentTime = (audio.duration / 100) * seekSlider.value;
});

// ==================================================
// INTEGRAZIONE MOBILE (LOCKSCREEN)
// ==================================================
function updateMediaSession(track) {
    if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: track.title,
            artist: track.artist,
            artwork: [{ src: 'images/cover.jpg', sizes: '512x512', type: 'image/jpeg' }]
        });
        navigator.mediaSession.setActionHandler('play', playAudio);
        navigator.mediaSession.setActionHandler('pause', pauseAudio);
        navigator.mediaSession.setActionHandler('previoustrack', prevTrack);
        navigator.mediaSession.setActionHandler('nexttrack', nextTrack);
    }
}