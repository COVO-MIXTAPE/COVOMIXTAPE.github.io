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

    if (track.title === "PP") {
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
}

// --- LEAN PARTICLE SYSTEM ---
function startLeanParticles() {
    const container = document.getElementById('lean-particles');
    const cupContainer = document.querySelector('.cup-container-top'); // Get cup container
    if (!container || !cupContainer) return;

    // 1. CLEAR EXISTING INTERVALS
    if (window.leanMasterInterval) {
        clearInterval(window.leanMasterInterval);
        window.leanMasterInterval = null;
    }
    // Also clear the internal pour interval if it's running (good practice)
    if (window.leanParticleInterval) {
        clearInterval(window.leanParticleInterval);
        window.leanParticleInterval = null;
    }

    // 2. SYNC CSS ANIMATION (Force Reflow)
    // We remove the animation -> force reflow -> add it back
    // This resets the CSS time to 0.
    const animationName = 'pour-cup-rotate'; // Must match CSS
    cupContainer.style.animation = 'none';
    container.offsetHeight; /* trigger reflow */
    cupContainer.style.animation = `${animationName} 5s infinite`;


    // 3. DEFINE POUR CYCLE LOGIC
    // Cup animation is 5 seconds total (aligned with CSS)
    // Pouring happens from 20% to 80% = 1s to 4s
    const animationDuration = 5000;
    const pourStart = 1000; // 20% of 5s
    const pourDuration = 3000; // Durata versamento (approx 60% of 5s)

    const runPourCycle = () => {
        // Wait until pour starts (1s into the cycle)
        setTimeout(() => {
            // Check if we are still in "Lean Mode" (user might have changed track)
            if (!document.getElementById('lean-overlay') ||
                document.getElementById('lean-overlay').classList.contains('hidden')) return;

            // Start Pouring
            window.leanParticleInterval = setInterval(() => {
                for (let i = 0; i < 3; i++) {
                    createParticle(container);
                }
            }, 50);

            // Stop Pouring after duration (at 4s into the cycle)
            setTimeout(() => {
                if (window.leanParticleInterval) {
                    clearInterval(window.leanParticleInterval);
                    window.leanParticleInterval = null;
                }
            }, pourDuration);

        }, pourStart);
    };

    // 4. START LOOPS
    // Run immediately for the first cycle
    runPourCycle();

    // Repeat every 5 seconds
    window.leanMasterInterval = setInterval(() => {
        runPourCycle();
    }, animationDuration);
}

function createParticle(container) {
    const particle = document.createElement('div');
    particle.classList.add('lean-particle');

    // Initial Position (Top Center - relative to container)
    // Find the cover art to spawn above it
    const coverEl = document.querySelector('.cover-art');
    let startX = window.innerWidth / 2; // Fallback to center

    if (coverEl) {
        const coverRect = coverEl.getBoundingClientRect();
        startX = coverRect.left + (coverRect.width / 2) + (Math.random() * 60 - 30); // Center of cover + random spread
    } else {
        startX = window.innerWidth / 2 + (Math.random() * 40 - 20); // Fallback
    }

    // Cup is at top: -40px during pour (cup container top)
    // Cup body is 100px tall, when tilted at 100deg, the mouth/pour point is much higher
    // Estimated pour point is around 10px from viewport top
    const startY = -20; // Lowered spawn point slightly to better match cup mouth visual

    // START X ADJUSTMENT:
    // When cup rotates 100deg, mouth is to the left/right depending on rotation origin.
    // Assuming rotate(100deg) moves mouth to the left.
    // Let's adjust slightly left
    // startX = startX - 20; 

    particle.style.left = startX + 'px';
    particle.style.top = startY + 'px';

    // Random Size
    const size = Math.random() * 5 + 3; // 3px to 8px
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';

    container.appendChild(particle);

    // Physics
    let velocityX = (Math.random() * 2 - 1); // Drift L/R
    let velocityY = Math.random() * 2 + 2; // Initial fall speed
    let gravity = 0.5; // Acceleration

    const loop = setInterval(() => {
        // Update Position
        velocityY += gravity;

        const currentTop = parseFloat(particle.style.top);
        const currentLeft = parseFloat(particle.style.left);

        let newTop = currentTop + velocityY;
        let newLeft = currentLeft + velocityX;

        // Collision Detection targets
        // const titleEl = document.getElementById('current-title'); // CHANGED: Ignore Title
        const coverEl = document.querySelector('.cover-art');
        const obstacles = [coverEl]; // Only Cover Art

        obstacles.forEach(obs => {
            if (!obs) return;
            const rect = obs.getBoundingClientRect();

            // Check intersection logic (simplified)
            // Particle is a point (approximated)
            // LANDING HEIGHT ADJUSTMENT: "About 1 cm higher"
            // Increased from 40 to 80 to simulate landing higher (on "top" of imaginary object)
            const virtualTop = rect.top - 80;

            if (newTop > virtualTop && newTop < rect.bottom &&
                newLeft > rect.left && newLeft < rect.right) {

                // Collision Hit!
                // Bounce UP/SIDEWAYS
                velocityY = -velocityY * 0.6; // Dampened bounce
                velocityX = (Math.random() * 10 - 5); // Splash sideways

                // Teleport slightly out of collision to prevent sticking
                newTop = virtualTop - 5;
            }
        });

        particle.style.top = newTop + 'px';
        particle.style.left = newLeft + 'px';

        // Cleanup
        if (newTop > window.innerHeight) {
            clearInterval(loop);
            particle.remove();
        }
    }, 20); // 50fps Physics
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
    // Speed between 2 and 5 pixels per frame
    let vx = (Math.random() * 3 + 2) * (Math.random() > 0.5 ? 1 : -1);
    let vy = (Math.random() * 3 + 2) * (Math.random() > 0.5 ? 1 : -1);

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
