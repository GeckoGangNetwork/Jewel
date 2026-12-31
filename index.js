
const form = document.getElementById('uploadForm');
const template = document.getElementById('Jewel-case');
const library = document.querySelector('.library');
const libraryContent = document.getElementById('libraryContent');
const emptyLibraryMessage = document.getElementById('emptyLibraryMessage');
const closeLibrary = document.getElementById('closeLibrary');
const navButton = document.querySelector('.taskbar img');
const libraryOpen = document.getElementById('libraryOpen');
const appLibrary = document.querySelector('.apps');
const uploadApp = document.querySelector('.uploadApp');
const closeUpload = document.getElementById('closeUpload');
const uploadOpen = document.getElementById('uploadOpen');
const audioPlayer = document.getElementById('audioPlayer');
const nowPlaying = document.getElementById('nowPlaying');
const musicPlayer = document.querySelector('.music-player');
const closePlayer = document.getElementById('closePlayer');
const welcomeWindow = document.querySelector('.welcomeWindow');
const closeWelcome = document.getElementById('closeWelcome');
const playPause = document.getElementById('playPause');
const nextTrack = document.getElementById('nextTrack');
const previousTrack = document.getElementById('previousTrack');
const seekBar = document.getElementById('seekBar');
const currentTimeDisplay = document.getElementById('currentTime');
const durationDisplay = document.getElementById('duration');
const playerArtwork = document.getElementById('playerArtwork');

let currentMusic = [];
let currentTrack = 0;
let currentAudioURL = null;

const dbRequest = indexedDB.open('JewelDB', 1);

const dbPromise = new Promise((resolve, reject) => {
    dbRequest.onupgradeneeded = function(event) {
        const db = event.target.result;

        db.createObjectStore('albums', {
            keyPath: 'id'
        });
    };

    dbRequest.onsuccess = function() {
        resolve(dbRequest.result);
    };

    dbRequest.onerror = function() {
        reject(dbRequest.error);
    };
});

