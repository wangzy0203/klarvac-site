import {txt,values,ui,inquiryCopy as copy,rows,pairs,bold,wa,models,catalog,categories,pages,applications,anchors,credentialGroups,faq,articles,links,contact,nav} from './data.mjs'
import {img,link,btn,dl,e,each,icon,p,h2,h3,intro,head,metrics,cards,figure,key,table,asset,chat,topicLink} from './parts.mjs'
import {home,products,category,product,banner} from './equipment.mjs'
import {engineeringGuide,copy as guideCopy} from './engineering.mjs'

const modelPath=code=>models.find(m=>m.code===code).path
function applicationPage(){
 return intro(txt(141),txt(142))+`<div class="wrap duties">${each(applications,({title,codes,body},i)=>`<section class="duty" id="duty-${i+1}" data-topic="${e(title)}">
 ${img(['kv-tv6000-8','kv-vd150-6','kv-fc100-8','kv-hv50-6'][i],title,'','',!i)}
 <div>${h2(title)}${p(body)}<div class="tags">${each(codes,c=>link(modelPath(c),c,'','rise'))}</div>
 <div class="actions">${link(topicLink(title),ui(38),'textlink','arrow')}${link(chat(null,title),wa,'textlink','wa')}</div></div>
 </section>`)}</div>
 <section class="wrap band pale">${head(catalog.matchTitle,catalog.matchIntro)}${table(catalog.symptoms,catalog.matchTitle,'comparison')}${btn('/products/',ui(41,1))}</section>`
}
function about(){
 const stages=rows(177,6)
 const galleries=[pairs(values(184)),pairs(values(185).slice(-10)),pairs(values(186).slice(-6))]
 const section=(i,cls,body)=>`<section class="wrap band ${cls}" id="${anchors[i][1].slice(1)}">${body}</section>`
 return intro(txt(154),txt(155))+
 `<nav class="wrap anchors" aria-label="${ui(13)}">${each(anchors,([s,url])=>link(url,s))}</nav>`+
 section(0,'heritage',`${head(txt(160),txt(161))}${metrics(pairs(values(162)))}
 <div class="campus">${each(rows(164,2),(r,i)=>figure(r,!i))}</div>
 <ol class="timeline">${each(rows(167,5),([year,body])=>`<li><b>${year}</b>${p(body)}</li>`)}</ol>`)+
 section(1,'dark workshop',`${head(txt(174),txt(175))}
 <div class="photos bays">${each(galleries[0],r=>figure(r))}</div>
 <div class="stages">${each(stages,([title,body],i)=>`<div><span class="kicker">W0${i+1}</span>${h3(title)}${p(body)}</div>`)}</div>
 <div class="photos process">${each(galleries[1],r=>figure(r))}</div>
 <div class="photos assembly">${each(galleries[2],r=>figure(r))}</div>`)+
 section(2,'quality',`${head(txt(189),txt(190))}${cards(rows(192,4),'two')}
 <div class="steps">${each(values(197),s=>`<span>${e(s)}</span>`)}</div>${p(txt(198))}`)+
 section(3,'pale',`${h2(txt(201))}${each(credentialGroups,({name,keys,note},i)=>`<div class="credentials">
 ${h3(name)}<div class="proofs">${each(keys,(id,index)=>img(id,name+' · '+(index+1),'credential','draggable="false"'))}</div>
 <p${i===0?' class="notice"':''}>${e(note)}</p></div>`)}`)+
 section(4,'logistics',`${head(txt(213),txt(214))}<div class="photos">${each(pairs(values(216).slice(-6)),([id,s])=>figure([id,txt(216)+' · '+s]))}</div><ul class="documents">${each(values(215),s=>`<li>${e(s)}</li>`)}</ul>`)+
 section(5,'service pale',`${h2(txt(219))}${cards(rows(221,4),'two')}${table(rows(226,3),txt(219),'comparison')}${p(txt(229))}${btn('/products/kv-el/',links[3][0])}`)
}
function cases(){
 return intro(txt(235),txt(236))+`<div class="wrap stories">${each(rows(238,8),([name,raw,code,body],i)=>`<a href="${modelPath(code)}">${img(key(raw),body,'','',!i)}
 <span class="kicker">${code}${icon('rise')}</span>${h2(name)}${p(body)}</a>`)}</div>`
}
const guides=['kv-tv3000-8','kv-vd150-6','kv-fc100-8','kv-vd150-7','kv-tv12000t-9','kv-fc100-9']
function resources(){
 return intro(txt(252))+banner(true)+`<section class="wrap band guides">
 ${each(articles,(a,i)=>`<a href="${a.path}">${img(guides[i],a.cardTitle||a.title)}<span class="kicker">${e(a.category)}</span>${a.summary?`<h2>${guideCopy(a.cardTitle)}</h2><p>${guideCopy(a.summary)}</p>`:h2(a.title)}<span class="textlink">${ui(40)}${icon('arrow')}</span></a>`)}
 </section><section class="wrap band pale faq">${h2(txt(252).split(' & ').at(-1))}
 ${each(faq,([q,a])=>`<details><summary>${e(q)}</summary>${p(a)}</details>`)}</section>`
}
const prose=items=>each(items,([t,b])=>h2(t)+p(b))
function guide(i){
 const a=articles[i]
 if(a.faq)return engineeringGuide(a,guides[i])
 return `<article class="wrap reading"><span class="kicker">${e(a.category)}</span><h1>${e(a.title)}</h1><time datetime="${a.date}">${a.date} · ${a.time}</time>
 <div class="prose">${p(a.intro)}${img(guides[i],a.title,'','',true)}${prose(a.sections)}
 <div class="actions">${btn(contact,txt(113,2))}${link('/resources/',ui(39),'textlink','arrow')}</div></div></article>`
}
function privacy(){
 return `<article class="wrap reading"><h1>${txt(308)}</h1><time>${txt(309)}</time><div class="prose">${prose(rows(311,5).map(([s],i)=>[bold(311+i),s]))}</div></article>`
}
function inquiry(){
 const field=(name,type)=>{
  const label=copy[name+'_label']
  const attr=`id="${name}" name="${name}" data-label="${e(label)}" data-clarity-mask="true" placeholder="${e(copy[name+'_placeholder'])}"`
  const contact=type==='email'||type==='tel'
  return `<label${contact?'':' class="wide"'}><span>${e(label)}</span>
  ${name==='message'?`<textarea ${attr} rows="3" maxlength="1200"></textarea>`:`<input type="${type}" ${attr} maxlength="160" autocomplete="${contact?type:'name'}"${contact?' aria-describedby="contact-hint" aria-errormessage="error"':''}>`}</label>`
 }
 const products=[
  ...models.map(m=>[m.code,m.name,m.path]),
  ...categories.map(({path,title,codes},i)=>{
   const group=catalog.groups[i]
   const families=codes.map(code=>code.replace(/[0-9].*$/,''))
   return [group,path,title,path.split('/')[2],String(i+1),'0'+(i+1),group.split(' · ')[0],...new Set(families)]
  }),
  ...catalog.groups.slice(categories.length).map(group=>[group])
 ]
 const data=rows(299,4)
 return intro(txt(296))+`<div class="wrap inquiry-layout">
 <aside class="channels">${each(data,([name,value],i)=>`<div><b>${e(name)}</b>${i===3?p(value):link([chat(),txt(300,2),'/'][i],value,'','rise')}</div>`)}</aside>
 <div><form id="inquiry" method="post" action="/api/inquiry.php" novalidate data-clarity-mask="true">
 <input type="hidden" name="page_url" value="${pages[22].url}" data-clarity-mask="true">
 <input type="hidden" name="page_lang" value="en" data-clarity-mask="true">
 <input type="hidden" name="inferred_product" data-products="${e(JSON.stringify(products))}" data-clarity-mask="true">
 <input type="hidden" name="form_loaded_at" data-clarity-mask="true">
 <label hidden aria-hidden="true" data-clarity-mask="true">${e(copy.honeypot_label)}
 <input type="text" name="website" maxlength="160" tabindex="-1" autocomplete="off" data-clarity-mask="true"></label>
 ${field('name','text')}
 <div class="contact-options wide" role="group" aria-labelledby="contact-hint">
 ${field('email','email')}${field('whatsapp','tel')}
 <p id="contact-hint" class="wide">${e(copy.contact_hint)}</p>
 <p id="error" role="alert" class="wide" hidden>${e(copy.validation_error)}</p>
 </div>
 ${field('message')}
 <p id="fast" role="alert" class="wide" hidden>${e(copy.fast_submit_retry)}</p>
 <button class="btn wide" type="submit" data-clarity-mask="true" data-sending="${e(copy.submitting_button)}" disabled>${e(copy.submit_button)}${icon('arrow')}</button>
 <p class="wide privacy-note">${e(copy.privacy_note)}</p></form>
 <section id="prepared" hidden tabindex="-1" data-clarity-mask="true">
 <div id="result" role="status" aria-live="polite" data-clarity-mask="true">
 <p id="success" hidden>${e(copy.success_message)}</p>
 <p id="limited" hidden>${e(copy.rate_limit_error)}</p>
 <p id="fallback" hidden>${e(copy.fallback_error)}</p>
 </div>
 ${h2(ui(47))}<pre data-clarity-mask="true" tabindex="0"></pre>
 <div class="actions"><button type="button" class="btn" id="send-email" data-clarity-mask="true" data-event="email_inquiry_click" data-base="${txt(305,1)}">${txt(305)}</button>
 <button type="button" class="btn" id="send-wa" data-clarity-mask="true" data-event="whatsapp_click" data-base="${txt(299,2)}">${txt(305,2)}</button>
 <button class="textlink" type="button" id="copy" data-clarity-mask="true">${ui(49)}</button></div>
 <p role="status" id="copied" data-ok="${ui(50)}" data-fallback="${ui(51)}"></p></section></div></div>`
}
function missing(){
 return `<section class="wrap missing"><div><span class="kicker">404</span><h1>${pages.at(-1).label}</h1>${p(ui(42))}
 <div class="actions">${btn('/',ui(41))}${link('/products/',ui(41,1),'textlink','arrow')}${link(contact,ui(41,2),'textlink','arrow')}${dl(txt(134))}</div></div>${img('kv-fc100-1-sm',models[1].name)}</section>`
}
export function content(i){
 if(i>=2&&i<=4)return category(i-2)
 if(i>=5&&i<=14)return product(i-5)
 const index=articles.findIndex(a=>a.path===pages[i].path)
 if(index!==-1)return guide(index)
 if(pages[i].path==='/404.html')return missing()
 return ({0:home,1:products,15:applicationPage,16:about,17:cases,18:resources,22:inquiry,23:privacy})[i]()
}
