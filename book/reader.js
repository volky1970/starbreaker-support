window.addEventListener('keydown', e => {
  if(e.key==='Escape') window.parent.postMessage('close-book',location.origin)
})
