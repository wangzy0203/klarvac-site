import {mkdirSync,rmSync,cpSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {pages,pdf,host,llms,fullText,date} from './src/data.mjs'
import {render} from './src/parts.mjs'
import {content} from './src/pages.mjs'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
assert.equal(createHash('sha256').update(readFileSync('public'+pdf)).digest('hex'),'1f240c1a5512ed491e6ac0b0f3a0a3168898d9dc622850d7f33c0c498546438d')
const html=pages.map(p=>render(p,content(p.idx)))
assert.ok(!/\b(?:undefined|NaN|null)\b|\[object Object\]|,\/contact\//.test(html.join('')))
const sitemap=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.slice(0,-1).map(p=>`  <url><loc>${p.url}</loc><lastmod>${date}</lastmod></url>`).join('\n')}
</urlset>\n`
for(const [file,data] of Object.entries({'sitemap.xml':sitemap,'llms.txt':llms,'llms-full.txt':fullText(),'robots.txt':`User-agent: *\nAllow: /\nSitemap: ${host}/sitemap.xml\n`}))writeFileSync('public/'+file,data)
rmSync('dist',{recursive:true,force:true})
const rules='api/_private/.htaccess'
cpSync('public','dist',{recursive:true,filter:f=>!f.endsWith('.DS_Store')&&
 (!f.includes('/api/_private/')||f.endsWith('/'+rules))})
const protection=readFileSync('dist/'+rules,'utf8')
assert.ok(protection.includes('Require all denied')&&protection.includes('Deny from all'))
assert.ok(readFileSync('dist/.htaccess','utf8').includes('^api/_private'))
assert.ok(readFileSync('dist/api/inquiry.php','utf8').startsWith('<?php'))
for(const page of pages){
 const dir='dist'+page.path
 if(dir.endsWith('/'))mkdirSync(dir,{recursive:true})
 writeFileSync(dir+(dir.endsWith('/')?'index.html':''),html[page.idx])
}
console.log(pages.length+' HTML / '+(pages.length-1)+' canonical')
