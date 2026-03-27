/* ══════════════════════════════════════════════
   app.js — SONIX Music Player
══════════════════════════════════════════════ */

// ── DATA ──────────────────────────────────────
const tracks = [
  { id: 1,  title: 'Neon Drift',          artist: 'Parallax Sound', album: 'Ultrawave',     genre: 'electronic', duration: 213, cover: 'https://picsum.photos/seed/neon/80',  liked: false, played: true  },
  { id: 2,  title: 'Late Nights',         artist: 'Cleo Vance',     album: 'Indigo Hours',  genre: 'jazz',       duration: 187, cover: 'https://picsum.photos/seed/late/80',  liked: true,  played: true  },
  { id: 3,  title: 'Cascade',             artist: 'Aero Bloom',     album: 'Soft Signal',   genre: 'ambient',    duration: 254, cover: 'https://picsum.photos/seed/casc/80',  liked: false, played: false },
  { id: 4,  title: 'City Grammar',        artist: 'DUSK MVMT',      album: 'Street Syntax', genre: 'hiphop',     duration: 198, cover: 'https://picsum.photos/seed/city/80',  liked: true,  played: true  },
  { id: 5,  title: 'Iris Protocol',       artist: 'Parallax Sound', album: 'Ultrawave',     genre: 'electronic', duration: 237, cover: 'https://picsum.photos/seed/iris/80',  liked: false, played: false },
  { id: 6,  title: 'Velvet Underground',  artist: 'Miles & Co',     album: 'Blue Room',     genre: 'jazz',       duration: 301, cover: 'https://picsum.photos/seed/velv/80',  liked: false, played: true  },
  { id: 7,  title: 'Shoreline',           artist: 'Aero Bloom',     album: 'Soft Signal',   genre: 'ambient',    duration: 192, cover: 'https://picsum.photos/seed/shor/80',  liked: true,  played: false },
  { id: 8,  title: 'Crown Frequency',     artist: 'DUSK MVMT',      album: 'Street Syntax', genre: 'hiphop',     duration: 215, cover: 'https://picsum.photos/seed/crow/80',  liked: false, played: false },
  { id: 9,  title: 'Static Garden',       artist: 'Parallax Sound', album: 'Echo Depth',    genre: 'electronic', duration: 266, cover: 'https://picsum.photos/seed/stat/80',  liked: true,  played: true  },
  { id: 10, title: 'Tender Machinery',    artist: 'Cleo Vance',     album: 'Indigo Hours',  genre: 'jazz',       duration: 228, cover: 'https://picsum.photos/seed/tend/80',  liked: false, played: true  },
  { id: 11, title: 'Deep Theta',          artist: 'Aero Bloom',     album: 'Float',         genre: 'ambient',    duration: 312, cover: 'https://picsum.photos/seed/deep/80',  liked: false, played: false },
  { id: 12, title: 'Block Party Flow',    artist: 'DUSK MVMT',      album: 'Street Syntax', genre: 'hiphop',     duration: 181, cover: 'https://picsum.photos/seed/bloc/80',  liked: true,  played: false },
];

const playlists = [
  { name: 'Morning Focus',   ids: [3, 7, 11],    color: '#4c8cc9' },
  { name: 'Late Night Ride', ids: [1, 4, 5, 9],  color: '#c9984c' },
  { name: 'Jazz & Sips',     ids: [2, 6, 10],    color: '#9b4cc9' },
  { name: 'Street Energy',   ids: [4, 8, 12],    color: '#c94c7a' },
];

// ── STATE ─────────────────────────────────────
const state = {
  currentIndex:    -1,
  isPlaying:       false,
  shuffle:         false,
  repeat:          false,
  volume:          0.7,
  muted:           false,
  currentTime:     0,
  filteredTracks:  [...tracks],
  searchQuery:     '',
  genreFilter:     'all',
  viewMode:        'all',   // 'all' | 'liked' | 'recent' | 'playlist'
  currentPlaylist: null,
  progressInterval: null,
};

// ── HELPERS ───────────────────────────────────
function fmtTime(s) {
  const m   = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

// ── SIDEBAR PLAYLISTS ─────────────────────────
function renderPlaylists() {
  const el = document.getElementById('playlist-list');
  el.innerHTML = playlists.map((p, i) => `
    <div class="playlist-item ${state.viewMode === 'playlist' && state.currentPlaylist === i ? 'active' : ''}"
         onclick="loadPlaylist(${i})">
      <div class="playlist-dot" style="background:${p.color}; box-shadow:0 0 6px ${p.color}88"></div>
      <span class="playlist-name">${p.name}</span>
      <span class="playlist-count">${p.ids.length}</span>
    </div>
  `).join('');
}

// ── FILTER LOGIC ──────────────────────────────
function getFilteredTracks() {
  let list = tracks;

  if (state.viewMode === 'liked') {
    list = tracks.filter(t => t.liked);
  } else if (state.viewMode === 'recent') {
    list = tracks.filter(t => t.played);
  } else if (state.viewMode === 'playlist' && state.currentPlaylist !== null) {
    const ids = playlists[state.currentPlaylist].ids;
    list = ids.map(id => tracks.find(t => t.id === id)).filter(Boolean);
  }

  if (state.genreFilter !== 'all') {
    list = list.filter(t => t.genre === state.genreFilter);
  }

  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(t =>
      t.title.toLowerCase().includes(q)  ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q)
    );
  }

  return list;
}

