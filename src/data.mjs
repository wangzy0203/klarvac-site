import fs from 'node:fs'
import assert from 'node:assert/strict'

const load = f => fs.readFileSync(new URL(f,import.meta.url),'utf8')
export const catalog = JSON.parse(load('catalog.json'))
export const dimensions = JSON.parse(load('images.json'))
const {fields,headings} = JSON.parse(load('content.json'))
export const values = n => fields[n] ?? assert.fail('Missing entry '+n)
export const txt = (n,k=0) => values(n)[k] ?? assert.fail('Missing copy at '+n+':'+k)
export const bold = n => headings[n] ?? assert.fail('Missing heading '+n)
export const ui = (n,k=0) => catalog.hints[n]?.[k] ?? assert.fail('Missing UI '+n)
export const rows = (n,size) => Array.from({length:size},(_,i)=>values(n+i))
export const pairs = items => Array.from({length:items.length/2},(_,i)=>items.slice(2*i,2*i+2))
export const nav = rows(19,6), links = pairs(values(31))
export const [downloadText,pdf] = values(25)
export const [wa,whatsApp,quote,contact] = values(27)
export const [domain,email,phone,place] = values(32)
export const host = 'https://'+domain
export const brand = txt(14), slogan = txt(15)
export const pages = rows(39,25).map(([path,title,description],idx)=>{
  assert.ok(title.length<=60 && description.length>=70 && description.length<=165,path)
  return {path,title,description,idx,url:host+path,label:title.split(' | ')[0]}
})
assert.equal(new Set(pages.map(p=>p.path)).size,25)
export const {models}=catalog
export const categories = rows(124,3).map(([path,title,intro,...codes],index)=>({path,title,intro,codes,index}))
models.forEach((m,i)=>{
 m.key=m.code.toLowerCase()
 m.path='/products/'+m.key+'/'
 m.group=Math.floor(i/3)
 m.images=Array.from({length:i===9?4:9},(_,j)=>m.key+'-'+(j+1))
 assert.equal(m.path,pages[i+5].path)
 assert.ok(m.images.every(id=>dimensions[id]&&dimensions[id+'-sm']))
 pages[i+5].label=m.code
})
export const applications=rows(144,4).map((r,i)=>({title:bold(144+i),body:r.at(-1),codes:r.slice(0,-1)}))
export const anchors=pairs(values(157))
export const credentialGroups=[[39,35,37],[45,46,47,48,49,50],[26,27,28,29,30,31],[57,59,60,62,64]].map((keys,i)=>({
 name:bold(203+2*i).split(' (')[0],keys:keys.map(k=>'fac-'+String(k).padStart(3,'0')),note:txt(204+2*i)
}))
export const faq=rows(256,6)
export const articles=[264,274,283].map((n,i)=>{
 const [date,time,category]=values(n+1)
 return {path:txt(n-1),title:txt(n),date,time,category,intro:txt(n+3),
  sections:rows(n+4,i===0?4:3).map(([s],j)=>[bold(n+4+j),s])}
})
export const date=articles[0].date
export const llms=load('../public/llms.txt')
export function fullText(){
 const matrix=rows(226,3).map(r=>r.join(' | '))
 return [
  '# '+brand, slogan, ...pages.slice(0,-1).map(p=>p.title+' — '+p.url),
  ...models.flatMap(m=>['\n## '+m.code+' · '+m.name,m.intro,...m.highlights,...m.specs.map(r=>r.join(' | ')),m.foot]),
  '\n## '+txt(160),txt(161),...pairs(values(162)).map(r=>r.join(' · ')),txt(189),txt(190),...rows(192,4).flat(),txt(198),
  txt(201),txt(204),txt(213),txt(214),...values(215),txt(219),...rows(221,4).flat(),...matrix,txt(229),
  '\n## '+txt(252),...faq.flat(),...articles.flatMap(a=>['\n## '+a.title,a.intro,...a.sections.flat()]),''].join('\n')
}
