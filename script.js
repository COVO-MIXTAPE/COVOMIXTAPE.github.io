// --- IMPORT FIREBASE ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getDatabase, ref, onValue, runTransaction } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

// --- CONFIGURAZIONE ---
const firebaseConfig = {
  apiKey: "AIzaSyDUvL7Oe2Z-Bd87t_L7fZE-cqVxIyvVrUI",
  authDomain: "covostats-69eba.firebaseapp.com",
  databaseURL: "https://covostats-69eba-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "covostats-69eba",
  storageBucket: "covostats-69eba.firebasestorage.app",
  messagingSenderId: "695676738396",
  appId: "1:695676738396:web:0e8a25aa1564e901ccbf99",
  measurementId: "G-8VSVYHSEKW"
};

// Inizializza
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// --- TRACCE ---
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

// VARIABILI
let currentTrackIndex = 0;
let isPlaying = false;
let audio = new Audio();
let isShuffle = false;
let hasStreamCounted = false; // NUOVA VARIABILE DI CONTROLLO

// DOM
const tracklistEl = document.getElementById('tracklist');
const playerPopup = document.getElementById('player-popup');
const playBtn = document.getElementById('play-btn');
const titleEl = document.getElementById('current-title');
const artistEl = document.getElementById('current-artist');
const countDisplay = document.getElementById('count-display'); 
const seekSlider = document.getElementById('seek-slider');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const miniPlayer = document.getElementById('mini-player');
const miniTitle = document.getElementById('mini-title');
const miniArtist = document.getElementById('mini-artist');
const miniPlayBtn = document.getElementById('mini-play-btn');
const miniInfoArea = document.getElementById('mini-info-area');
const shareBtn = document.getElementById('share-btn');
const closeBtn = document.getElementById('close-player');

// 1. GENERA LISTA
tracks.forEach((track, index) => {
    const li = document.createElement('li');
    li.innerText = track.title; 
    li.addEventListener('click', () => openPlayer(index));
    tracklistEl.appendChild(li);
});

