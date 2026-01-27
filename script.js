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
    { title: "INTRO (ISTRUZIONI ALL'USO)", artist: "Dreza, Trav, JayPee", src: "audio/1. INTRO PODCAST(ISTRUZIONI ALL'USO).mp3", id: "t01" },
    { title: "WII PARTY", artist: "Dreza, Trav, JayPee", src: "audio/2. WII PARTY.mp3", id: "t02" },
    { title: "PP", artist: "Dreza, Trav, JayPee", src: "audio/3. PP.mp3", id: "t03" },
    { title: "RPB", artist: "Dreza, Trav, JayPee", src: "audio/4. RPB.mp3", id: "t04" },
    { title: "PO UP THAT LEAN RMX", artist: "Dreza, Trav, JayPee", src: "audio/5. PO UP THAT LEAN RMX.mp3", id: "t05" },
    { title: "SHIVA SKIT", artist: "Dreza, Trav, JayPee", src: "audio/6. SHIVA SKIT.mp3", id: "t06" },
    { title: "BILLIE EILISH (LEAN NEL BIEBERON)", artist: "Dreza, Trav, JayPee", src: "audio/7. BILLIE EILISH(LEAN NEL BIEBERON).mp3", id: "t07" },
    { title: "U SAE (FEAT. LOTO, STEPHDATREND)", artist: "Dreza, Trav, JayPee feat. Loto, Stephdatrend", src: "audio/8. U SAE.mp3", id: "t08" },
    { title: "LA MADAMA (FEAT. LOTO)", artist: "Dreza, Trav, JayPee feat. Loto", src: "audio/9. LA MADAMA.mp3", id: "t09" },
    { title: "BITCH MONEY TALK (BONUS)", artist: "Dreza, Trav, JayPee", src: "audio/10. BITCH MONEY TALK (BONUS).mp3", id: "t10" },
    { title: "MILKA COOKIE (BONUS)", artist: "Dreza, Trav, JayPee", src: "audio/11. MILKA COOKIE (BONUS).mp3", id: "t11" },
    { title: "TOO DOG (BONUS)", artist: "Dreza, Trav, JayPee", src: "audio/12. TOO DOG (BONUS).mp3", id: "t12" }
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
    if (window.leanMasterInterval) {
        clearInterval(window.leanMasterInterval);
        window.leanMasterInterval = null;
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

    // Modalità Fiat 600 Drift (PP)
    stopFiatAnimation(); // Clear logic

    if (track.title.includes("PP")) {
        startFiatAnimation();
    }

    // Modalità Palms (U SAE)
    const palmsOverlay = document.getElementById('palms-overlay');
    if (track.title.includes("SAE")) {
        if (palmsOverlay) palmsOverlay.classList.remove('hidden');
    } else {
        if (palmsOverlay) palmsOverlay.classList.add('hidden');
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

    // Se siamo oltre i 30 secondi (o 10 per gli skit) e non abbiamo ancora contato
    const currentTrack = tracks[currentTrackIndex];
    // Check if it's a skit
    const isSkit = currentTrack.title.toUpperCase().includes("SKIT");
    const threshold = isSkit ? 10 : 30;

    if (audio.currentTime > threshold && !hasStreamCounted) {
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
}

// --- LEAN PARTICLE SYSTEM ---
let activeLeanParticles = [];
let leanAnimationFrame = null;

function startLeanParticles() {
    const container = document.getElementById('lean-particles');
    const cupContainer = document.querySelector('.cup-container-top'); // Get cup container
    if (!container || !cupContainer) return;

    // 1. CLEAR EXISTING SYSTEM
    if (window.leanMasterInterval) {
        clearInterval(window.leanMasterInterval);
        window.leanMasterInterval = null;
    }
    if (window.leanParticleInterval) {
        clearInterval(window.leanParticleInterval);
        window.leanParticleInterval = null;
    }
    if (leanAnimationFrame) {
        cancelAnimationFrame(leanAnimationFrame);
        leanAnimationFrame = null;
    }

    // Clear array and DOM
    activeLeanParticles = [];
    container.innerHTML = '';

    // 2. SYNC CSS ANIMATION (Force Reflow)
    const animationName = 'pour-cup-rotate';
    cupContainer.style.animation = 'none';
    container.offsetHeight; /* trigger reflow */
    cupContainer.style.animation = `${animationName} 5s infinite`;


    // 3. START RENDER LOOP (Single Loop for all particles)
    updateLeanParticles();

    // 4. DEFINE POUR CYCLE LOGIC
    const animationDuration = 5000;
    const pourStart = 1000; // 20% of 5s
    const pourDuration = 3000; // (approx 60% of 5s)

    const runPourCycle = () => {
        setTimeout(() => {
            // Check if we are still in "Lean Mode"
            if (!document.getElementById('lean-overlay') ||
                document.getElementById('lean-overlay').classList.contains('hidden')) return;

            // Start Spawning
            window.leanParticleInterval = setInterval(() => {
                for (let i = 0; i < 3; i++) {
                    createParticle(container);
                }
            }, 50);

            // Stop Spawning
            setTimeout(() => {
                if (window.leanParticleInterval) {
                    clearInterval(window.leanParticleInterval);
                    window.leanParticleInterval = null;
                }
            }, pourDuration);

        }, pourStart);
    };

    // 5. START LOGIC LOOPS
    runPourCycle();
    window.leanMasterInterval = setInterval(() => {
        runPourCycle();
    }, animationDuration);
}

function stopLeanParticles() {
    if (window.leanMasterInterval) clearInterval(window.leanMasterInterval);
    if (window.leanParticleInterval) clearInterval(window.leanParticleInterval);
    if (leanAnimationFrame) cancelAnimationFrame(leanAnimationFrame);
    activeLeanParticles = [];

    // Clean DOM
    const container = document.getElementById('lean-particles');
    if (container) container.innerHTML = '';
}

function createParticle(container) {
    const particle = document.createElement('div');
    particle.classList.add('lean-particle');

    // 1. DYNAMIC START POSITION
    // 1. DYNAMIC START POSITION (LOCAL COORDINATES)
    // Container is now .cover-art (250x250)
    // Cup is relative to this container

    // Center of cover art (width 250 / 2 = 125)
    // USER REQUEST: "sposta lean a destra 10px". Prev was -75. Now -65.
    let startX = 125 - 65 + (Math.random() * 4 - 2);

    // Fix visibility: start below cup body (-100 to 0).
    // USER REQUEST: Raise start to cup level (approx -80 relative to cover).
    // USER REQUEST: Raise slightly more (fine tuning). Now -95.
    let startY = -95;

    particle.style.left = startX + 'px';
    particle.style.top = startY + 'px';

    // Random Size
    const size = Math.random() * 5 + 3;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';

    container.appendChild(particle);

    // Initial Velocity
    const velocityX = (Math.random() * 2 - 1); // Drift L/R
    const velocityY = Math.random() * 2 + 2; // Initial fall speed

    // Add to Active Array
    activeLeanParticles.push({
        element: particle,
        x: startX,
        y: startY,
        vx: velocityX,
        vy: velocityY,
        createdAt: Date.now()
    });
}

function updateLeanParticles() {
    const gravity = 0.5;
    // Container is .cover-art (250x250 usually)
    const coverWidth = 250;
    const coverHeight = 250;

    // Iterate backwards to allow safe removal
    for (let i = activeLeanParticles.length - 1; i >= 0; i--) {
        const p = activeLeanParticles[i];

        // Physics
        p.vy += gravity;
        p.x += p.vx;
        p.y += p.vy;

        // Collision Detection (LOCAL COORDINATES)
        // Floor level: -40 (relative to cover top Y=0).
        // User said "atterra troppo in basso".
        // Prev was 20. Before that -20.
        // Fix landing: Lower floor to bottom of cover art (250).
        // USER REQUEST: Land on the frame (glow box). Box is 250px.
        const floorLevel = 240;

        // Check if hitting the floor from above
        if (p.y > floorLevel && p.y < floorLevel + 20 && p.vy > 0) {
            // Check horizontal bounds (roughly within cover width)
            if (p.x > 0 && p.x < coverWidth) {
                // Bounce
                p.vy = -p.vy * 0.5; // Dampen
                p.vx = (Math.random() * 4 - 2); // Spread
                p.y = floorLevel - 1; // Reset position to avoid sticking

                // Apply friction
                p.vx *= 0.9;
            }
        }

        // Render
        p.element.style.transform = `translate(${p.x}px, ${p.y}px)`;
        // Also update standard props if mixed usage persists, but transform is primary
        p.element.style.top = p.y + 'px';
        p.element.style.left = p.x + 'px';

        // Cleanup
        // Kill if falls way below container OR older than 10 seconds
        const now = Date.now();
        if (p.y > coverHeight + 200 || (now - p.createdAt > 10000)) {
            if (p.element.parentNode) p.element.parentNode.removeChild(p.element);
            activeLeanParticles.splice(i, 1);
        }
    }

    if (activeLeanParticles.length > 0 || (document.getElementById('lean-overlay') && !document.getElementById('lean-overlay').classList.contains('hidden'))) {
        leanAnimationFrame = requestAnimationFrame(updateLeanParticles);
    }
}



// --- INIT APP (Deep Link) ---
const urlParams = new URLSearchParams(window.location.search);
const sharedTrackId = urlParams.get('track');

if (sharedTrackId) {
    const trackIndex = tracks.findIndex(t => t.id === sharedTrackId);
    if (trackIndex !== -1) {
        // Delay slightly to ensure DOM is ready? (Usually fine at end of module)
        // But we need to make sure interaction policies allow it? (Autoplay might fail without interaction)
        // 'openPlayer' calls 'playAudio', which handles the promise catch.
        openPlayer(trackIndex, true);
    }
}

// --- FIAT 600 ANIMATION (Wandering Physics) ---
function startFiatAnimation() {
    const container = document.getElementById('fiat-drift-overlay');
    const car = document.getElementById('fiat-car-img');
    if (!container || !car) return;

    container.classList.remove('hidden');

    // Initial Position (Random)
    let x = Math.random() * (window.innerWidth - 150);
    let y = Math.random() * (window.innerHeight - 150);

    // Initial Velocity (Random Speed & Direction)
    // Speed between 2 and 5 pixels per frame for X
    let vx = (Math.random() * 3 + 2) * (Math.random() > 0.5 ? 1 : -1);
    // Slower vertical speed (0.5 to 1.5 pixels per frame)
    let vy = (Math.random() * 1 + 0.5) * (Math.random() > 0.5 ? 1 : -1);

    function update() {
        if (!window.fiatAnimationFrame) return;

        // Apply Velocity
        x += vx;
        y += vy;

        // Boundary Checks (Bounce)
        const maxX = window.innerWidth - 150; // Car width approx
        const maxY = window.innerHeight - 100; // Car height approx

        let bouncedX = false;

        if (x <= 0) {
            x = 0;
            vx = -vx; // Bounce Right
            bouncedX = true;
        } else if (x >= maxX) {
            x = maxX;
            vx = -vx; // Bounce Left
            bouncedX = true;
        }

        if (y <= 0) {
            y = 0;
            vy = -vy;
        } else if (y >= maxY) {
            y = maxY;
            vy = -vy;
        }

        // Apply visual Flip based on direction
        // If moving Right (vx > 0) -> Standard (scaleX(1))
        // If moving Left (vx < 0) -> Mirrored (scaleX(-1))
        // NOTE: User said it was backwards. Try inverting natural state?
        // Let's assume default image faces LEFT.
        // If vx > 0 (Right), needs scaleX(-1).
        // If vx < 0 (Left), needs scaleX(1).
        // Trial matches User Request: "va al contrario in entrambe le direzioni" -> Simply INVERT current logic.

        if (vx > 0) {
            car.style.transform = 'scaleX(-1)'; // Moving Right, Face Right
        } else {
            car.style.transform = 'scaleX(1)'; // Moving Left, Face Left
        }

        // Render
        car.style.left = x + 'px';
        car.style.top = y + 'px';

        window.fiatAnimationFrame = requestAnimationFrame(update);
    }

    // Start Loop
    window.fiatAnimationFrame = requestAnimationFrame(update);
}

function stopFiatAnimation() {
    const container = document.getElementById('fiat-drift-overlay');
    if (container) container.classList.add('hidden');

    if (window.fiatAnimationFrame) {
        cancelAnimationFrame(window.fiatAnimationFrame);
        window.fiatAnimationFrame = null;
    }
}
