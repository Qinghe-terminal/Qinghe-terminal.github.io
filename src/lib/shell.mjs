import {readFileSync} from 'node:fs';import {resolve} from 'node:path';import {esc,notices} from './content.mjs';
const read=n=>readFileSync(resolve('src/components',`${n}.html`),'utf8');
export const icons=read('icons'),navbar=read('navbar');
export const reader=read('reader');
const valid=notices.filter(n=>n.enabled!==false&&(!n.expires||Date.parse(n.expires)>Date.now()));
export const overlays=read('overlays').replace('<div class="dialog-body" id="announcementBody"></div>',`<div id="announcementBody" class="dialog-body">${valid.map(n=>`<section class="notice"><h3>${esc(n.title)}</h3><time>${esc(n.date)}</time><p>${esc(n.content)}</p></section>`).join('')}</div>`);
export function body(r){return icons+navbar+reader.replace('{{CONTENT}}',()=>r.html)+overlays;}
export const bootstrap=`try{let p=JSON.parse(localStorage.getItem('literacy-site-v3')||'{}');let t=p.theme||'system';document.documentElement.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t;let n=Number(p.size)||48;document.documentElement.style.setProperty('--h1',Math.max(42.5,Math.min(56,n))+'px');}catch{}`;
export function documentHTML(r){return `<!doctype html><html lang="zh-CN" class="${r.article?'article-route':''}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(r.title)} · 电子扫盲站</title><link rel="stylesheet" href="/styles/site.css"><script>${bootstrap}</script></head><body>${body(r)}<script type="module" src="/scripts/main.js"></script></body></html>`;}
