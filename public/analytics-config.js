'use strict'
;(()=>{
 const config=Object.freeze({GA4_MEASUREMENT_ID: "G-GK6Q8RCRSJ", CLARITY_PROJECT_ID: "zy08r6k52g"})
 const production=location.hostname === "klarvac.com"
 if(!production)return
 const {GA4_MEASUREMENT_ID:ga,CLARITY_PROJECT_ID:cl}=config
 const useGA=/^G-[A-Z0-9]{10}$/.test(ga),useClarity=/^[a-z0-9]{8,16}$/.test(cl)
 if(!useGA&&!useClarity)return
 function load(domain,path){
  const script=document.createElement('script')
  script.async=true;script.src=new URL(path,'https://'+['www',domain].join('.')).href;document.head.append(script)
 }
 if(useGA){
  window.dataLayer=window.dataLayer||[]
  window.gtag=function(){window.dataLayer.push(arguments)}
  window.gtag('js',new Date())
  window.gtag('config',ga,{page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false})
  load('googletagmanager.com','/gtag/js?id='+ga)
 }
 if(useClarity){
  window.clarity=function(){(window.clarity.q=window.clarity.q||[]).push(arguments)}
  load('clarity.ms','/tag/'+cl)
 }
 const events=new Set(['whatsapp_click','inquiry_entry_click','email_inquiry_click','catalogue_download','generate_lead'])
 function track(name){
  if(!events.has(name))return
  if(useGA)window.gtag('event',name)
  if(useClarity)window.clarity('event',name)
 }
 document.addEventListener('click',ev=>{
  const name=ev.target.closest('[data-event]')?.dataset.event
  if(name!=='generate_lead')track(name)
 },true)
 // The confirmation carries no form fields, summary, URL or identifiers.
 document.getElementById('inquiry')?.addEventListener('generate_lead',()=>track('generate_lead'))
})()
