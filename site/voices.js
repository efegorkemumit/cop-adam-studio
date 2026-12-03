(() => {
  const voices = window.studioVoices;
  const by = id => document.getElementById(id);
  const labels = {tr:['Türkçe','Turkish'], en:['İngilizce','English'], de:['Almanca','German'], es:['İspanyolca','Spanish']};
  const t = (tr,en) => document.documentElement.lang === 'en' ? en : tr;
  const pageSize = 10;
  const filterFromUrl = () => Object.hasOwn(labels, location.hash.slice(1)) ? location.hash.slice(1) : 'tr';
  let language = filterFromUrl(), page = 0, active;
  function choose(row, play) {
    if (!row) return;
    const changed = active !== row;
    active = row;
    by('name').textContent = row.name;
    by('model').textContent = t(...labels[row.lang]) + ' · ' + row.engine + ' · ' + row.model;
    by('line').textContent = '“' + row.text + '”';
    by('line').lang = row.lang;
    by('key').value = row.id;
    by('status').textContent = '';
    by('credits').href = 'examples/voice-library/CREDITS.md#' + row.lang;
    if (changed) { by('player').src = row.sample; by('player').load(); }
    if (play) by('player').play().catch(() => { by('status').textContent = t('Oynatıcıdan başlatabilirsin.','Press play on the audio player.'); });
    for (const button of by('rows').children) button.setAttribute('aria-pressed', String(button.dataset.voice === row.id));
  }
  function draw() {
    const distinct = new Set(voices.map(row => row.identity)).size;
    by('total').textContent = distinct + t(' farklı ses',' distinct voices') + ' · ' + voices.length + t(' dinleme örneği',' auditions');
    const query = by('query').value.trim().toLocaleLowerCase('tr');
    const filtered = voices.filter(row => row.lang === language && (row.name+' '+row.id).toLocaleLowerCase('tr').includes(query));
    const pages = Math.ceil(filtered.length/pageSize);
    page = Math.max(0, Math.min(page, pages - 1));
    by('filters').replaceChildren();
    for (const [lang,names] of Object.entries(labels)) {
      const b = document.createElement('button');
      b.textContent = t(...names) + ' · ' + voices.filter(v => v.lang === lang).length;
      b.setAttribute('aria-pressed', String(lang === language));
      b.onclick = () => { selectLanguage(lang); location.hash = lang; };
      by('filters').append(b);
    }
    by('rows').replaceChildren();
    filtered.slice(page*pageSize,(page+1)*pageSize).forEach(row => {
      const b = document.createElement('button');
      b.className = 'vrow'; b.dataset.voice = row.id;
      b.setAttribute('aria-label', t('Dinle · ','Play · ') + row.name);
      b.innerHTML = '<span class="icon" aria-hidden="true">▶</span><b></b><small></small>';
      b.querySelector('b').textContent = row.name;
      b.querySelector('small').textContent = row.id;
      b.onclick = () => choose(row,true);
      by('rows').append(b);
    });
    by('summary').textContent = filtered.length + t(' ses bulundu',' voices found');
    by('page').textContent = pages ? (page+1) + ' / ' + pages : '—';
    by('prev').disabled = page === 0; by('next').disabled = page+1 >= pages;
    document.querySelector('.audition aside').hidden = !filtered.length;
    if (filtered.length) choose(filtered.includes(active) ? active : filtered[page*pageSize],false);
    else { by('player').pause(); }
  }
  function selectLanguage(lang) {
    language = lang;
    page = 0;
    by('query').value = '';
    draw();
  }
  window.addEventListener('hashchange', () => {
    const lang = filterFromUrl();
    if (lang !== language) selectLanguage(lang);
  });
  by('query').oninput = () => { page = 0; draw(); };
  by('prev').onclick = () => { page--; draw(); };
  by('next').onclick = () => { page++; draw(); };
  by('copy').onclick = async () => {
    const key = by('key');
    key.focus(); key.select();
    if (!document.execCommand('copy')) {
      by('status').textContent = t('Kimlik seçildi. Ctrl+C ile kopyala.','ID selected. Press Ctrl+C to copy.');
      try { await navigator.clipboard.writeText(key.value); } catch { return; }
    }
    by('status').textContent = t('Ses kimliği kopyalandı.','Voice ID copied.');
  };
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  draw();
})();