async function saveCD(album) {
    const db = await dbPromise;

    return new Promise((resolve, reject) => {
        const transaction = db.transaction('albums', 'readwrite');
        const store = transaction.objectStore('albums');
        const request = store.add(album);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

async function getCDs() {
    const db = await dbPromise;

    return new Promise((resolve, reject) => {
        const transaction = db.transaction('albums', 'readonly');
        const store = transaction.objectStore('albums');
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function formatTime(time) {
    if (!Number.isFinite(time)) return '0:00';

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

async function playTrack(index) {
    if (index < 0 || index >= currentMusic.length) return;

    currentTrack = index;

    const track = currentMusic[index];

    if (currentAudioURL) {
        URL.revokeObjectURL(currentAudioURL);
    }

    currentAudioURL = URL.createObjectURL(track);

    audioPlayer.src = currentAudioURL;
    audioPlayer.load();

    nowPlaying.textContent = track.name;

    seekBar.value = 0;
    currentTimeDisplay.textContent = '0:00';
    durationDisplay.textContent = '0:00';

    musicPlayer.style.display = 'flex';

    try {
        await audioPlayer.play();
    } catch (error) {
        console.error('Playback error:', error);
    }
}

playPause.addEventListener('click', () => {
    if (currentMusic.length === 0) return;

    if (audioPlayer.paused) {
        if (!audioPlayer.src) {
            playTrack(currentTrack);
        } else {
            audioPlayer.play().catch(error => {
                console.error('Playback error:', error);
            });
        }
    } else {
        audioPlayer.pause();
    }
});

audioPlayer.addEventListener('play', () => {
    playPause.innerHTML = '<i class="fa-solid fa-pause"></i>';
});

audioPlayer.addEventListener('pause', () => {
    playPause.innerHTML = '<i class="fa-solid fa-play"></i>';
});

nextTrack.addEventListener('click', () => {
    if (currentTrack + 1 < currentMusic.length) {
        playTrack(currentTrack + 1);
    }
});

previousTrack.addEventListener('click', () => {
    if (currentTrack > 0) {
        playTrack(currentTrack - 1);
    }
});

audioPlayer.addEventListener('ended', () => {
    if (currentTrack + 1 < currentMusic.length) {
        playTrack(currentTrack + 1);
    }
});

audioPlayer.addEventListener('timeupdate', () => {
    if (!Number.isFinite(audioPlayer.duration)) return;

    seekBar.value =
        (audioPlayer.currentTime / audioPlayer.duration) * 100;

    currentTimeDisplay.textContent = formatTime(audioPlayer.currentTime);
});

audioPlayer.addEventListener('loadedmetadata', () => {
    durationDisplay.textContent = formatTime(audioPlayer.duration);
});

seekBar.addEventListener('input', () => {
    if (!Number.isFinite(audioPlayer.duration)) return;

    audioPlayer.currentTime =
        (seekBar.value / 100) * audioPlayer.duration;
});

function displayCD(album) {
    const card = template.content.cloneNode(true);
    const cardDiv = card.querySelector('.cd-card');
    const image = URL.createObjectURL(album.artwork);

    cardDiv.querySelector('img').src = image;

    cardDiv.addEventListener('click', () => {
    currentMusic = album.music;
    currentTrack = 0;

    playerArtwork.src = URL.createObjectURL(album.artwork);

    playTrack(0);
});

    libraryContent.appendChild(card);
    emptyLibraryMessage.hidden = true;
}

async function loadLibrary() {
    try {
        const albums = await getCDs();

        libraryContent.innerHTML = '';

        albums.forEach(album => displayCD(album));

        emptyLibraryMessage.hidden = albums.length > 0;

    } catch (error) {
        console.error('Failed to load library:', error);
    }
}

form.addEventListener('submit', async function(event) {
    event.preventDefault();

    const albumArt = document.getElementById('albumArt').files[0];

    const albumMusic = Array.from(
        document.getElementById('albumMusic').files
    );

    if (!albumArt || albumMusic.length === 0) return;

    const album = {
        id: crypto.randomUUID(),
        artwork: albumArt,
        music: albumMusic
    };

    try {
        await saveCD(album);

        displayCD(album);
        form.reset();

    } catch (error) {
        console.error('Could not save CD:', error);
        alert('There was a problem saving your CD.');
    }
});

loadLibrary();

closeLibrary.addEventListener('click', () => {
    library.style.display = 'none';
});

closeUpload.addEventListener('click', () => {
    uploadApp.style.display = 'none';
});

closePlayer.addEventListener('click', () => {
    musicPlayer.style.display = 'none';
});

navButton.addEventListener('click', () => {
    if (appLibrary.style.display === 'flex') {
        appLibrary.style.display = 'none';
    } else {
        appLibrary.style.display = 'flex';
    }
});

libraryOpen.addEventListener('click', () => {
    library.style.display = 'flex';
    appLibrary.style.display = 'none';
});

uploadOpen.addEventListener('click', () => {
    uploadApp.style.display = 'flex';
    appLibrary.style.display = 'none';
});
closeWelcome.addEventListener('click', () => {
    welcomeWindow.style.display = 'none';
});

musicPlayerOpen.addEventListener('click', () => {
    musicPlayer.style.display = 'flex';
    appLibrary.style.display = 'none';
});

function dragElement(element, handle) {
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;

    handle.addEventListener('mousedown', (event) => {
        if (event.target.closest('#closeLibrary, #closeUpload, #closePlayer')) {
            return;
        }

        event.preventDefault();

        startX = event.clientX;
        startY = event.clientY;

        initialLeft = element.offsetLeft;
        initialTop = element.offsetTop;

        function drag(event) {
            element.style.left = initialLeft + event.clientX - startX + 'px';
            element.style.top = initialTop + event.clientY - startY + 'px';
        }

        function stopDragging() {
            document.removeEventListener('mousemove', drag);
            document.removeEventListener('mouseup', stopDragging);
        }

        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', stopDragging);
    });
}

dragElement(library, document.querySelector('.libraryheader'));
dragElement(uploadApp, document.querySelector('.uploadheader'));
dragElement(musicPlayer, document.querySelector('.playerHeader'));
