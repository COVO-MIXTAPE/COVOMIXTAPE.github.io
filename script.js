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
    { title: "MICHAEL JACKSON", artist: "Dreza, Trav, JayPee", src: "audio/12.michael jackson.mp3", id: "t12" }
];

// VARIABILI
let currentTrackIndex = 0;
let isPlaying = false;
let audio = new Audio();
let isShuffle = false;
let hasStreamCounted = false; // Flag per i 30 secondi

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

// 2. GESTIONE TASTO INDIETRO
window.addEventListener('popstate', (event) => {
    if (!playerPopup.classList.contains('hidden')) {
        closeFullPlayer(true);
    }
});

// 3. APERTURA PLAYER
function openPlayer(index, autoPlay = true) {
    miniPlayer.classList.add('hidden');

    if (playerPopup.classList.contains('hidden')) {
        history.pushState({ playerOpen: true }, "", "");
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

// 4. CHIUSURA PLAYER
function closeFullPlayer(fromHistory = false) {
    if (!fromHistory) {
        history.back();
        return;
    }
    playerPopup.classList.add('hidden');
    document.body.classList.remove('player-open');
    if (audio.src) miniPlayer.classList.remove('hidden');
}

function loadTrack(index) {
    hasStreamCounted = false; // Reset 30s counter

    const track = tracks[index];
    audio.src = track.src;

    titleEl.innerText = track.title;
    artistEl.innerText = track.artist;
    miniTitle.innerText = track.title;
    miniArtist.innerText = track.artist;

    // Database Live (Lettura)
    if (countDisplay) {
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

    // Modalità Lean
    const leanOverlay = document.getElementById('lean-overlay');

    // Stop any existing particle system
    if (window.leanParticleInterval) {
        clearInterval(window.leanParticleInterval);
        window.leanParticleInterval = null;
    }
    // Remove existing particles
    const particleContainer = document.getElementById('lean-particles');
    if (particleContainer) particleContainer.innerHTML = '';

    if (track.title.includes("LEAN")) { // Cerca "LEAN" nel titolo
        if (leanOverlay) leanOverlay.classList.remove('hidden');
        // Start Particle System
        startLeanParticles();
    } else {
        if (leanOverlay) leanOverlay.classList.add('hidden');
    }

    // Modalità Wii Party
    const wiiOverlay = document.getElementById('wii-overlay');
    if (track.title.includes("WII")) {
        if (wiiOverlay) wiiOverlay.classList.remove('hidden');
    } else {
        if (wiiOverlay) wiiOverlay.classList.add('hidden');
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
    if (isShuffle) {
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
        try { await navigator.share(shareData); } catch (err) { }
    } else {
        navigator.clipboard.writeText(shareUrl);
        alert("Link copiato negli appunti!");
    }
}

// LISTENERS
playBtn.addEventListener('click', () => isPlaying ? pauseAudio() : playAudio());
document.getElementById('next-btn').addEventListener('click', nextTrack);
document.getElementById('prev-btn').addEventListener('click', prevTrack);
closeBtn.addEventListener('click', () => closeFullPlayer(false));

document.getElementById('shuffle-btn').addEventListener('click', function () {
    isShuffle = !isShuffle;
    this.style.color = isShuffle ? 'white' : 'var(--neon-green)';
});
if (shareBtn) shareBtn.addEventListener('click', shareTrack);

miniPlayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isPlaying ? pauseAudio() : playAudio();
});
miniInfoArea.addEventListener('click', () => {
    miniPlayer.classList.add('hidden');
    if (playerPopup.classList.contains('hidden')) {
        history.pushState({ playerOpen: true }, "", "");
    }
    document.body.classList.add('player-open');
    playerPopup.classList.remove('hidden');
});

audio.addEventListener('ended', nextTrack);

// --- LOGICA 30 SECONDI ---
audio.addEventListener('timeupdate', () => {

    // Se siamo oltre i 30 secondi e non abbiamo ancora contato
    if (audio.currentTime > 30 && !hasStreamCounted) {
        hasStreamCounted = true; // Blocca doppio conteggio

        const trackId = tracks[currentTrackIndex].id;
        const countRef = ref(db, 'plays/' + trackId);
        runTransaction(countRef, (currentPlays) => {
            return (currentPlays || 0) + 1;
        });
        console.log("Stream +1 su Firebase");
    }

    // Progress Bar
    if (audio.duration) {
        const progress = (audio.currentTime / audio.duration) * 100;
        seekSlider.value = progress;

        let mins = Math.floor(audio.currentTime / 60);
        let secs = Math.floor(audio.currentTime % 60);
        if (secs < 10) secs = "0" + secs;
        currentTimeEl.innerText = `${mins}:${secs}`;

        let dMins = Math.floor(audio.duration / 60);
        let dSecs = Math.floor(audio.duration % 60);
        if (dSecs < 10) dSecs = "0" + dSecs;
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
} 
 / /   - - -   L E A N   P A R T I C L E   S Y S T E M   - - -  
 f u n c t i o n   s t a r t L e a n P a r t i c l e s ( )   {  
         c o n s t   c o n t a i n e r   =   d o c u m e n t . g e t E l e m e n t B y I d ( ' l e a n - p a r t i c l e s ' ) ;  
         i f   ( ! c o n t a i n e r )   r e t u r n ;  
  
         w i n d o w . l e a n P a r t i c l e I n t e r v a l   =   s e t I n t e r v a l ( ( )   = >   {  
                 / /   S p a w n   m u l t i p l e   p a r t i c l e s   a t   o n c e   f o r   " h e a v y   r a i n "   e f f e c t  
                 f o r   ( l e t   i   =   0 ;   i   <   3 ;   i + + )   {  
                         c r e a t e P a r t i c l e ( c o n t a i n e r ) ;  
                 }  
         } ,   5 0 ) ;   / /   E v e r y   5 0 m s  
 }  
  
 f u n c t i o n   c r e a t e P a r t i c l e ( c o n t a i n e r )   {  
         c o n s t   p a r t i c l e   =   d o c u m e n t . c r e a t e E l e m e n t ( ' d i v ' ) ;  
         p a r t i c l e . c l a s s L i s t . a d d ( ' l e a n - p a r t i c l e ' ) ;  
  
         / /   I n i t i a l   P o s i t i o n   ( T o p   C e n t e r   -   r e l a t i v e   t o   c o n t a i n e r )  
         / /   C u p   i s   a t   t o p :   - 4 0 p x .   L e t ' s   s p a w n   n e a r   t h e r e .  
         / /   C o n t a i n e r   i s   f u l l   s c r e e n   f i x e d / a b s o l u t e .    
         / /   W e   a s s u m e   c u p   i s   h o r i z o n t a l l y   c e n t e r e d .  
         c o n s t   s t a r t X   =   w i n d o w . i n n e r W i d t h   /   2   +   ( M a t h . r a n d o m ( )   *   4 0   -   2 0 ) ;   / /   R a n d o m   s p r e a d  
         c o n s t   s t a r t Y   =   6 0 ;   / /   S l i g h t l y   d o w n   f r o m   t o p  
  
         p a r t i c l e . s t y l e . l e f t   =   s t a r t X   +   ' p x ' ;  
         p a r t i c l e . s t y l e . t o p   =   s t a r t Y   +   ' p x ' ;  
  
         / /   R a n d o m   S i z e  
         c o n s t   s i z e   =   M a t h . r a n d o m ( )   *   5   +   3 ;   / /   3 p x   t o   8 p x  
         p a r t i c l e . s t y l e . w i d t h   =   s i z e   +   ' p x ' ;  
         p a r t i c l e . s t y l e . h e i g h t   =   s i z e   +   ' p x ' ;  
  
         c o n t a i n e r . a p p e n d C h i l d ( p a r t i c l e ) ;  
  
         / /   P h y s i c s  
         l e t   v e l o c i t y X   =   ( M a t h . r a n d o m ( )   *   2   -   1 ) ;   / /   D r i f t   L / R  
         l e t   v e l o c i t y Y   =   M a t h . r a n d o m ( )   *   2   +   2 ;   / /   I n i t i a l   f a l l   s p e e d  
         l e t   g r a v i t y   =   0 . 5 ;   / /   A c c e l e r a t i o n  
  
         c o n s t   l o o p   =   s e t I n t e r v a l ( ( )   = >   {  
                 / /   U p d a t e   P o s i t i o n  
                 v e l o c i t y Y   + =   g r a v i t y ;  
  
                 c o n s t   c u r r e n t T o p   =   p a r s e F l o a t ( p a r t i c l e . s t y l e . t o p ) ;  
                 c o n s t   c u r r e n t L e f t   =   p a r s e F l o a t ( p a r t i c l e . s t y l e . l e f t ) ;  
  
                 l e t   n e w T o p   =   c u r r e n t T o p   +   v e l o c i t y Y ;  
                 l e t   n e w L e f t   =   c u r r e n t L e f t   +   v e l o c i t y X ;  
  
                 / /   C o l l i s i o n   D e t e c t i o n   t a r g e t s  
                 c o n s t   t i t l e E l   =   d o c u m e n t . g e t E l e m e n t B y I d ( ' c u r r e n t - t i t l e ' ) ;  
                 c o n s t   c o v e r E l   =   d o c u m e n t . q u e r y S e l e c t o r ( ' . c o v e r - a r t ' ) ;  
                 c o n s t   o b s t a c l e s   =   [ t i t l e E l ,   c o v e r E l ] ;  
  
                 o b s t a c l e s . f o r E a c h ( o b s   = >   {  
                         i f   ( ! o b s )   r e t u r n ;  
                         c o n s t   r e c t   =   o b s . g e t B o u n d i n g C l i e n t R e c t ( ) ;  
  
                         / /   C h e c k   i n t e r s e c t i o n   l o g i c   ( s i m p l i f i e d )  
                         / /   P a r t i c l e   i s   a   p o i n t   ( a p p r o x i m a t e d )  
                         i f   ( n e w T o p   >   r e c t . t o p   & &   n e w T o p   <   r e c t . b o t t o m   & &  
                                 n e w L e f t   >   r e c t . l e f t   & &   n e w L e f t   <   r e c t . r i g h t )   {  
  
                                 / /   C o l l i s i o n   H i t !  
                                 / /   B o u n c e   U P / S I D E W A Y S  
                                 v e l o c i t y Y   =   - v e l o c i t y Y   *   0 . 6 ;   / /   D a m p e n e d   b o u n c e  
                                 v e l o c i t y X   =   ( M a t h . r a n d o m ( )   *   1 0   -   5 ) ;   / /   S p l a s h   s i d e w a y s  
  
                                 / /   T e l e p o r t   s l i g h t l y   o u t   o f   c o l l i s i o n   t o   p r e v e n t   s t i c k i n g  
                                 n e w T o p   =   r e c t . t o p   -   5 ;  
                         }  
                 } ) ;  
  
                 p a r t i c l e . s t y l e . t o p   =   n e w T o p   +   ' p x ' ;  
                 p a r t i c l e . s t y l e . l e f t   =   n e w L e f t   +   ' p x ' ;  
  
                 / /   C l e a n u p  
                 i f   ( n e w T o p   >   w i n d o w . i n n e r H e i g h t )   {  
                         c l e a r I n t e r v a l ( l o o p ) ;  
                         p a r t i c l e . r e m o v e ( ) ;  
                 }  
         } ,   2 0 ) ;   / /   5 0 f p s   P h y s i c s  
 }  
 