<<<<<<< Updated upstream
// 2. GESTIONE TASTO INDIETRO (HISTORY API)
window.addEventListener('popstate', (event) => {
    // Se il tasto indietro viene premuto e il player è aperto, lo chiudiamo
    if (!playerPopup.classList.contains('hidden')) {
        closeFullPlayer(true); // true = non fare history.back() di nuovo
=======
// 2. GESTIONE TASTO INDIETRO
window.addEventListener('popstate', (event) => {
    if (!playerPopup.classList.contains('hidden')) {
        closeFullPlayer(true); 
>>>>>>> Stashed changes
    }
});

// 3. APERTURA PLAYER
function openPlayer(index, autoPlay = true) {
    miniPlayer.classList.add('hidden'); 
    
<<<<<<< Updated upstream
    // Se il player è chiuso, AGGIUNGIAMO UNO STATO ALLA STORIA
    // Così se premi indietro, torni "qui" (player chiuso) invece di uscire
=======
>>>>>>> Stashed changes
    if (playerPopup.classList.contains('hidden')) {
        history.pushState({playerOpen: true}, "", "");
    }

    document.body.classList.add('player-open');

    if (currentTrackIndex === index && audio.src) {
        playerPopup.classList.remove('hidden');
        if (autoPlay && audio.paused) playAudio();
        return;
    }

    currentTrackIndex = index;
    loadTrack(currentTrackIndex);
    playerPopup.classList.remove('hidden');
    
    if (autoPlay) playAudio();
}

<<<<<<< Updated upstream
// 4. CHIUSURA PLAYER
function closeFullPlayer(fromHistory = false) {
    // Se clicco la freccetta, simulo il tasto indietro
    if (!fromHistory) {
        history.back();
        return; // Ci penserà l'evento 'popstate' a chiudere graficamente
    }

    // Chiude graficamente il player
=======
function closeFullPlayer(fromHistory = false) {
    if (!fromHistory) {
        history.back();
        return; 
    }
>>>>>>> Stashed changes
    playerPopup.classList.add('hidden');
    document.body.classList.remove('player-open');
    if (audio.src) miniPlayer.classList.remove('hidden');
}

function loadTrack(index) {
    // RESETTIAMO IL CONTATORE PER LA NUOVA TRACCIA
    hasStreamCounted = false; 

    const track = tracks[index];
    audio.src = track.src;
    
    titleEl.innerText = track.title;
    artistEl.innerText = track.artist;
    miniTitle.innerText = track.title;
    miniArtist.innerText = track.artist;
    
<<<<<<< Updated upstream
    // Database Firebase
=======
    // Database Firebase (Lettura)
>>>>>>> Stashed changes
    if(countDisplay) {
        countDisplay.innerText = "..."; 
        const countRef = ref(db, 'plays/' + track.id);
        onValue(countRef, (snapshot) => {
            const data = snapshot.val();
            countDisplay.innerText = data ? data : 0;
        });
    }

    // Modalità Polizia
    if (track.title.includes("MADAMA")) {
        document.body.classList.add('police-mode');
    } else {
        document.body.classList.remove('police-mode');
    }
    
    updateMediaSession(track);
}

function playAudio() {
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.then(_ => {
            isPlaying = true;
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            miniPlayBtn.innerHTML = '<i class="fas fa-pause"></i>';
            
<<<<<<< Updated upstream
            // Incrementa Stream
            const trackId = tracks[currentTrackIndex].id;
            const countRef = ref(db, 'plays/' + trackId);
            runTransaction(countRef, (currentPlays) => {
                return (currentPlays || 0) + 1;
            });
=======
            // NOTA: HO RIMOSSO IL CODICE DI FIREBASE DA QUI.
            // ORA SI TROVA DENTRO 'timeupdate' (vedi sotto)
>>>>>>> Stashed changes

        }).catch(error => {
            console.log("Autoplay blocked");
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

// Condivisione
async function shareTrack() {
    const track = tracks[currentTrackIndex];
    const shareUrl = window.location.origin + window.location.pathname + '?track=' + track.id;
    const shareData = { title: 'Covo Mixtape', text: `Ascolta "${track.title}" su Covo Mixtape 🔥`, url: shareUrl };

    if (navigator.share) {
        try { await navigator.share(shareData); } catch (err) {}
    } else {
        navigator.clipboard.writeText(shareUrl);
        alert("Link copiato negli appunti!");
    }
}

// LISTENERS
playBtn.addEventListener('click', () => isPlaying ? pauseAudio() : playAudio());
document.getElementById('next-btn').addEventListener('click', nextTrack);
document.getElementById('prev-btn').addEventListener('click', prevTrack);
<<<<<<< Updated upstream

// QUI C'È IL LISTENER PER LA FRECCETTA (Usa closeFullPlayer senza argomenti -> fa history.back)
=======
>>>>>>> Stashed changes
closeBtn.addEventListener('click', () => closeFullPlayer(false));

document.getElementById('shuffle-btn').addEventListener('click', function() {
    isShuffle = !isShuffle;
    this.style.color = isShuffle ? 'white' : 'var(--neon-green)';
});
if(shareBtn) shareBtn.addEventListener('click', shareTrack);

miniPlayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isPlaying ? pauseAudio() : playAudio();
});
miniInfoArea.addEventListener('click', () => {
    miniPlayer.classList.add('hidden');
<<<<<<< Updated upstream
    // Quando riapro dal mini-player, aggiungo di nuovo lo stato alla storia
=======
>>>>>>> Stashed changes
    if (playerPopup.classList.contains('hidden')) {
        history.pushState({playerOpen: true}, "", "");
    }
    document.body.classList.add('player-open');
    playerPopup.classList.remove('hidden');
});

audio.addEventListener('ended', nextTrack);

<<<<<<< Updated upstream
=======
// --- AGGIORNAMENTO TEMPO E CONTEGGIO STREAM ---
>>>>>>> Stashed changes
audio.addEventListener('timeupdate', () => {
    
    // 1. LOGICA CONTEGGIO 30 SECONDI
    // Se la canzone ha superato i 30 secondi E non l'abbiamo ancora contata:
    if (audio.currentTime > 30 && !hasStreamCounted) {
        hasStreamCounted = true; // Blocca ulteriori conteggi per questa sessione
        
        // Esegui la transazione su Firebase
        const trackId = tracks[currentTrackIndex].id;
        const countRef = ref(db, 'plays/' + trackId);
        runTransaction(countRef, (currentPlays) => {
            return (currentPlays || 0) + 1;
        });
        console.log("Stream registrato (+30s)");
    }

    // 2. GESTIONE PROGRESS BAR (Standard)
    if(audio.duration) {
        const progress = (audio.currentTime / audio.duration) * 100;
        seekSlider.value = progress;
        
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

seekSlider.addEventListener('input', () => {
    audio.currentTime = (audio.duration / 100) * seekSlider.value;
});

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