// ── RENDER TRACK LIST ─────────────────────────
function renderTracks() {
  state.filteredTracks = getFilteredTracks();
  const el = document.getElementById('trackList');

  if (!state.filteredTracks.length) {
    el.innerHTML = `
      <div class="empty">
        <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
          <path d="M9 18V5l12-2v13"/>
          <circle cx="6"  cy="18" r="3"/>
          <circle cx="18" cy="16" r="3"/>
        </svg>
        <p>No tracks found</p>
      </div>`;
    return;
  }

  el.innerHTML = state.filteredTracks.map((t, i) => {
    const isCurrent =
      state.currentIndex !== -1 &&
      state.filteredTracks[state.currentIndex]?.id === t.id &&
      state.isPlaying;

    return `
      <div class="track-row ${isCurrent ? 'playing' : ''}"
           onclick="playTrack(${i})"
           style="animation-delay:${i * 0.03}s">

        <div class="track-num">
          <span class="track-num-static">${i + 1}</span>
          <div class="playing-bars"><span></span><span></span><span></span></div>
        </div>

        <div class="track-thumb">
          <img src="${t.cover}" alt="" loading="lazy">
        </div>

        <div class="track-info">
          <div class="track-title">${t.title}</div>
          <div class="track-artist">${t.artist}</div>
        </div>

        <div class="track-album">${t.album}</div>
        <div class="track-duration">${fmtTime(t.duration)}</div>

        <div class="track-like">
          <button class="like-btn ${t.liked ? 'liked' : ''}" onclick="toggleLike(event, ${t.id})">
            <svg fill="${t.liked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
            </svg>
          </button>
        </div>
      </div>`;
  }).join('');
}

// ── PLAYBACK ──────────────────────────────────
function playTrack(index) {
  const track = state.filteredTracks[index];
  if (!track) return;

  clearInterval(state.progressInterval);

  state.currentIndex = index;
  state.isPlaying    = true;
  state.currentTime  = 0;

  // Mark as played in source data
  const orig = tracks.find(t => t.id === track.id);
  if (orig) orig.played = true;

  // Update player bar
  document.getElementById('nowTitle').textContent   = track.title;
  document.getElementById('nowArtist').textContent  = track.artist;
  document.getElementById('nowThumb').src           = track.cover;
  document.getElementById('totalTime').textContent  = fmtTime(track.duration);
  document.getElementById('progressFill').style.width = '0%';
  document.getElementById('currentTime').textContent = '0:00';
  updatePlayIcon();

  // Simulate progress (500 ms ticks = 0.5 s of track time)
  state.progressInterval = setInterval(() => {
    if (!state.isPlaying) return;

    state.currentTime += 0.5;

    if (state.currentTime >= track.duration) {
      state.currentTime = track.duration;
      clearInterval(state.progressInterval);
      handleTrackEnd();
      return;
    }

    const pct = (state.currentTime / track.duration) * 100;
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('currentTime').textContent  = fmtTime(Math.floor(state.currentTime));
  }, 500);

  renderTracks();
  renderPlaylists();
}

function handleTrackEnd() {
  if (state.repeat) {
    playTrack(state.currentIndex);
  } else {
    nextTrack();
  }
}

function togglePlay() {
  if (state.currentIndex === -1) {
    if (state.filteredTracks.length) playTrack(0);
    return;
  }
  state.isPlaying = !state.isPlaying;
  updatePlayIcon();
}

function updatePlayIcon() {
  const icon = document.getElementById('playIcon');
  icon.innerHTML = state.isPlaying
    ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'
    : '<path d="M8 5v14l11-7z"/>';
}

function nextTrack() {
  if (!state.filteredTracks.length) return;
  const next = state.shuffle
    ? Math.floor(Math.random() * state.filteredTracks.length)
    : (state.currentIndex + 1) % state.filteredTracks.length;
  playTrack(next);
}

