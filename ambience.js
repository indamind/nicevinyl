const film = document.querySelector('.film');
const sound = document.querySelector('.sound');
const room = film?.parentElement;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let filmLoading;
async function loadFilm(){
  const pieces = await Promise.all([0,1,2,3,4].map(async n=>{
    const url = film.dataset.film + '.part0' + n + (film.dataset.film === './assets/green' ? '?v=stable1' : '');
    const r = await fetch(url);
    if(!r.ok) throw Error('Background unavailable');
    return r.blob();
  }));
  film.src = URL.createObjectURL(new Blob(pieces,{type:'video/mp4'}));
  runFilm();
}
function runFilm(){
  if(!film) return;
  if (motion.matches || document.hidden) {
    film.pause();
    if (motion.matches) room.classList.remove('running');
  } else if(film.src) film.play().catch(()=>{});
  else if(!filmLoading) filmLoading=loadFilm().catch(()=>{filmLoading=null});

}
film?.addEventListener('playing',()=>room.classList.add('running'));
film?.addEventListener('error',()=>room.classList.remove('running'));
motion.addEventListener('change',runFilm);
runFilm();

new MutationObserver(updateSound).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const preference = 'nicevinyl.gallery.music';
let wanted = true, ctx, gain, source, loading;
try { wanted = localStorage.getItem(preference)!=='off'; } catch {}
function updateSound(){
  const en = document.documentElement.lang === 'en';
  const on = !!(wanted && source && ctx.state==='running');
  sound.setAttribute('aria-pressed',String(on));
  sound.title = on ? (en?'Mute music':'Выключить музыку') : (en?'Play music':'Включить музыку');
  sound.setAttribute('aria-label',sound.title);
}
function playMusic(){
  if(!wanted || document.hidden) return;
  if(!ctx){
    ctx = new AudioContext();
    gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    ctx.onstatechange = updateSound;
  }
  if(ctx.state !== 'running') ctx.resume().catch(updateSound);
  if(!loading && !source){
    loading = fetch(sound.dataset.audio || film.dataset.audio).then(r=>{
      if(!r.ok) throw Error('Music unavailable');
      return r.arrayBuffer();
    }).then(data=>ctx.decodeAudioData(data)).then(buffer=>{
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.start();
      updateSound();
    }).catch(()=>{
      loading = null;
      sound.title = document.documentElement.lang==='en'?'Retry music':'Загрузить музыку ещё раз';
    });
  }
  gain.gain.setTargetAtTime(.8,ctx.currentTime,.045);
  updateSound();
}
sound.addEventListener('click',()=>{
  wanted = sound.getAttribute('aria-pressed')!=='true';
  try { localStorage.setItem(preference,wanted?'on':'off'); } catch {}
  if(wanted) playMusic();
  else gain.gain.setTargetAtTime(0,ctx.currentTime,.018);
  updateSound();
});
function unlock(event){
  if(sound.contains(event.target)) return;
  if(room && !room.classList.contains('running')) runFilm();
  if(wanted && (!source || ctx.state!=='running')) playMusic();
}
document.addEventListener('click',unlock);
document.addEventListener('keydown',unlock);
document.addEventListener('visibilitychange',()=>{
  runFilm();
  if(document.hidden) ctx?.suspend().catch(()=>{});
  else if(wanted) playMusic();
});
updateSound();
playMusic();
