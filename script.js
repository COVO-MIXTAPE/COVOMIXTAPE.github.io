// ==================================================
// 1. GENERA LA LISTA VISIVA (AGGIORNATO CON CONTATORI)
// ==================================================
tracks.forEach((track, index) => {
    const li = document.createElement('li');
    
    // Creiamo il contenitore del Titolo
    const titleSpan = document.createElement('span');
    titleSpan.innerText = track.title;
    
    // Creiamo il contenitore del Numero (Streams)
    const counterSpan = document.createElement('span');
    counterSpan.className = 'list-counter';
    counterSpan.innerHTML = '<i class="fas fa-fire"></i> ...'; // Caricamento
    
    // --- COLLEGAMENTO DATABASE PER OGNI RIGA ---
    // Questo ascolta il numero specifico di QUESTA canzone
    const countRef = ref(db, 'plays/' + track.id);
    onValue(countRef, (snapshot) => {
        const data = snapshot.val();
        // Aggiorna il numero nella lista in tempo reale
        const num = data ? data : 0;
        counterSpan.innerHTML = `<i class="fas fa-fire"></i> ${num}`;
    });
    // -------------------------------------------

    // Uniamo i pezzi dentro la riga
    li.appendChild(titleSpan);
    li.appendChild(counterSpan);

    // Click per aprire il player
    li.addEventListener('click', () => openPlayer(index));
    
    // Aggiungiamo la riga alla lista principale
    tracklistEl.appendChild(li);
});
