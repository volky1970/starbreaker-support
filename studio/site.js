(() => {
  const $ = (s, root=document) => root.querySelector(s)
  const $$ = (s, root=document) => [...root.querySelectorAll(s)]
  const root = new URL('../',document.currentScript.src)
  const rtl = document.documentElement.dir === 'rtl'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const nav = $('#nav'), menu = $('button.menu'), locales = $('.lang')
  function showMenu(open) {
    menu.setAttribute('aria-expanded', String(open))
    nav.classList.toggle('open', open)
    if (open) locales.open = false
  }
  menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')))
  document.addEventListener('click', e => {
    if (!locales.contains(e.target)) locales.open = false
    if (!menu.contains(e.target)) showMenu(false)
  })
  document.addEventListener('focusin', e => {
    if (!locales.contains(e.target)) locales.open = false
    if (!menu.contains(e.target) && !nav.contains(e.target)) showMenu(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (locales.open) {locales.open=false; $('summary',locales).focus()}
      if (nav.classList.contains('open')) {showMenu(false); menu.focus()}
    }
    if (e.key==='Tab' && !e.shiftKey && nav.classList.contains('open') && menu.contains(e.target)) {
      e.preventDefault()
      $('a',nav).focus()
    }
  })
  const mark = () => {
    for(const a of $$('a',nav)){
      const current=a.hash===(location.hash||'#game')
      a.classList.toggle('current',current)
      if(current) a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    }
    for(const a of $$('a',locales)) a.hash=$('a.current',nav)?.hash==='#game'?'':$('a.current',nav)?.hash||''
  }
  addEventListener('hashchange', mark)
  mark()
  const track=$('.track'), shots=$$('.shot'), dots=$('.dots')
  const step = () => Math.abs(shots[1].offsetLeft-shots[0].offsetLeft)
  const index = () => Math.round(Math.abs(track.scrollLeft)/step())
  const pages = () => Math.round((track.scrollWidth-track.clientWidth)/step())+1
  const go = i => track.scrollTo({left:step()*((i+pages())%pages())*(rtl?-1:1),behavior:reduced.matches?'auto':'smooth'})
  function sync() {
    const n=pages()
    if (dots.childElementCount!==n) {
      dots.replaceChildren()
      for (let i=0;i<n;i++) {
        const d=document.createElement('button')
        d.type='button'
        d.setAttribute('aria-label',$('#pictures').textContent.trim()+' · '+(i+1)+' / '+n)
        d.addEventListener('click',()=>go(i))
        dots.append(d)
      }
    }
    for (let i=0; i<n; i++) {
      if (i===index()) dots.children[i].setAttribute('aria-current','true')
      else dots.children[i].removeAttribute('aria-current')
    }
  }
  $('.rail .prev').addEventListener('click',()=>go(index()-1))
  $('.rail .next').addEventListener('click',()=>go(index()+1))
  track.addEventListener('scroll',sync,{passive:true})
  addEventListener('resize',sync)
  sync()
  if (!window.HTMLDialogElement?.prototype.showModal) return
  const ignore=e=>e.altKey||e.ctrlKey||e.metaKey||e.shiftKey
  for(const dlg of $$('dialog')){
    $('button.close',dlg).addEventListener('click',()=>dlg.close())
    dlg.addEventListener('click',e=>{
      if(e.target!==dlg) return
      const r=dlg.getBoundingClientRect()
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dlg.close()
    })
  }
  const viewer=$('#lightbox'), photo=$('img',viewer)
  let active=0, touch
  function select(i) {
    active=(i+shots.length)%shots.length
    const a=shots[active]
    photo.src=a.href
    photo.alt=$('img',a).alt
    $('.controls span',viewer).textContent=(active+1)+' / '+shots.length
  }
  shots.forEach((a,i)=>a.addEventListener('click',e=>{
    if(ignore(e)) return
    e.preventDefault()
    select(i)
    viewer.showModal()
  }))
  $('button.prev',viewer).addEventListener('click',()=>select(active-1))
  $('button.next',viewer).addEventListener('click',()=>select(active+1))
  viewer.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    select(active+((e.key==='ArrowRight')!==rtl?1:-1))
  })
  photo.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
  photo.addEventListener('touchend',e=>{
    if(!touch)return
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY
    if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.3)select(active+((dx<0)!==rtl?1:-1))
    touch=null
  })
  const trailer=$('#trailer'),video=$('video',trailer)
  $('.movie').addEventListener('click',e=>{
    if(ignore(e)) return
    e.preventDefault()
    trailer.showModal()
    video.play().catch(()=>{ /* The native play control stays available. */ })
  })
  trailer.addEventListener('close',()=>{video.pause();video.currentTime=0})
  const book=$('#book'), read=$('.read')
  if(!book||!read) return
  const frame=$('iframe',book)
  function changeStory(lang) {
    const src=new URL('book/'+lang+'.html',root).href
    if(frame.getAttribute('src')===src) return
    frame.setAttribute('src',src)
    for (const b of $$('[data-book]',book)) b.setAttribute('aria-pressed',String(b.dataset.book===lang))
  }
  read.addEventListener('click',e=>{
    if (ignore(e))return
    e.preventDefault()
    changeStory(read.dataset.language)
    book.showModal()
  })
  for(const b of $$('[data-book]',book)) b.addEventListener('click',()=>changeStory(b.dataset.book))
  book.addEventListener('close',()=>frame.removeAttribute('src'))
  addEventListener('message',e=>{
    if (e.origin===location.origin && e.source===frame.contentWindow && e.data==='close-book')book.close()
  })
})()
