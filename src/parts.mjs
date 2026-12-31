import {txt,ui,brand,domain,slogan,phone,place,email,nav,links,pages,host,dimensions,wa,whatsApp,contact,quote,pdf,downloadText,models,faq,articles,overview} from './data.mjs'
import assert from 'node:assert/strict'

export function e(s){
 assert.equal(typeof s,'string')
 return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
export const each=(items,render)=>items.map(render).join('')
export const icon=id=>`<i class="i i-${id}" aria-hidden="true"></i>`
export const asset=id=>'/images/'+id+'.webp'
export function img(id,alt,cls='',extra='',first=false){
 const [w,h]=dimensions[id]||[]
 assert.ok(w&&h&&alt,id)
 return `<img src="${asset(id)}" class="${cls}" alt="${e(alt)}" width="${w}" height="${h}" ${first?'fetchpriority="high"':'loading="lazy"'} decoding="async" ${extra}>`
}
export function key(raw){
 if(Object.hasOwn(dimensions,raw))return raw
 return raw.split('/')[0].slice(3)+'-'+Number(raw.split('/')[1].slice(0,2))
}
export function figure([src,label],first=false){
 return `<figure>${img(key(src),label,'','',first)}<figcaption>${e(label)}</figcaption></figure>`
}
export const topicLink=s=>contact+'?topic='+encodeURIComponent(s)
export const modelLink=s=>contact+'?model='+encodeURIComponent(s)
export const chat=(code,topic)=>whatsApp+'?text='+encodeURIComponent(code?ui(36).replace('{MODEL_CODE}',code):topic?ui(37).replace('{APPLICATION}',topic):ui(35))
export function link(href,label,cls='',symbol='',attrs=''){
 const hook=href===pdf?'catalogue_download':href.startsWith(contact)?'inquiry_entry_click':href.startsWith(whatsApp)?'whatsapp_click':href.startsWith('mailto:')?'email_inquiry_click':''
 return `<a href="${e(href)}"${cls?' class="'+cls+'"':''}${hook?' data-event="'+hook+'"':''}${href===pdf?' download':''}${href.startsWith(whatsApp)?' target="_blank" rel="noopener noreferrer"':''}${attrs?' '+attrs:''}>${e(label)}${symbol?icon(symbol):''}</a>`
}
export const btn=(href,label,cls='',symbol='arrow')=>link(href,label,'btn '+cls,symbol)
export const dl=(label,cls='textlink')=>link(pdf,label,cls,'save')
export const p=s=>`<p>${e(s)}</p>`
export const h2=s=>`<h2>${e(s)}</h2>`
export const h3=s=>`<h3>${e(s)}</h3>`
export const intro=(headline,description,extra='')=>`<div class="intro wrap"><h1>${e(headline)}</h1>${description?p(description):''}${extra}</div>`
export const head=(title,body)=>`<div class="section-head">${h2(title)}${body?p(body):''}</div>`
export function metrics(items){
 return `<dl class="metrics">${each(items,([number,title])=>`<div><dt>${e(title)}</dt><dd>${e(number)}</dd></div>`)}</dl>`
}
export function cards(items,classes=''){
 return `<div class="points ${classes}">${each(items,([title,body])=>`<div>${h3(title)}${p(body)}</div>`)}</div>`
}
export function table(rows,title,cls=''){
 return `<table class="${cls}" aria-label="${e(title)}"><tbody>${each(rows,([name,...rest])=>`<tr><th scope="row">${e(name)}</th>${each(rest,s=>`<td>${e(s)}</td>`)}</tr>`)}</tbody></table>`
}
function logo(compact=false){
 const [name,w,h]=compact?['primary-horizontal',1120,210]:['stacked',720,378]
 return `<a href="/" class="logo" aria-label="${e(ui(9))}"><img alt="${brand}" src="/images/${name}-dark.svg" width="${w}" height="${h}"></a>`
}
function header(page){
 const mask=page.path===contact?' data-clarity-mask="true"':''
 const menu=`<nav aria-label="${ui(10)}">${each(nav,([s,url])=>link(url,s,'','',page.path.startsWith(url)?'aria-current="'+(page.path===url?'page':'location')+'"':''))}</nav>${dl(downloadText,'rail-download')}`
 return `<a class="skip" href="#main">${ui(8)}</a>
 <header class="rail">${logo()}${menu}</header>
 <div class="top">${logo(true)}<button${mask} type="button" aria-label="${ui(16)}" aria-haspopup="dialog" aria-controls="drawer" aria-expanded="false" id="menu"><span></span><span></span></button></div>
 <dialog id="drawer" aria-label="${ui(10)}"><div class="drawer-top">${logo(true)}<button${mask} class="close" type="button" autofocus aria-label="${ui(17)}">${icon('close')}</button></div>${menu}</dialog>`
}
function dock(page){
 const m=models.find(m=>m.path===page.path),topic=page.idx===15?txt(141):null
 return `<aside id="dock" aria-label="${ui(14)}" data-desktop="${ui(14)}" data-mobile="${ui(15)}">
 ${link(chat(m?.code,topic),wa,'','wa')}
 ${link(m?modelLink(m.code):topic?topicLink(topic):page.idx===22?'#inquiry':contact,quote,'','quote',page.idx===22?'data-event="inquiry_entry_click"':'')}</aside>`
}
function footer(){
 return `<footer class="wrap"><div class="foot-head">${logo(true)}${p(slogan)}</div><nav aria-label="${ui(18)}">${each(links,([s,url])=>link(url,s))}</nav><address>${link('/',domain)}${link('mailto:'+email,email)}${link(chat(),phone)}<span>${e(place)}</span></address><small>${e(txt(33))}</small></footer>`
}
const share=host+'/images/og-klarvac-1200x630.jpg'
function crumbs(page){
 const chain=[[ui(12),'/']]
 if(page.idx){
  const parent=nav.find(([,url])=>page.path.startsWith(url))
  if(parent && parent[1]!==page.path)chain.push(parent)
  const m=models.find(m=>m.path===page.path)
  if(m&&m.group<3)chain.push(links[m.group])
  chain.push([nav.find(([,url])=>url===page.path)?.[0]||page.label,page.path])
 }
 return chain
}
function schema(page){
 const publisher={'@type':'Organization',name:brand,legalName:brand,url:host+'/',logo:host+'/apple-touch-icon.png',email,telephone:phone}
 const type=(t)=>({'@type':t,name:page.title,url:page.url,description:page.description})
 const questions=items=>({...type('FAQPage'),mainEntity:items.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})
 if(!page.idx)return [publisher,{...type('WebSite'),name:brand,publisher:{'@type':'Organization',name:brand}},questions(overview.faq)]
 const trail={'@type':'BreadcrumbList',itemListElement:crumbs(page).map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:host+url}))}
 const a=articles.find(a=>a.path===page.path)
 if(a)return [trail,{...type('Article'),headline:a.title,author:publisher,publisher,datePublished:a.date,dateModified:a.date,image:share,mainEntityOfPage:page.url},...(a.faq?[questions(a.faq)]:[])]
 if(page.idx===18)return [trail,questions(faq)]
 return [trail,type('WebPage')]
}
function meta(page){
 const revision=page.path===contact?'?v=20261228-form4':''
 const styles=page.path==='/'||page.path==='/resources/'||articles.some(a=>a.path===page.path&&a.faq)?'?v=20261231':revision
 const tags={title:page.title,description:page.description,image:share,'image:width':'1200','image:height':'630','image:alt':txt(70),url:page.url,type:articles.some(x=>x.path===page.path)?'article':'website',site_name:brand,locale:'en_US'}
 return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
 <meta name="theme-color" content="#1D4233"><meta http-equiv="x-dns-prefetch-control" content="off">
 <title>${e(page.title)}</title>
 <meta name="description" content="${e(page.description)}">
 ${page.path==='/404.html'?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${page.url}">`}
 ${each(Object.entries(tags),([k,v])=>`<meta property="og:${k}" content="${e(v)}">\n`)}
 <meta name="twitter:card" content="summary_large_image">
 ${each(['title','description','image','image:alt'],k=>`<meta name="twitter:${k}" content="${e(tags[k])}">`)}
 <link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/favicon-simplified.svg" type="image/svg+xml">
 <link rel="icon" href="/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
 <link rel="preload" as="font" type="font/woff2" href="/fonts/plus-jakarta-sans-latin-wght-normal.woff2" crossorigin>
 <link rel="stylesheet" href="/site.css${styles}"><script defer src="/site.js${page.path===contact?'?v=20261231':''}"></script><script defer src="/analytics-config.js${revision}"></script>
 <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':schema(page)}).replaceAll('<','\\u003c')}</script>`
}
export function render(page,body){
 const trail=page.idx?`<nav class="crumbs wrap" aria-label="${ui(11)}">${each(crumbs(page),([s,url])=>url===page.path?`<span aria-current="page">${e(s)}</span>`:link(url,s))}</nav>`:''
 return `<!doctype html>
<html lang="en"><head>${meta(page)}</head>
<body class="page-${page.idx}">
${header(page)}
<main id="main" tabindex="-1">${trail}${body}</main>
${footer()}${dock(page)}
</body></html>\n`
}
