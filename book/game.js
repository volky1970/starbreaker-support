(() => {
 const $=s=>document.querySelector(s)
 const audio=$('audio'), play=$('.dws-play'), label=$('.dws-play span'), reset=$('.dws-reset'), scrub=$('.dws-bar input'), time=$('time')
 const de=document.documentElement.lang==='de', paragraphs=[...document.querySelectorAll('p[data-start]')]
 const lang=(a,b)=>de?a:b
 function clock(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
 function show(){
  const at=audio.currentTime, playing=!audio.paused&&!audio.ended
  if(Number.isFinite(audio.duration)) scrub.max=audio.duration
  time.textContent=clock(Math.ceil(Math.max(0,+scrub.max-at)))
  scrub.value=at
  scrub.setAttribute('aria-valuetext',clock(Math.floor(at))+lang(' von ',' of ')+clock(Math.ceil(scrub.max)))
  label.textContent=playing?'Pause':audio.ended?lang('Nochmal','Replay'):at?lang('Weiter','Resume'):lang('Vorlesen','Read aloud')
  play.classList.toggle('playing',playing)
  paragraphs.forEach((p,i)=>p.classList.toggle('is-speaking',playing&&at>=+p.dataset.start&&(!paragraphs[i+1]||at<+paragraphs[i+1].dataset.start)))
 }
 const start=()=>audio.play().catch(e=>{if(e.name!=='AbortError'){$('.dws-error').textContent=lang('Ton konnte nicht geladen werden.','Unable to load audio.');audio.controls=true}})
 play.addEventListener('click',()=>audio.paused?start():audio.pause())
 reset.addEventListener('click',()=>{audio.currentTime=0;start()})
 scrub.addEventListener('input',()=>{audio.currentTime=+scrub.value;show()})
 for(const kind of ['loadedmetadata','timeupdate','play','pause','ended','seeked']) audio.addEventListener(kind,show)
 audio.controls=false
 $('.dws-bar').hidden=false
 show()
})()
