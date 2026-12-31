"use strict";
(function(root){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function emphasize(text,section){
 const fill=[...new Set(section.fillTerms||[])].filter(Boolean).sort((a,b)=>b.length-a.length);
 const keys=[...new Set(section.keyTerms||[])].filter(Boolean).sort((a,b)=>b.length-a.length);
 const replace=(s,terms,render)=>{
  if(!terms.length)return render(s);
  const re=new RegExp(terms.map(reEsc).join('|'),'g');
  let html='',prev=0;
  for(const m of s.matchAll(re)){
   html+=render(s.slice(prev,m.index));html+='<strong class="note-key">'+esc(m[0])+'</strong>';prev=m.index+m[0].length;
  }
  return html+render(s.slice(prev));
 };
 if(!fill.length)return replace(text,keys,esc);
 const re=new RegExp(fill.map(reEsc).join('|'),'g');
 let html='',prev=0;
 for(const m of text.matchAll(re)){
  html+=replace(text.slice(prev,m.index),keys,esc);
  html+='<strong class="note-fill">'+esc(m[0])+'</strong>';prev=m.index+m[0].length;
 }
 return html+replace(text.slice(prev),keys,esc);
}
const splitPipe=line=>line.split(/[｜|]/).map(v=>v.trim());
function table(headers,rows,fmt){
 return '<div class="note-table-wrap"><table class="note-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>'<td data-label="'+esc(headers[i])+'"><span>'+fmt(v)+'</span></td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function paired(headers,rows,fmt){
 const numbered=rows.every(row=>row.every(v=>/^[①②③④⑤⑥⑦⑧⑨⑩]/.test(v)));
 return '<div class="note-paired">'+headers.map((head,i)=>'<div class="note-side '+(i===0?'first':'second')+'"><h4>'+esc(head)+'</h4>'+(numbered?'<ul>'+rows.map(r=>'<li>'+fmt(r[i])+'</li>').join('')+'</ul>':rows.map(r=>'<p>'+fmt(r[i])+'</p>').join(''))+'</div>').join('')+'</div>';
}
function renderBody(section){
 const fmt=s=>emphasize(s,section);
 const lines=section.text.split('\n');
 const out=[];
 for(let i=0;i<lines.length;){
  const line=lines[i].trim();
  if(!line){i++;continue;}
  // Fenced examples remain code, including indentation and original line breaks.
  // Never highlight or interpret markup inside the content.
  if(/^```(?:[a-zA-Z0-9_+#. -]*)$/.test(line)){
   const code=[];let j=i+1;
   while(j<lines.length&&lines[j].trim()!=='```'){code.push(lines[j]);j++}
   out.push('<pre class="note-code"><code>'+esc(code.join('\n'))+'</code></pre>');
   i=Math.min(lines.length,j+1);continue;
  }
  if(line.includes('｜')){
   const headers=splitPipe(line),rows=[];let j=i+1;
   while(j<lines.length&&lines[j].includes('｜')&&splitPipe(lines[j]).length===headers.length){rows.push(splitPipe(lines[j]));j++}
   if(rows.length){
    const pair=headers.length===2&&(/优点.*缺点|黑盒.*白盒|正面风险.*负面风险/.test(headers.join('')));
    out.push(pair?paired(headers,rows,fmt):table(headers,rows,fmt));i=j;continue;
   }
  }
  // A sequence of label:value records becomes a responsive table only if labels
  // repeat in identical order. Keep internal semicolons inside the cell.
  const labels=[...line.matchAll(/(?:^|；)([^；：]{1,24})：/g)].map(m=>m[1].trim());
  if(labels.length>=2){
   function record(s){
    if(!s.startsWith(labels[0]+'：'))return null;
    let rest=s.slice(labels[0].length+1),values=[];
    for(const label of labels.slice(1)){
     const needle='；'+label+'：',index=rest.indexOf(needle);
     if(index<0)return null;values.push(rest.slice(0,index));rest=rest.slice(index+needle.length);
    }
    values.push(rest);return values;
   }
   // First record can have a trailing freeform semicolon; choose the longest
   // shared prefix of labels across the first two records.
   let next=lines[i+1]||'';
   while(labels.length>=2&&!record(next))labels.pop();
   if(labels.length>=2){const rows=[];let j=i;
    while(j<lines.length){const r=record(lines[j]);if(!r)break;rows.push(r);j++}
    if(rows.length>=2){out.push(table(labels,rows,fmt));i=j;continue;}
   }
  }
  // Single-line numbered lists are readable as separate bullets.
  const parts=line.split(/(?=[①②③④⑤⑥⑦⑧⑨⑩])/).filter(Boolean);
  if(parts.filter(x=>/^[①②③④⑤⑥⑦⑧⑨⑩]/.test(x)).length>=2){
   const first=/^[①②③④⑤⑥⑦⑧⑨⑩]/.test(parts[0])?'':parts.shift();
   out.push((first?'<p>'+fmt(first)+'</p>':'')+'<ul class="note-enumerated">'+parts.map(p=>'<li><span class="note-number">'+esc(p[0])+'</span><span>'+fmt(p.slice(1).trim())+'</span></li>').join('')+'</ul>');i++;continue;
  }
  const kind=/^(?:易混|易错点|常错判断|考试辨析|特别注意|注意|判断题|判断|填空区别|查询数题|辨析|区分)[:：]/.test(line)?'warning':/^(?:记忆|简答模板|简答抓关键词|对比口诀|强弱记忆|辨析口诀|识别线索)[:：]/.test(line)?'memory':/^(?:了解|了解项|考点索引|覆盖索引|习题覆盖)[：:（]/.test(line)?'secondary':'';
  const flow=!kind&&line.includes('→')&&line.length<135&&!line.includes('；')&&!line.includes('。');
  out.push('<p class="'+(kind?'note-callout '+kind:flow?'note-flow':'note-paragraph')+'">'+fmt(line)+'</p>');
  i++;
 }
 return '<div class="note-body">'+out.join('')+'</div>';
}
function renderSection(s){
 const fig=typeof s.figure==='string'&&/^guides\/mcu-[a-z-]+\.svg$/.test(s.figure)?'<figure class="note-figure"><img src="'+esc(s.figure)+'" alt="'+esc(s.figureAlt||'考点示意图')+'"><figcaption>'+esc(s.figureAlt||'考点示意图')+'</figcaption></figure>':'';
 return '<section class="chapter-section"><h3>'+esc(s.title)+'</h3>'+fig+renderBody(s)+(s.source?'<div class="source"><strong>对应依据：</strong>'+esc(s.source)+'</div>':'')+'</section>';
}
const api={emphasize,renderBody,renderSection};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NoteRenderer=api;
})(typeof globalThis!=='undefined'?globalThis:this);
