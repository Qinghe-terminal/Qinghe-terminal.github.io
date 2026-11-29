import {readFileSync} from 'node:fs';import {resolve} from 'node:path';
const read=(path)=>readFileSync(resolve('src',path),'utf8');
export const corpus=JSON.parse(read('content/catalog.json'));
export const notices=JSON.parse(read('content/announcements.json'));
export const logs=JSON.parse(read('content/changelog.json'));
export const articles=Object.values(corpus.articles);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const url=id=>id.startsWith('D-')?`/deep/${id}/`:`/${id.slice(0,2)}/${id}/`;
export const icon=n=>`<svg class="icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export function inline(s){let out='',last=0;const re=/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\b(?:\d\d\.\d\d\.\d\d|D-\d\d-\d\d\d)\b/g;for(const m of s.matchAll(re)){out+=esc(s.slice(last,m.index));if(m[1])out+=`<a href="${esc(m[2])}" target="_blank" rel="noopener noreferrer">${esc(m[1])} ${icon('ext')}</a>`;else if(m[3])out+=`<code>${esc(m[3])}</code>`;else if(m[4])out+=`<strong>${esc(m[4])}</strong>`;else out+=corpus.articles[m[0]]?`<a href="${url(m[0])}">${esc(m[0])}</a>`:esc(m[0]);last=m.index+m[0].length;}return out+esc(s.slice(last));}
export function parseMarkdown(md){
const blocks=md.trim().split(/\n\s*\n/),sections=[];
let intro=[],current=intro,code=0,inFAQ=false;
const add=(html,text)=>current.push({html,text});
const isFAQTitle=title=>/常见问题|FAQ|问答/i.test(title);
const addQA=raw=>{
  const clean=raw.replace(/^-\s+/,'').trim();
  const match=clean.match(/^([\s\S]*?[？?])\s*([\s\S]+)$/);
  if(!match)return false;
  const question=match[1].trim(),answer=match[2].trim();
  add(`<article class="qa-card"><div class="qa-question"><span class="qa-mark" aria-hidden="true">Q</span><strong>${inline(question)}</strong></div><div class="qa-answer"><span class="qa-mark" aria-hidden="true">A</span><p>${inline(answer)}</p></div></article>`,`${question} ${answer}`);
  return true;
};
for(let i=0;i<blocks.length;i++){
  const b=blocks[i];
  if(b.startsWith('## ')){
    const title=b.slice(3);current=[];inFAQ=isFAQTitle(title);
    sections.push({id:`s-${sections.length+1}`,title,blocks:current});continue;
  }
  if(b.startsWith('### ')){
    const title=b.slice(4);if(isFAQTitle(title))inFAQ=true;
    if(['前置知识','接下来可以学习','风险与注意事项','参考资料｜官方文档','原文外部链接','示例'].includes(title)){
      let items=[];while(i+1<blocks.length&&!/^#{2,3} /.test(blocks[i+1])&&!blocks[i+1].startsWith('```')&&!blocks[i+1].startsWith('|')){items.push(blocks[++i]);if(title==='前置知识'||title==='接下来可以学习'||title==='风险与注意事项'||title==='示例')break;}
      const kind=title.includes('风险')?'warn':'info';add(`<aside class="callout ${kind}"><strong>${icon(kind==='warn'?'warn':'info')}${esc(title)}</strong>${items.map(s=>`<p>${inline(s.replace(/^- /,''))}</p>`).join('')}</aside>`,title+' '+items.join(' '));
    }else add(`<h3>${inline(title)}</h3>`,title);
    continue;
  }
  if(inFAQ&&addQA(b))continue;
  if(b.startsWith('```')){
    const text=b.split('\n').slice(1,-1).join('\n'),id='code-'+(++code);
    add(`<div class="codeblock"><div class="codehead"><span>命令 / 文本</span><button class="copy-btn" data-copy="${id}" type="button">${icon('copy')}<span>复制</span></button></div><pre id="${id}"><code>${esc(text)}</code></pre></div>`,text);continue;
  }
  if(b.startsWith('|')){
    const rows=b.split('\n').map(r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim()));const [head,,...rest]=rows;
    add(`<div class="table-wrap" aria-label="表格，可横向滚动"><table><thead><tr>${head.map(c=>`<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rest.map(r=>`<tr>${r.map(c=>`<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,rows.map(r=>r.join(' ')).join(' '));continue;
  }
  if(/^(- |\d+\. )/.test(b)){
    const ordered=/^\d+\. /.test(b),tag=ordered?'ol':'ul';let items=[b];
    while(i+1<blocks.length&&(ordered?/^\d+\. /:/^- /).test(blocks[i+1]))items.push(blocks[++i]);
    add(`<${tag}${ordered?' class="steps"':''}>${items.map((item,j)=>`<li>${ordered?`<span class="step-n">${esc(item.match(/^\d+/)?.[0]||j+1)}</span>`:''}${inline(item.replace(/^(- |\d+\. )/,''))}</li>`).join('')}</${tag}>`,items.join(' '));continue;
  }
  add(`<p>${inline(b.replace(/\n/g,' '))}</p>`,b);
}
return {intro,sections};}
export function getArticle(a){return parseMarkdown(read(`content/tutorials/${a.id}.md`));}
export function searchRecords(){const records=[];for(const a of articles){const z=corpus.zones.find(z=>z.id===a.zone),d=getArticle(a);records.push({id:a.id,url:url(a.id),anchor:'',page:z?.name||'深入教程',title:a.id+' '+a.title,text:[a.meta,...d.intro.map(b=>b.text)].join(' ')});for(const s of d.sections)records.push({id:a.id,url:url(a.id),anchor:s.id,page:(z?.name||'深入教程')+' / '+a.title,title:s.title,text:s.blocks.map(b=>b.text).join(' ')});}records.push({id:'home',url:'/',anchor:'',page:'首页',title:'电子扫盲站',text:corpus.zones.map(z=>z.name).join(' ')},{id:'author',url:'/author/',anchor:'',page:'关于作者',title:'关于作者',text:'STELLA_磬壑 GitHub 作者信息 更新日志 '+logs.map(l=>l.content).join(' ')});return records;}
