import { getMusic, fileUrl, bucketFor } from './supabase.js';

const $ = s => document.querySelector(s);

export async function initMusic() {
  const tracks = (await getMusic()).filter(t => t.is_active !== false);
  const player = $('#musicPlayer');
  if (!tracks.length) { player.classList.add('hidden'); return; }

  const audio = new Audio();
  audio.preload = 'none';
  audio.volume = +$('#mpVolume').value;

  let idx = 0;
  let urls = [];

  for (const t of tracks) {
    urls.push(await fileUrl(bucketFor.music, t.file_path));
  }
  const playable = tracks.map((t, i) => ({ ...t, url: urls[i] })).filter(t => t.url);
  if (!playable.length) { player.classList.add('hidden'); return; }

  const setTrack = i => {
    idx = (i + playable.length) % playable.length;
    const t = playable[idx];
    audio.src = t.url;
    $('#mpTitle').textContent = t.title;
    $('#mpArtist').textContent = t.artist || 'Forever & Always';
    document.title = `${t.title} ♪ Forever & Always`;
  };

  const setPlaying = p => {
    player.classList.toggle('playing', p);
    $('#mpPlay').textContent = p ? '⏸' : '▶';
  };

  $('#mpPlay').addEventListener('click', async () => {
    if (audio.paused) {
      try { await audio.play(); } catch { /* browser block */ }
    } else {
      audio.pause();
    }
  });
  $('#mpNext').addEventListener('click', () => { setTrack(idx + 1); if (!audio.paused) audio.play().catch(() => {}); });
  $('#mpPrev').addEventListener('click', () => { setTrack(idx - 1); if (!audio.paused) audio.play().catch(() => {}); });
  audio.addEventListener('ended', () => { setTrack(idx + 1); audio.play().catch(() => {}); });
  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  $('#mpVolume').addEventListener('input', e => { audio.volume = +e.target.value; });

  setTrack(0);
}
