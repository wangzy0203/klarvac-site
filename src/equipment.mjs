import {overview,guides,catalog,models,categories,values,txt,ui,rows,pairs,contact,wa,quote,nav} from './data.mjs'
import {img,link,btn,dl,e,each,icon,p,h2,h3,intro,head,metrics,cards,figure,key,table,asset,chat,modelLink} from './parts.mjs'
import {inline,referenceTable,questions} from './engineering.mjs'
export function banner(hub=false){
 const [title,body,label]=hub?values(253):[txt(111),txt(112),txt(113)]
 return `<section class="catalog wrap">${img('catalog',title)}<div>${h2(title)}${p(body)}<div class="actions">${dl(label,'btn')}${hub?'':link(contact,txt(113,2),'textlink','arrow')}</div></div></section>`
}
export function home(){
 const [series,matrix,duty,factory,scope]=overview.sections
 const [start,selection,comparison]=series.blocks
 const [capacity,specs]=matrix.blocks
 const uses=[[guides[1],'kv-tv6000-8'],[guides[0],'kv-vd150-6'],[guides[2],'kv-fc100-8']]
 return `<section class="hero">
 <div class="floor"><i></i></div>
 <div class="statement">
 <h1>${e(overview.title)}</h1>
 ${p(overview.lead)}${btn(txt(72,1),txt(72))}${dl(txt(73))}
 </div>
 <div class="plinth">${img(key(txt(74)),models[6].code+' '+models[6].name,'','',true)}</div></section>
 <section class="wrap band series-home">
 <div class="section-head">${h2(series.title)}<div>${p(start.p)}${p(selection.p)}</div></div>
 <div class="lineup">${each(rows(80,4),([title,,,path],i)=>`<a href="${path}"><div class="still">${img(models[[1,5,7,9][i]].images[0]+'-sm',title)}</div>${h3(title)}${icon('arrow')}</a>`)}</div>
 ${referenceTable(comparison.table,series.title)}</section>
 <section class="wrap band pale">${head(matrix.title,capacity.p)}${referenceTable(specs.table,matrix.title,true)}</section>
 <section class="wrap band duty-home">${head(duty.title,duty.blocks[0].p)}
 <ul class="duties-home">${each(duty.blocks[1].ul,(item,i)=>{
  const [guide,photo]=uses[i]
  return `<li>${img(photo,item[0].strong)}<p>${inline(item)}</p>${link(guide.path,ui(40),'textlink','arrow')}</li>`
 })}</ul>${link('/cases/',txt(108),'textlink','arrow')}</section>
 <section class="wrap band dark factory-home"><span class="kicker">${e(txt(86))}</span>${head(factory.title,factory.blocks[0].p)}
 ${metrics(pairs(values(89)))}<div class="factory-grid">${each(rows(91,4),r=>figure(r))}</div>
 <div class="inspection">${p(factory.blocks[1].p)}${btn('/about/',txt(99))}</div></section>
 <section class="wrap band pale scope-home">${head(scope.title,scope.blocks[0].p)}</section>
 <section class="wrap band faq">${questions(overview)}</section>
 ${banner()}`
}
function modelCard(m){
 return `<article data-series="${m.group+1}">
 <a href="${m.path}"><div class="still">${img(m.key+'-1-sm',m.code+' '+m.name)}</div>
 <h2>${m.code}</h2>${p(m.row[1])}<b>${e(m.row[2])}</b></a>
 <div class="links">${link(m.path,ui(24),'textlink','arrow')}${link(modelLink(m.code),quote)}</div></article>`
}
function matrix(){
 return `<section class="wrap band matrix">${head(catalog.matrixTitle,catalog.matrixIntro)}
 <table aria-label="${e(catalog.matrixTitle)}">${each(catalog.groups,(name,i)=>`<tbody>
 <tr><th scope="rowgroup" colspan="5">${e(name)}</th></tr>
 ${each(models.filter(m=>m.group===i),m=>`<tr data-model="${m.code}"><th scope="row"><a href="${m.path}">${img(m.images[0]+'-sm',m.code)}${m.code}</a></th>${each(m.row.slice(1),cell=>`<td>${e(cell)}</td>`)}</tr>`)}
 </tbody>`)}</table></section>`
}
export function products(){
 const tabs=values(122).slice(0,5)
 return intro(txt(120),txt(121))+`<section class="wrap product-list">
 <div role="tablist" aria-label="${ui(22)}" class="filters">${each(tabs,(label,i)=>`<button type="button" id="tab-${i}" role="tab" aria-controls="systems" aria-selected="${!i}" tabindex="${i?-1:0}">${e(label)}</button>`)}</div>
 <span class="sr" role="status" id="count" data-format="${ui(23)}">${ui(23).replace('{count}',10)}</span>
 <div class="models" id="systems" role="tabpanel" aria-labelledby="tab-0">${each(models,modelCard)}</div></section>`+matrix()+banner()
}
export function category(i){
 const cat=categories[i]
 return `<div class="category-intro wrap"><div><h1>${e(cat.title)}</h1>${p(cat.intro)}${link('#series',ui(26),'textlink','arrow')}</div>${img(['kv-fc100-8','kv-vd150-6','kv-tv6000-8'][i],cat.title,'','',true)}</div>
 <div class="wrap band models" id="series">${each(models.filter(m=>m.group===i),modelCard)}</div>
 <section class="wrap band dark">${h2(ui(29))}${cards(catalog.exportInfo,'two')}${btn('/products/',ui(41,1))}</section>`
}
function gallery(m){
 const alt=i=>m.captions[i+1]||(i?m.code+' · '+ui(31)+' '+String(i+1).padStart(2,'0'):m.code+' '+m.name)
 return `<div class="gallery" role="group" aria-label="${ui(31)}">
 <button type="button" class="enlarge" aria-haspopup="dialog" aria-controls="lightbox" aria-label="${ui(33)}">
 ${img(m.images[0],alt(0),'active-shot','data-cover',true)}<span aria-hidden="true"></span></button>
 <div class="thumbs">
 ${each(m.images,(id,i)=>`<button type="button" data-image="${asset(id)}" aria-label="${ui(32).replace('{index}',i+1).replace('{total}',m.images.length)}" aria-pressed="${i===0}">${img(id+'-sm',alt(i))}</button>`)}
 </div>
 <div class="caption" aria-live="polite"><span>01 / 0${m.images.length}</span><span>${e(ui(31))}</span></div>
 </div>
 <dialog id="lightbox" aria-label="${ui(31)}"><button type="button" class="close" aria-label="${ui(34)}" autofocus>${icon('close')}</button>
 <figure>${img(m.images[0],alt(0))}<figcaption></figcaption></figure></dialog>`
}
export function product(i){
 const m=models[i],cat=categories[m.group]
 const siblings=i===9?[models[1],models[5],models[6]]:models.filter(other=>other!==m&&(other.group===m.group||other.group===3))
 return `<section class="product wrap">
 <div class="identity">${link(cat?.path||'/products/',m.series,'kicker')}<h1><span>${m.code}</span> ${e(m.name)}</h1></div>
 ${gallery(m)}
 <div class="sales">${p(m.intro)}<dl class="kpis">${each(m.kpis,([k,v])=>`<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`)}</dl>
 <div class="actions">${btn(modelLink(m.code),txt(133).replace('<MODEL_CODE>',m.code))}${link(chat(m.code),txt(132),'textlink','wa')}</div>${dl(txt(134))}</div></section>
 <section class="wrap band pale insights">${h2(ui(28))}<div class="points">${each(Object.entries(m.captions),([n,s],j)=>`<div>${figure([String(i+1).padStart(2,'0')+'-'+m.key+'/'+String(n).padStart(2,'0'),s])}${p(m.highlights[j])}</div>`)}</div></section>
 <section class="wrap band specs"><div>${h2(ui(27))}${table(m.specs,ui(27),'spec-table')}<p class="footnote">${e(m.foot)}</p></div>
 <div class="options">${h2(ui(29))}<div>${each(values(135).slice(0,4),s=>p(s))}</div>${dl(txt(134))}</div></section>
 <section class="wrap band dark">${h2(ui(30))}<div class="related">${each(siblings,s=>`<a href="${s.path}"><div class="still">${img(s.key+'-1-sm',s.name)}</div>${h3(s.code)}${p(s.row[1])}${icon('arrow')}</a>`)}</div></section>`
}
