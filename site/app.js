(() => {
  const q = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const video = q('#takeVideo'), audio = q('#takeAudio');
  let lang = 'tr', take = 'a', mode = 'video', saved = '', switchIndex = 0;
  function read(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function remember(key, value) { try { localStorage.setItem(key,value); } catch {} }
  function showChoice() {
    const label = q('#choiceState');
    if (label) label.textContent = saved ? (lang === 'tr' ? 'Seçimin: ' : 'Your pick: ') + saved.toUpperCase() : '';
  }
  function language(value) {
    lang = value === 'en' ? 'en' : 'tr';
    document.documentElement.lang = lang;
    all('[data-lang]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
    all('a[href]').forEach(a => {
      const original = a.getAttribute('href');
      if (!/\.html(?:[?#]|$)/.test(original)) return;
      const url = new URL(original,location.href);
      url.searchParams.set('lang',lang);
      a.href = url.href;
    });
    showChoice();
  }
  language(new URLSearchParams(location.search).get('lang') || read('copAdam.lang'));
  all('[data-lang]').forEach(b => b.addEventListener('click',() => {
    language(b.dataset.lang); remember('copAdam.lang',lang);
    const url = new URL(location.href);url.searchParams.set('lang',lang);
    try { history.replaceState({},'',url); } catch {}
  }));
  if (!video || !audio) return;
  const captions = q('track[data-src]');
  if (captions) captions.src = location.protocol === 'file:'
    ? URL.createObjectURL(new Blob([window.relayCaptions], {type:'text/vtt'}))
    : captions.dataset.src;
  const current = () => mode === 'video' ? video : audio;
  function select(newTake,newMode) {
    if (newTake === take && newMode === mode) return;
    const seq = ++switchIndex;
    const old = current(), resume = !old.paused && !old.ended;
    const position = newTake === take && !old.ended ? old.currentTime : 0;
    video.pause(); audio.pause();
    if (newTake !== take) {
      video.src = 'examples/voices/'+newTake+'.mp4';
      audio.src = 'examples/voices/'+newTake+'.wav';
    }
    take = newTake; mode = newMode;
    video.hidden = mode !== 'video'; q('#listenPane').hidden = mode !== 'audio';
    all('[data-take]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.take===take)));
    all('[data-mode]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    const next = current();
    const start = () => {
      if (seq !== switchIndex) return;
      next.currentTime = Math.min(position, Number.isFinite(next.duration) ? next.duration : position);
      if (resume) next.play().catch(()=>{});
    };
    if (next.readyState >= 1) start(); else next.addEventListener('loadedmetadata',start,{once:true});
  }
  all('[data-take]').forEach(b=> b.addEventListener('click',()=>select(b.dataset.take,mode)));
  all('[data-mode]').forEach(b=> b.addEventListener('click',()=>select(take,b.dataset.mode)));
  const previous = read('copAdam.take');
  if (['a','b'].includes(previous)) { saved=previous; select(saved,mode); }
  q('#saveTake').addEventListener('click',()=>{ saved=take; remember('copAdam.take',take); showChoice(); });
  all('audio,video').forEach(player=>player.addEventListener('play',()=>{
    all('audio,video').forEach(other=>{if(other!==player)other.pause();});
  }));
  showChoice();
})();