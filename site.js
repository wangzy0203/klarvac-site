'use strict'
;(()=>{
 const $=(selector,parent=document)=>parent.querySelector(selector)
 const all=(selector,parent=document)=>[...parent.querySelectorAll(selector)]
 const dock=$('#dock'),mobile=matchMedia('(max-width:800px)'),narrow=matchMedia('(max-width:1179.98px)')
 const label=()=>dock.setAttribute('aria-label',mobile.matches?dock.dataset.mobile:dock.dataset.desktop)
 label()
 mobile.addEventListener('change',label)

 function modal(trigger,dialog,before){
  trigger.addEventListener('click',()=>{
   dialog.classList.remove('leaving')
   before?.()
   dialog.showModal()
   trigger.setAttribute('aria-expanded','true')
   $('.close',dialog).focus({preventScroll:true})
  })
  function dismiss(){
   if(!dialog.open||dialog.classList.contains('leaving'))return
   dialog.classList.add('leaving')
   const pending=dialog.getAnimations().map(a=>a.finished)
   Promise.allSettled(pending).then(()=>{
    if(!dialog.classList.contains('leaving'))return
    dialog.classList.remove('leaving')
    dialog.close()
   })
  }
  $('.close',dialog).addEventListener('click',dismiss)
  dialog.addEventListener('cancel',ev=>{ev.preventDefault();dismiss()})
  dialog.addEventListener('click',ev=>{
   const box=dialog.getBoundingClientRect()
   if(ev.target===dialog&&(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom))dismiss()
  })
  dialog.addEventListener('close',()=>{
   if(dialog.open)return
   dialog.classList.remove('leaving')
   trigger.setAttribute('aria-expanded','false')
   if(trigger.getClientRects().length)trigger.focus({preventScroll:true})
   else $('.rail .logo').focus({preventScroll:true})
  })
 }
 const drawer=$('#drawer')
 modal($('#menu'),drawer)
 narrow.addEventListener('change',()=>{if(!narrow.matches&&drawer.open)drawer.close()})
 drawer.addEventListener('click',event=>{if(event.target.closest('a'))drawer.close()})

 function tabs(){
  const buttons=all('[role=tab]'),panel=$('#systems'),status=$('#count')
  const cards=all('[data-series]')
  function filter(i){
   buttons.forEach((b,j)=>{
    b.setAttribute('aria-selected',String(i===j))
    b.tabIndex=i===j?0:-1
   })
   panel.setAttribute('aria-labelledby',buttons[i].id)
   cards.forEach(c=>{c.hidden=!!i&&+c.dataset.series!==i})
   status.textContent=status.dataset.format.replace('{count}',cards.filter(c=>!c.hidden).length)
  }
  buttons.forEach((b,i)=>{
   b.addEventListener('click',()=>filter(i))
   b.addEventListener('keydown',ev=>{
    const n=buttons.length
    const target={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,End:n-1,Home:0}[ev.key]
    if(target!==undefined){ev.preventDefault();filter(target);buttons[target].focus()}
   })
  })
 }
 if($('#systems'))tabs()

 function gallery(){
  const thumbs=all('.thumbs button'),stage=$('.enlarge'),lightbox=$('#lightbox'),full=$('img',lightbox)
  let active=0,serial=0
  function sync(){
   full.src=thumbs[active].dataset.image
   full.alt=$('img',thumbs[active]).alt
   $('figcaption',lightbox).textContent=full.alt
  }
  modal(stage,lightbox,sync)
  async function display(index){
   const ticket=++serial
   if(index===active)return
   const shot=new Image()
   shot.alt=$('img',thumbs[index]).alt
   shot.src=thumbs[index].dataset.image
   if(!index)shot.dataset.cover=''
   try{await shot.decode()}catch{return}
   if(ticket!==serial)return
   active=index
   thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
   const previous=$('img.active-shot',stage)
   stage.prepend(shot)
   shot.getBoundingClientRect()
   shot.classList.add('active-shot')
   previous.classList.remove('active-shot')
   Promise.allSettled(previous.getAnimations().map(a=>a.finished)).then(()=>previous.remove())
   $('.caption span').textContent=String(index+1).padStart(2,'0')+' / '+String(thumbs.length).padStart(2,'0')
   $('.caption span:last-child').textContent=shot.alt
   if(lightbox.open)sync()
  }
  const step=ev=>{
   if(!['ArrowRight','ArrowLeft'].includes(ev.key))return
   ev.preventDefault()
   const i=(active+(ev.key==='ArrowRight'?1:-1)+thumbs.length)%thumbs.length
   if(!lightbox.open)thumbs[i].focus()
   display(i)
  }
  thumbs.forEach((b,i)=>b.addEventListener('click',()=>display(i)))
  $('.thumbs').addEventListener('keydown',step)
  lightbox.addEventListener('keydown',step)
 }
 if($('.gallery'))gallery()

 function trackSections(nodes,visit){
  let queued=false,current
  const measure=()=>{
   const cut=Math.max(innerHeight*.36,140)
   const node=nodes.filter(s=>s.getBoundingClientRect().top<=cut).at(-1)||nodes[0]
   if(node!==current){visit(node);current=node}
   queued=false
  }
  const update=()=>{if(!queued){queued=true;requestAnimationFrame(measure)}}
  addEventListener('scroll',update,{passive:true})
  addEventListener('resize',update)
  addEventListener('pageshow',update)
  measure()
 }
 const anchors=$('.anchors')
 if(anchors){
  const nav=all('a',anchors)
  trackSections(nav.map(a=>$(a.hash)),section=>{
   const active=nav.find(a=>a.hash==='#'+section.id)
   nav.forEach(a=>a.removeAttribute('aria-current'))
   active.setAttribute('aria-current','location')
   if(anchors.scrollWidth>anchors.clientWidth){
    anchors.scrollLeft=active.offsetLeft-(anchors.clientWidth-active.offsetWidth)/2
   }
  })
  $('.proofs').parentElement.parentElement.addEventListener('contextmenu',event=>{
   if(event.target.closest('.proofs'))event.preventDefault()
  })
 }
 if($('.duty'))trackSections(all('.duty'),duty=>{
  all('a',dock).forEach(a=>{a.href=$('[data-event="'+a.dataset.event+'"]',duty).href})
 })

 function inquiry(){
  const form=$('#inquiry'),fields=all('[data-label]',form),summary=$('#prepared'),pre=$('pre',summary),alert=$('#error'),feedback=$('#copied')
  const choose=$('#choose'),list=$('#choices'),options=all('[role=option]',list),prefill=$('#prefill')
  const submit=$('button[type=submit]',form),label=submit.firstChild,idle=label.textContent,result=$('#result')
  const search=new URLSearchParams(location.search)
  const selection=search.get('model')||search.get('topic')
  let chosen=0,cursor=0
  function close(focus=false){
   list.hidden=true
   choose.setAttribute('aria-expanded','false')
   if(focus)choose.focus({preventScroll:true})
  }
  function highlight(i){
   cursor=(i+options.length)%options.length
   options.forEach((o,j)=>o.classList.toggle('current',cursor===j))
   list.setAttribute('aria-activedescendant',options[cursor].id)
   options[cursor].scrollIntoView({block:'nearest'})
  }
  function open(){
   list.hidden=false
   choose.setAttribute('aria-expanded','true')
   if(mobile.matches)choose.parentElement.scrollIntoView({block:'center'})
   list.focus({preventScroll:true});highlight(chosen)
  }
  function updateSummary(){
   result.hidden=true
   feedback.textContent=''
   const lines=fields.map(f=>[f.dataset.label,f.value.trim()])
   summary.hidden=!lines.some(([,s])=>s)
   lines.splice(4,0,[$('#choose-label').textContent,choose.textContent])
   pre.textContent=summary.hidden?'':lines.filter(([,s])=>s).map(r=>r.join(': ')).join('\n')
  }
  function select(i,initial=false){
   chosen=i
   choose.textContent=options[i].textContent
   options.forEach((o,j)=>o.setAttribute('aria-selected',String(i===j)))
   prefill.hidden=!initial
   if(initial)prefill.textContent=prefill.dataset.format.replace('{SELECTION}',choose.textContent)
   close(!initial);updateSummary()
  }
  const matched=options.findIndex(o=>o.textContent.toLowerCase()===selection?.trim().toLowerCase())
  if(matched>0)select(matched,true)
  choose.addEventListener('click',()=>list.hidden?open():close(true))
  choose.addEventListener('keydown',ev=>{if(['ArrowDown','ArrowUp'].includes(ev.key)){ev.preventDefault();open()}})
  options.forEach((opt,i)=>opt.addEventListener('click',()=>select(i)))
  document.addEventListener('click',ev=>{if(!ev.target.closest('.picker'))close()})
  list.addEventListener('focusout',ev=>{if(ev.relatedTarget&&!ev.relatedTarget.closest('.picker'))close()})
  list.addEventListener('keydown',ev=>{
   if(ev.key==='Tab'){close(true);return}
   const actions={ArrowUp:()=>highlight(cursor-1),ArrowDown:()=>highlight(cursor+1),Home:()=>highlight(0),End:()=>highlight(options.length-1),Escape:()=>close(true),Enter:()=>select(cursor),' ':()=>select(cursor)}
   if(Object.hasOwn(actions,ev.key)){ev.preventDefault();actions[ev.key]()}
  })
  for(const f of fields){
   f.addEventListener('input',()=>{updateSummary();f.removeAttribute('aria-invalid')})
  }
  form.addEventListener('submit',async ev=>{
   ev.preventDefault()
   if(submit.disabled)return
   updateSummary()
   const invalid=fields.filter(f=>!f.validity.valid||(f.required&&!f.value.trim())||(f.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value)))
   fields.forEach(f=>f.setAttribute('aria-invalid',String(invalid.includes(f))))
   alert.hidden=!invalid.length
   if(invalid.length){invalid[0].focus();return}
   const body=new URLSearchParams(new FormData(form))
   body.set('model',choose.textContent)
   close()
   for(const control of form.elements)control.disabled=true
   label.textContent=submit.dataset.sending
   const controller=new AbortController()
   const timeout=setTimeout(()=>controller.abort(),20000)
   let sent=false,limited=false
   try{
    const response=await fetch(form.action,{method:'POST',mode:'same-origin',redirect:'error',body,signal:controller.signal})
    limited=response.status===429
    sent=response.status===200&&(await response.json())?.ok===true
   }catch{
    // Network errors, timeouts and non-JSON responses leave the manual options available.
   }finally{
    clearTimeout(timeout)
    for(const control of form.elements)control.disabled=false
    label.textContent=idle
   }
   $('#success').hidden=!sent
   $('#limited').hidden=!limited
   $('#fallback').hidden=sent
   result.hidden=false
   if(sent)form.dispatchEvent(new Event('generate_lead'))
   summary.focus({preventScroll:true});summary.scrollIntoView({block:'start'})
  })
  async function copy(){
   try{await navigator.clipboard.writeText(pre.textContent);feedback.textContent=feedback.dataset.ok}
   catch{
    const range=document.createRange();range.selectNodeContents(pre)
    const selected=getSelection();selected.removeAllRanges();selected.addRange(range)
    feedback.textContent=feedback.dataset.fallback
   }
  }
  $('#copy').addEventListener('click',copy)
  // Keep private details out of href attributes and automatic outbound-link telemetry.
  $('#send-email').addEventListener('click',ev=>{
   const href=ev.currentTarget.dataset.base+'?subject='+encodeURIComponent($('h1').textContent+' · '+choose.textContent)+'&body='+encodeURIComponent(pre.textContent)
   copy()
   location.assign(href)
  })
  $('#send-wa').addEventListener('click',ev=>{
   window.open(ev.currentTarget.dataset.base+'?text='+encodeURIComponent(pre.textContent),'_blank','noopener,noreferrer')
  })
  submit.disabled=false
 }
 if($('#inquiry'))inquiry()
})()