function prevTrack() {
  if (!state.filteredTracks.length) return;
  if (state.currentTime > 3) {
    // Restart current track if more than 3 s in
    state.currentTime = 0;
    return;
  }
  const prev = state.currentIndex <= 0
    ? state.filteredTracks.length - 1
    : state.currentIndex - 1;
  playTrack(prev);
}

function toggleShuffle() {
  state.shuffle = !state.shuffle;
  document.getElementById('shuffleBtn').classList.toggle('active', state.shuffle);
}

function toggleRepeat() {
  state.repeat = !state.repeat;
  document.getElementById('repeatBtn').classList.toggle('active', state.repeat);
}

function seekTo(e) {
  if (state.currentIndex === -1) return;
  const rect  = e.currentTarget.getBoundingClientRect();
  const pct   = (e.clientX - rect.left) / rect.width;
  const track = state.filteredTracks[state.currentIndex];

  state.currentTime = pct * track.duration;
  document.getElementById('progressFill').style.width = (pct * 100) + '%';
  document.getElementById('currentTime').textContent  = fmtTime(Math.floor(state.currentTime));
}

// ── VOLUME ────────────────────────────────────
function setVolume(e) {
  const rect  = e.currentTarget.getBoundingClientRect();
  state.volume = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  state.muted  = state.volume === 0;
  document.getElementById('volFill').style.width = (state.volume * 100) + '%';
  updateVolIcon();
}

function toggleMute() {
  state.muted = !state.muted;
  document.getElementById('volFill').style.width = state.muted ? '0%' : (state.volume * 100) + '%';
  updateVolIcon();
}

function updateVolIcon() {
  const icon = document.getElementById('volIcon');
  if (state.muted || state.volume === 0) {
    icon.innerHTML = `
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <line x1="23" y1="9"  x2="17" y2="15"/>
      <line x1="17" y1="9"  x2="23" y2="15"/>`;
  } else if (state.volume < 0.4) {
    icon.innerHTML = `
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <path d="M15.54 8.46a5 5 0 010 7.07"/>`;
  } else {
    icon.innerHTML = `
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>`;
  }
}

// ── SEARCH & FILTER ───────────────────────────
function doSearch(q) {
  state.searchQuery = q;
  state.viewMode    = 'all';
  updateSectionTitle();
  renderTracks();
}

function filterGenre(genre, el) {
  state.genreFilter = genre;
  state.searchQuery = '';
  state.viewMode    = 'all';

  document.getElementById('searchInput').value = '';
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  if (el) el.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.nav-item')[0].classList.add('active');

  updateSectionTitle();
  renderTracks();
}

function filterLiked() {
  state.viewMode    = 'liked';
  state.genreFilter = 'all';
  state.searchQuery = '';

  document.getElementById('searchInput').value = '';
  document.querySelectorAll('.nav-item').forEach((n, i) => n.classList.toggle('active', i === 1));
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));

  updateSectionTitle();
  renderTracks();
  renderPlaylists();
}

function filterRecent() {
  state.viewMode    = 'recent';
  state.genreFilter = 'all';
  state.searchQuery = '';

  document.getElementById('searchInput').value = '';
  document.querySelectorAll('.nav-item').forEach((n, i) => n.classList.toggle('active', i === 2));
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));

  updateSectionTitle();
  renderTracks();
  renderPlaylists();
}

function loadPlaylist(i) {
  state.viewMode       = 'playlist';
  state.currentPlaylist = i;
  state.genreFilter    = 'all';
  state.searchQuery    = '';

  document.getElementById('searchInput').value = '';
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));

  updateSectionTitle();
  renderTracks();
  renderPlaylists();
}

function updateSectionTitle() {
  const el = document.getElementById('sectionTitle');

  if (state.viewMode === 'liked') {
    el.innerHTML = 'LIKED <span>SONGS</span>';
    return;
  }
  if (state.viewMode === 'recent') {
    el.innerHTML = 'RECENTLY <span>PLAYED</span>';
    return;
  }
  if (state.viewMode === 'playlist') {
    el.innerHTML = `<span>${playlists[state.currentPlaylist].name.toUpperCase()}</span>`;
    return;
  }
  if (state.genreFilter !== 'all') {
    el.innerHTML = `${state.genreFilter.toUpperCase()} <span>TRACKS</span>`;
    return;
  }
  if (state.searchQuery) {
    el.innerHTML = `RESULTS FOR <span>"${state.searchQuery}"</span>`;
    return;
  }
  el.innerHTML = 'ALL <span>TRACKS</span>';
}

function toggleLike(e, id) {
  e.stopPropagation();
  const t = tracks.find(t => t.id === id);
  if (t) t.liked = !t.liked;
  renderTracks();
}

// ── INIT ──────────────────────────────────────
renderPlaylists();
renderTracks();
document.getElementById('volFill').style.width = (state.volume * 100) + '%';