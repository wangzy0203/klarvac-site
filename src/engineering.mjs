import {ui} from './data.mjs'
import {e,each,link,btn,h2,h3,img} from './parts.mjs'

export const copy=s=>e(s).replace(/\bKV-[A-Z0-9]+\b/g,'<span class="model-code">$&</span>')
export function inline(value){
 if(typeof value==='string')return copy(value)
 return each(value,v=>typeof v==='string'?copy(v):v.strong?`<strong>${copy(v.strong)}</strong>`:link(v.href,v.label))
}

export function referenceTable([columns,...rows],title,specs=false){
 return `<div class="sheet" role="region" aria-label="${e(title)}" tabindex="0">
 <table class="ref cols-${columns.length}" aria-label="${e(title)}">
 <thead><tr>${each(columns,s=>`<th scope="col">${e(s)}</th>`)}</tr></thead>
 <tbody>${each(rows,([first,...rest])=>{
  const url=specs?rest.pop():null
  return `<tr><th scope="row">${url?link(url,first):copy(first)}</th>${each(rest,v=>`<td>${copy(v)}</td>`)}
  ${url?`<td>${link(url,ui(24),'textlink','rise')}</td>`:''}</tr>`
 })}</tbody></table></div>`
}

function block(b,title){
 if(b.table)return referenceTable(b.table,title)
 if(b.formula)return `<p class="formula">${e(b.formula)}</p>`
 if(b.p)return `<p>${inline(b.p)}</p>`
 const tag=b.ol?'ol':'ul'
 return `<${tag}>${each(b[tag],v=>`<li>${inline(v)}</li>`)}</${tag}>`
}

export function questions(data,number=''){
 return `${h2(number+data.faqTitle)}${each(data.faq,([q,a],i)=>`<details${i===0?' open':''}><summary>${copy(q)}</summary><p>${copy(a)}</p></details>`)}`
}

export function engineeringGuide(a,photo){
 return `<article class="wrap reading engineering">
 <span class="kicker">${e(a.category)}</span><h1>${copy(a.title)}</h1><time datetime="${a.date}">${a.date}</time>
 <div class="prose"><p>${copy(a.intro)}</p>${img(photo,a.cardTitle,'','',true)}
 ${each(a.sections,({title,blocks},i)=>`<section><h2>${i+1}. ${copy(title)}</h2>${each(blocks,b=>block(b,title))}</section>`)}
 <section class="faq">${questions(a,(a.sections.length+1)+'. ')}</section>
 <div class="crosslinks">${each(a.related,g=>`<section>${h3(g.title)}${each(g.links,([url,label])=>link(url,label,'','rise'))}</section>`)}</div>
 <div class="actions">${btn(...a.cta)}${link('/resources/',ui(39),'textlink','arrow')}</div>
 </div></article>`
}
