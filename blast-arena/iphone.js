;(()=>{
  const standalone=window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
  const help=$('installGuide')
  const toggle=$('iphoneInstall')
  toggle.hidden=standalone||location.protocol==='file:'
  toggle.onclick=()=>help.showModal()
  $('installClose').onclick=()=>help.close()
  $('copyGame').onclick=async()=>{
    const url=new URL('./',location.href).href
    try{
      await navigator.clipboard.writeText(url)
      $('copyGame').textContent='Game link copied ✓'
    }catch{window.prompt('Copy this link into Safari',url)}
  }
  // Safari can interrupt Web Audio while the screen is locked or a call
  // is active. Resume from a real tap so the next round still has sound.
  window.addEventListener('pointerdown',()=>{
    if(A&&A.state!=='running')unlock()
  },{passive:true,capture:true})
  function connection(){
    const offline=navigator.onLine===false
    $('connection').hidden=!offline
  }
  window.addEventListener('offline',connection)
  window.addEventListener('online',connection)
  connection()
  if('serviceWorker' in navigator&&window.isSecureContext){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
        .then(()=>navigator.serviceWorker.ready)
        .then(()=>{$('available').hidden=false})
        .catch(()=>{/* Safari can still install the game. */})
    },{once:true})
  }
})()
