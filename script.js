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

// VARIABILI GLOBALI
let currentTrackIndex = 0;
let isPlaying = false;
let audio = new Audio();
let isShuffle = false;

// ELEMENTI DOM
const tracklistEl = document.getElementById('tracklist');
const playerPopup = document.getElementById('player-popup');
const playBtn = document.getElementById('play-btn');
const titleEl = document.getElementById('current-title');
const artistEl = document.getElementById('current-artist');
const seekSlider = document.getElementById('seek-slider');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const miniPlayer = document.getElementById('mini-player');
const miniTitle = document.getElementById('mini-title');
const miniArtist = document.getElementById('mini-artist');
const miniPlayBtn = document.getElementById('mini-play-btn');
const miniInfoArea = document.getElementById('mini-info-area');
const shareBtn = document.getElementById('share-btn'); // Nuovo bottone

// 1. GENERA LA LISTA VISIVA
tracks.forEach((track, index) => {
    const li = document.createElement('li');
    li.innerText = track.title;
    li.addEventListener('click', () => openPlayer(index));
    tracklistEl.appendChild(li);
});

// 2. FUNZIONE "DEEP LINKING" (Parte all'avvio)
// Controlla se nell'URL c'è ?track=t05 e fa partire quella canzone
window.addEventListener('load', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const trackId = urlParams.get('track');

    if (trackId) {
        const foundIndex = tracks.findIndex(t => t.id === trackId);
        if (foundIndex !== -1) {
            // Trovato! Apri il player ma NON far partire l'audio in automatico 
            // (i browser bloccano l'audio automatico appena apri un sito)
            openPlayer(foundIndex, false); 
        }
    }
});

// 3. APERTURA PLAYER
// Ho aggiunto un parametro "autoPlay" per gestire l'apertura da link
function openPlayer(index, autoPlay = true) {
    miniPlayer.classList.add('hidden'); 
    document.body.classList.add('player-open');

    if (currentTrackIndex === index && audio.src) {
        playerPopup.classList.remove('hidden');
        if (autoPlay && audio.paused) playAudio();
        return;
    }

    currentTrackIndex = index;
    loadTrack(currentTrackIndex);
    playerPopup.classList.remove('hidden');
    
    if (autoPlay) {
        playAudio();
    }
}

function closeFullPlayer() {
    playerPopup.classList.add('hidden');
    document.body.classList.remove('player-open');
    if (audio.src) {
        miniPlayer.classList.remove('hidden');
    }
}

function loadTrack(index) {
    const track = tracks[index];
    audio.src = track.src;
    
    titleEl.innerText = track.title;
    artistEl.innerText = track.artist;
    miniTitle.innerText = track.title;
    miniArtist.innerText = track.artist;
    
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

// --- NUOVA FUNZIONE CONDIVISIONE ---
async function shareTrack() {
    const track = tracks[currentTrackIndex];
    // Crea il link specifico: tuosito.com/?track=t01
    const shareUrl = window.location.origin + window.location.pathname + '?track=' + track.id;
    
    // Dati da condividere
    const shareData = {
        title: 'Covo Mixtape',
        text: `Ascolta "${track.title}" su Covo Mixtape 💿`,
        url: shareUrl
    };

    // Prova a usare la condivisione nativa del telefono
    if (navigator.share) {
        try {
            await navigator.share(shareData);
            console.log('Condiviso con successo');
        } catch (err) {
            console.log('Errore condivisione:', err);
        }
    } else {
        // Fallback per PC: Copia negli appunti
        navigator.clipboard.writeText(shareUrl);
        alert("Link copiato negli appunti! Incollalo su IG.");
    }
}

// EVENT LISTENERS
playBtn.addEventListener('click', () => isPlaying ? pauseAudio() : playAudio());
document.getElementById('next-btn').addEventListener('click', nextTrack);
document.getElementById('prev-btn').addEventListener('click', prevTrack);
document.getElementById('close-player').addEventListener('click', closeFullPlayer);
document.getElementById('shuffle-btn').addEventListener('click', function() {
    isShuffle = !isShuffle;
    this.style.color = isShuffle ? 'white' : 'var(--neon-green)';
});

// Listener per il tasto share
shareBtn.addEventListener('click', shareTrack);

miniPlayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isPlaying ? pauseAudio() : playAudio();
});
miniInfoArea.addEventListener('click', () => {
    miniPlayer.classList.add('hidden');
    document.body.classList.add('player-open');
    playerPopup.classList.remove('hidden');
});

audio.addEventListener('ended', nextTrack);

audio.addEventListener('timeupdate', () => {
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
