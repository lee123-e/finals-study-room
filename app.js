"use strict";
(() => {
const T={choice:'选择题',fill:'填空题',judge:'判断题',short:'简答题',calc:'计算题',comprehensive:'综合题',app:'应用题',code:'代码大题'};
const TYPES=Object.keys(T),OBJECTIVE=new Set(['choice','fill','judge']);
const C={
 network:{title:'计算机网络',short:'计算机网络',tag:'NETWORKS',count:8,desc:'从网络体系结构到交换与 ARP，复习协议、网络计算与关键流程。',chapters:['绪论','网络体系结构','应用层','运输层','网络层','数据链路层','物理层','以太网和 ARP'],spec:[['choice',15,2],['fill',10,1],['judge',10,2],['short',5,5],['comprehensive',1,15]],pdf:'guides/network.pdf'},
 software:{title:'面向对象软件工程',short:'面向对象软件工程',tag:'SOFTWARE ENGINEERING',count:9,desc:'从软件过程、UML、需求与设计，到实现测试及维护，按教材勾画范围过关。',chapters:['软件工程基础','UML','项目管理','需求调研','需求建模','分析','设计','实现与测试','软件维护'],spec:[['choice',20,2],['fill',10,1],['judge',10,1],['short',4,8],['app',2,4]],pdf:'guides/software.pdf'},
 mcu:{title:'单片机应用开发',short:'单片机',tag:'ARDUINO UNO R3',count:4,desc:'前两章 + 12月31日课堂补充 · LED、LCD、数码管、传感器与执行器。',chapters:['单片机基础与程序设计','引脚控制与外设应用','常见输出设备','常见传感器与执行器'],spec:[['choice',15,2],['fill',10,1],['judge',10,2],['short',4,5],['code',2,10]],pdf:'guides/mcu.pdf'},
 web:{title:'Web应用开发',short:'Web应用开发',tag:'JAVA WEB',count:4,unit:'课时',desc:'四课时课堂重点与 PPT 习题范围，练习 Spring Boot、Thymeleaf、MyBatis 及动态 SQL。',chapters:['Servlet 与 Spring Boot 基础','Controller 与 Thymeleaf','MyBatis 核心配置与 CRUD','动态 SQL 与三层架构'],spec:[['choice',15,2],['fill',10,1],['judge',10,2],['short',4,5],['code',2,10]],pdf:'guides/web.pdf'}
};
const ICONS={
 web:'<rect x="2.5" y="3" width="19" height="18" rx="2"/><path d="M2.5 8h19M9 11l-3 3 3 3m6-6 3 3-3 3m-2-6-2 6"/>',
 mcu:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z"/>',
 home:'<path d="m3 10 9-7 9 7v11H3V10Z M9 21v-7h6v7"/>',
 book:'<path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3z M12 6v15"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
 exam:'<path d="M8 4H5v17h14V4h-3M9 3h6v4H9zM8 12l2 2 5-5M8 18h8"/>',
 wrong:'<path d="M5 3h12l3 3v15H5zM17 3v4h3M9 11l6 6m0-6-6 6"/>',
 history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5M12 7v5l4 2"/>',
 network:'<rect x="8" y="2" width="8" height="6" rx="1.5"/><rect x="2" y="16" width="7" height="6" rx="1.5"/><rect x="15" y="16" width="7" height="6" rx="1.5"/><path d="M12 8v4m-7 4v-4h14v4"/>',
 software:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12M13 13h5m-5 4h5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
 file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[name]||ICONS.book)+'</svg>'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const safePath=(s)=>typeof s==='string'&&/^guides\/[\w\u3400-\u9fff.()\- ]+\.(svg|png|jpe?g|webp)$/i.test(s)&&!s.includes('..')?s:'';
const courseMark=id=>'<span class="course-mark '+(id==='software'?'soft':id==='web'?'web':'')+'">'+icon(id)+'</span>';
const typeOf=q=>q.type==='code'&&String(q.id).startsWith('mcu-')?'代码题':T[q.type]||q.type;
const unitOf=id=>C[id]?.unit||'章';
const allUnits=()=>Object.values(C).reduce((sum,c)=>sum+c.count,0);
function lessonLabel(ch,id){return id==='web'?'第 '+ch+' 课时':'第 '+ch+' 章'}
const makeId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
const shuffle=(xs,rng=Math.random)=>{const a=xs.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function norm(x){return String(x??'').normalize('NFKC').trim().toLowerCase().replace(/\s/g,'').replace(/[。.!！；;，,]+$/g,'').replace(/[–—]/g,'-')}
function answered(q,v){return q.type==='judge'?typeof v==='boolean':q.type==='choice'?Number.isInteger(v):typeof v==='string'&&v.trim().length>0}
function points(q){return (q.rubric||[]).reduce((n,r)=>n+Number(r.points||0),0)||1}
function isCorrect(q,v){
 if(!answered(q,v))return false;
 if(q.type==='choice'||q.type==='judge')return v===q.answer;
 if(q.type==='fill'){if(Array.isArray(q.answerGroups)&&q.answerGroups.length>1)return matchBlanks(q,v);return (Array.isArray(q.answer)?q.answer:[q.answer]).some(a=>norm(a)===norm(v));}
 return null;
}
function matchBlanks(q,v){const clean=x=>norm(x).replace(/[、,，;；/|]+/g,'');const value=clean(v),groups=q.answerGroups.map(g=>g.map(clean).filter(Boolean));const visit=(rest,remaining)=>!remaining.length?!rest.length:remaining.some((g,i)=>(q.unorderedBlanks||i===0)&&g.some(a=>rest.startsWith(a)&&visit(rest.slice(a.length),remaining.filter((_,k)=>k!==i))));return visit(value,groups)}
function labelTopic(q){return String(q.topic||'').trim().toLowerCase().replace(/\s/g,'')}
function balancedPick(pool,count,{chapterCounts={},topicCounts={},rng=Math.random}={}){
 const candidates=shuffle(pool,rng),picked=[];
 while(picked.length<count&&candidates.length){
  let chosen=0,best=Infinity;
  for(let i=0;i<candidates.length;i++){
   const q=candidates[i], t=labelTopic(q), dup=t?(topicCounts[t]||0):0;
   const rank=dup*8+(chapterCounts[q.chapter]||0)*2+(q.difficulty==='综合'?0.15:0)+rng()*.7;
   if(rank<best){chosen=i;best=rank}
  }
  const [q]=candidates.splice(chosen,1);picked.push(q);
  chapterCounts[q.chapter]=(chapterCounts[q.chapter]||0)+1;const t=labelTopic(q);if(t)topicCounts[t]=(topicCounts[t]||0)+1;
 }
 return picked;
}
function makeExam(course,bank,rng=Math.random,variantFn){
 const counts={},topics={},groups={};const spec=C[course].spec.map(([t,n,p])=>{if(course==='web'&&t==='code'){const drawn=rng()<.5?1:2;return [t,drawn,20/drawn]}return [t,n,p]});
 let pinned=null;
 if(course==='network'){
  let comp=null;
  if(typeof variantFn==='function'){try{const q=variantFn();if(q&&q.type==='comprehensive'&&q.stem&&points(q)===15)comp=q}catch(e){/* use reviewed fixed variants */}}
  if(!comp)comp=shuffle(bank.filter(q=>q.type==='comprehensive'),rng)[0];
  if(!comp)throw new Error('缺少综合题，暂时无法生成完整试卷。');
  groups.comprehensive=[{...comp,score:15}];
  // Reserve the comprehensive topic(s) first so other sections avoid repeating calculation ideas.
  counts[comp.chapter]=1;
  const compText=String(comp.topic||'')+' '+comp.stem;
  const overlaps=[
    [/香农|shannon/i,/香农|shannon/i],
    [/crc|fcs|循环冗余/i,/crc|fcs|循环冗余/i],
    [/子网|最长前缀|掩码|路由表/i,/子网|最长前缀|掩码|路由表/i]
  ];
  for(const [match,topicMatch] of overlaps)if(match.test(compText))for(const q of bank)if(topicMatch.test(q.topic||''))topics[labelTopic(q)]=2;
  // Teacher explicitly emphasized Shannon: every network paper includes it, even if the
  // randomly generated comprehensive question happens to be entirely about subnetting.
  if(!/香农|shannon/i.test(compText)){
    const shannon=shuffle(bank.filter(q=>OBJECTIVE.has(q.type)&&/香农|shannon/i.test((q.topic||'')+' '+q.stem)),rng);
    pinned=shannon[0];
    if(!pinned)throw new Error('缺少香农公式专项题，无法满足重点组卷规则。');
    counts[pinned.chapter]=(counts[pinned.chapter]||0)+1;
    topics[labelTopic(pinned)]=(topics[labelTopic(pinned)]||0)+3;
  }
 }else if(course==='software'){
  const apps=bank.filter(q=>q.type==='app');
  if(apps.length<4)throw new Error('四道应用题尚未完整，暂不能组卷。');
  groups.app=shuffle(apps.slice(0,4),rng).slice(0,2).map(q=>({...q,score:4,optional:false}));
 }
 // Construct groups in ascending pool-size ratio; tight pools before broad pools.
 const constrained=spec.filter(([t])=>t!=='app'&&t!=='comprehensive').sort((a,b)=>bank.filter(q=>q.type===a[0]).length/a[1]-bank.filter(q=>q.type===b[0]).length/b[1]);
 for(const [t,n,p] of constrained){
   const pin=pinned?.type===t?[pinned]:[];
   if(course==='mcu'){const want=({choice:3,fill:2,judge:1,code:1}[t]||0);if(want)pin.push(...balancedPick(bank.filter(q=>q.type===t&&q.parameterFocus===true),Math.min(want,n-pin.length),{chapterCounts:counts,topicCounts:topics,rng}));}
   const reserved=new Set(pin.map(q=>q.id));
   const pick=balancedPick(bank.filter(q=>q.type===t&&!reserved.has(q.id)),n-pin.length,{chapterCounts:counts,topicCounts:topics,rng});
   if(pick.length+pin.length<n)throw new Error(T[t]+'题库只有 '+(pick.length+pin.length)+' 道，需 '+n+' 道。');
   groups[t]=shuffle([...pin,...pick],rng).map(q=>({...q,score:p}));
 }
 return spec.flatMap(([t])=>groups[t]);
}
// Independent, fixed blind paper; only the teacher's required lab scenarios are randomly drawn.
function makeBlindExam(blind,bank,rng=Math.random){
 const spec=C.software.spec;
 if(!Array.isArray(blind)||blind.length!==44||new Set(blind.map(q=>q.id)).size!==44||blind.some(q=>bank.some(b=>b.id===q.id)))throw new Error('盲测卷题目尚未完整。');
 const apps=bank.filter(q=>q.type==='app');
 if(apps.length!==4)throw new Error('实验场景尚未完整。');
 return spec.flatMap(([t,n,p])=>{
  const group=t==='app'?shuffle(apps,rng).slice(0,2):blind.filter(q=>q.type===t);
  if(group.length!==n)throw new Error('盲测卷'+T[t]+'题量不正确。');
  return group.map(q=>({...q,score:p,optional:false}));
 });
}
function makeTextbookExam(bank){if(!Array.isArray(bank)||bank.length!==105||new Set(bank.map(q=>q.id)).size!==105)throw new Error('教材原题尚未完整。');return bank.map(q=>({...q,score:1,optional:false}));}
const examKind=k=>k==='exam'||k==='blind'||k==='textbook';
const kindTitle=k=>k==='textbook'?'教材原题测试':k==='blind'?'独立盲测卷':k==='exam'?'模拟考试':'专项练习';
function objectiveScore(q,a){return isCorrect(q,a)?q.score:0}
function countSelected(session){return session.qs}
function grades(session){
 const by={};let earned=0,max=0,pending=0,correct=0,wrong=0;
 for(const q of countSelected(session)){
  const t=by[q.type]||(by[q.type]={earned:0,max:0,pending:0,num:0});let sc=null;
  if(OBJECTIVE.has(q.type))sc=objectiveScore(q,session.answers[q.id]);
  else if(Object.hasOwn(session.manual,q.id))sc=Math.max(0,Math.min(q.score,Number(session.manual[q.id])||0));
  max+=q.score;t.max+=q.score;t.num++;
  if(sc===null){pending+=q.score;t.pending+=q.score}else {earned+=sc;t.earned+=sc;if(sc===q.score)correct++;else wrong++}
 }
 return {earned,max,pending,correct,wrong,by}
}
if(typeof module!=='undefined'&&module.exports){module.exports={makeExam,makeBlindExam,makeTextbookExam,balancedPick,isCorrect,grades,answered,points,countSelected,norm,shuffle,C};return}
const root=document.getElementById('main'),sidebar=document.getElementById('sidebar'),dialog=document.getElementById('dialog');
const $=id=>document.getElementById(id);
const CACHE='final-study:v1';
const initial=()=>({course:'network',history:[],wrong:{},active:null});
function readStore(){try{const v=JSON.parse(localStorage.getItem(CACHE)||'null');if(v&&typeof v==='object'&&Array.isArray(v.history)&&v.wrong&&typeof v.wrong==='object'&&C[v.course])return v}catch{}return initial()}
let local=readStore(),course=local.course,view='home',data={},failures={},blindBank=[],textbookBank=[],notesChapter=1,practiceCfg={chapters:[],type:'all',qty:'20',custom:'20',mode:'step',onlyWrong:false,paramOnly:false},session=local.active||null,current=0,reviewFilter='all',toastTimer,timerTick=null;
const navs=[['home','学习首页','home'],['notes','知识点库','book'],['practice','专项突破','target'],['exam','模拟考试','exam'],['wrong','错题本','wrong'],['history','练习历史','history']];
function save(){try{localStorage.setItem(CACHE,JSON.stringify(local));return true}catch(e){toast('无法写入本机存储，请导出学习记录。');return false}}
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3000)}
function qlist(id=course){return data[id]?.bank||[]}
function nlist(id=course){return data[id]?.notes?.chapters||[]}
function cntWrong(id=course){return Object.values(local.wrong).filter(w=>w.course===id).length}
function typeCounts(bank){return Object.fromEntries(TYPES.map(t=>[t,bank.filter(q=>q.type===t).length]))}
function chTitle(ch,id=course){return nlist(id).find(n=>Number(n.id)===Number(ch))?.title||C[id].chapters[Number(ch)-1]||'综合知识点'}
function chLabel(ch,id=course){const title=chTitle(ch,id);return id==='web'&&/^课时[一二三四五六七八九十\d]/.test(title)?title:lessonLabel(ch,id)+' · '+title}
function formatDate(t){return new Date(t).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}
function elapsed(ms){const sec=Math.max(0,Math.floor(ms/1000));return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':')}
function timeNow(){return session?.ended?session.ended-session.started:Date.now()-(session?.started||Date.now())}
function showDialog(title,text,actions){dialog.innerHTML='<h2>'+esc(title)+'</h2><p>'+esc(text)+'</p><div class="dialog-actions"></div>';const area=dialog.querySelector('.dialog-actions');for(const a of actions){const b=document.createElement('button');b.type='button';b.className='btn '+(a.style||'');b.textContent=a.label;b.onclick=()=>{dialog.close();a.fn?.()};area.append(b)}dialog.showModal()}
function confirmAction(title,text,fn,yes='确认'){showDialog(title,text,[{label:'取消'},{label:yes,style:'primary',fn}])}
function stopTimer(){if(timerTick){clearInterval(timerTick);timerTick=null}}
function setTimer(){stopTimer();timerTick=setInterval(()=>{const e=$('timerValue');if(e)e.textContent=elapsed(timeNow())},1000)}
function updateSidebar(){
 sidebar.innerHTML='<div><div class="side-label">学习空间</div><div class="navgroup">'+navs.map(([id,label,ico])=>'<button class="navbtn '+(view===id?'active':'')+'" data-nav="'+id+'">'+icon(ico)+'<span class="nav-label">'+esc(label)+'</span><span class="nav-short" aria-hidden="true">'+({home:'首页',notes:'知识点',practice:'专项',exam:'模考',wrong:'错题',history:'历史'}[id]||esc(label))+'</span>'+(id==='wrong'?'<span class="nav-count">'+cntWrong()+'</span>':'')+'</button>').join('')+'</div></div><div><div class="side-label">当前科目</div><div class="course-switch">'+Object.keys(C).map(id=>'<button class="course-mini '+(course===id?'selected':'')+'" data-course="'+id+'">'+courseMark(id)+'<span><strong>'+esc(C[id].title)+'</strong><small>'+C[id].count+' '+unitOf(id)+' · '+qlist(id).length+' 题</small></span></button>').join('')+'</div></div><div class="sidebar-tip">每道题均关联教材或讲义依据。<br>复习记录只保存在当前浏览器，适合独立练习。</div>';
 sidebar.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>navigate(b.dataset.nav));sidebar.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>switchCourse(b.dataset.course));
}
function switchCourse(id,dest=null){if(!C[id])return;const go=()=>{course=id;local.course=id;save();notesChapter=1;practiceCfg.chapters=[];practiceCfg.type='all';practiceCfg.onlyWrong=false;practiceCfg.paramOnly=false;if(dest)view=dest;else if(['session','review'].includes(view))view='home';render();if(view==='notes'&&matchMedia('(min-width:851px)').matches)window.scrollTo({top:0,behavior:'instant'})};if(view==='session'&&session&&!session.ended)confirmAction('暂离练习？','当前答题保存在本机，可从首页继续。',go,'暂离');else go()}
function navigate(v){const go=()=>{view=v;render();window.scrollTo({top:0,behavior:'instant'});root.focus({preventScroll:true})};if(view==='session'&&session&&!session.ended&&v!=='session')confirmAction('暂离练习？','已作答内容会在本机保留，稍后可继续。',go,'暂离');else go()}
function render(){document.body.dataset.view=view;stopTimer();updateSidebar();switch(view){case 'notes':renderNotes();break;case 'practice':renderPractice();break;case 'exam':renderExamSetup();break;case 'textbookShort':renderTextbookShort();break;case 'session':renderSession();break;case 'review':renderReview();break;case 'wrong':renderWrong();break;case 'history':renderHistory();break;default:renderHome()}}
function hd(title,sub,right=''){return '<div class="page-head page-head-row"><div><div class="crumb">'+esc(C[course].title)+'</div><h1>'+title+'</h1><p>'+sub+'</p></div>'+right+'</div>'}
function errorNotice(id=course){return failures[id] ? '<div class="notice red">部分资料加载失败：'+esc(failures[id])+ '。请刷新网页后重试。</div>':''}
function renderHome(){
 const history=local.history.filter(h=>h.course===course);const final=history.filter(h=>h.snapshot&&grades(h.snapshot).pending===0&&grades(h.snapshot).max);const avg=final.length?Math.round(final.reduce((sum,h)=>{const g=grades(h.snapshot);return sum+100*g.earned/g.max},0)/final.length):'—';
 root.innerHTML='<section class="hero"><div class="hero-content"><span class="eyebrow">FINAL STUDY · 期末冲刺</span><h1>把每一个重要考点，<br>学到真正会用。</h1><p>跟着老师标出的重点，按章节复习。读完讲义后，按章节练习并复习错题。</p><div class="hero-actions"><button class="btn primary" id="homePractice">'+icon('target')+'开始专项练习</button><button class="btn" id="homeExam">'+icon('exam')+'生成模拟卷</button>'+(local.active?'<button class="btn" id="resume">继续未完成练习</button>':'')+'</div></div><div class="hero-visual" aria-hidden="true"><div class="study-sheet"><div class="sheet-header"><span class="sheet-icon">'+icon('book')+'</span><div><span>复习知识库</span><small>STUDY LIBRARY</small></div></div><div class="sheet-total">'+Object.keys(C).reduce((n,id)=>n+qlist(id).length,0)+'<span> 道题</span></div><div class="sheet-rule"></div>'+Object.keys(C).map(id=>'<div class="sheet-row"><i class="sheet-dot '+(id==='software'?'soft':id==='web'?'web':'net')+'"></i>'+esc(C[id].title)+' <b>'+qlist(id).length+'</b></div>').join('')+'</div><div class="study-chip"><span class="study-tick">'+icon('check')+'</span><div><strong>'+allUnits()+' 章 / 课时知识点</strong><small>四科复习资料</small></div></div></div></section>'+
 '<div class="section-title"><div><h2>课程资料</h2><p>任选一门课，开始你的复习计划</p></div><span class="pill green">'+Object.keys(C).length+' 门课程 · '+allUnits()+' 章 / 课时</span></div><div class="cards-grid">'+Object.keys(C).map(id=>{const c=C[id],bank=qlist(id);return '<article class="course-card '+id+'-card"><div class="course-head">'+courseMark(id)+'<div><span class="eyebrow" style="font-size:10px;margin-bottom:3px">'+c.tag+'</span><h3>'+esc(c.title)+'</h3></div><span class="course-tag">'+(id===course?'当前科目':'可切换')+'</span></div><p>'+esc(c.desc)+'</p><div class="course-metrics"><span><strong>'+c.count+'</strong>'+unitOf(id)+'</span><span><strong>'+bank.length+'</strong>道题</span><span><strong>'+cntWrong(id)+'</strong>待巩固</span></div><div class="card-actions"><button class="btn" data-home-course="'+id+'" data-dest="notes">知识点和讲义</button><button class="btn primary" data-home-course="'+id+'" data-dest="practice">进入练习</button></div>'+errorNotice(id)+'</article>'}).join('')+'</div>'+
 '<div class="section-title"><div><h2>复习工具</h2></div></div><div class="quick-grid">'+[['notes','book','知识点库','按章节查阅教材考点'],['practice','target','专项突破','按题型和章节集中训练'],['exam','exam','随机模拟考试','按科目生成 100 分自测卷']].map(([v,i,t,d])=>'<button class="quick-card" data-quick="'+v+'">'+icon(i)+'<strong>'+t+'</strong><span>'+d+'</span></button>').join('')+'</div>'+
 '<div class="section-title"><div><h2>我的学习</h2><p>'+esc(C[course].title)+' · 当前浏览器</p></div><button class="btn small subtle" id="homeHistory">查看记录</button></div><div class="stats-row"><div class="stat"><span class="stat-icon">'+icon('exam')+'</span><span class="value">'+history.length+'</span><div class="label">完成练习</div></div><div class="stat"><span class="stat-icon">'+icon('wrong')+'</span><span class="value">'+cntWrong()+'</span><div class="label">待复习错题</div></div><div class="stat"><span class="stat-icon">'+icon('target')+'</span><span class="value">'+avg+(avg==='—'?'':'%')+'</span><div class="label">平均得分率（已评分）</div></div></div>';
 $('homePractice').onclick=()=>navigate('practice');$('homeExam').onclick=()=>navigate('exam');$('homeHistory').onclick=()=>navigate('history');
 root.querySelectorAll('[data-home-course]').forEach(b=>b.onclick=()=>switchCourse(b.dataset.homeCourse,b.dataset.dest));root.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>navigate(b.dataset.quick));if($('resume'))$('resume').onclick=()=>{session=local.active;course=session.course;local.course=course;current=session.cursor||0;view='session';render()};
}
function renderNotes(){
 const chapters=nlist(),chapter=chapters.find(n=>Number(n.id)===notesChapter)||chapters[0];
 const pdfLink='<a class="btn" href="'+C[course].pdf+'" target="_blank" rel="noopener">'+icon('file')+'打开完整讲义 PDF</a>';
 root.innerHTML=hd('知识点库','按课堂重点复习，查阅详细讲义及页码。',pdfLink)+errorNotice()+(chapter?'<div class="knowledge-grid"><nav class="chapter-list" aria-label="章节列表"><div class="chapter-list-label">'+(course==='web'?'课时':'章节')+'目录</div>'+chapters.map(n=>'<button class="'+(n.id===chapter.id?'active':'')+'"'+(n.id===chapter.id?' aria-current="true"':'')+' data-chapter="'+Number(n.id)+'"><span class="chapter-num">'+String(n.id).padStart(2,'0')+'</span>'+esc(n.title)+'</button>').join('')+'</nav><div class="chapter-content panel"><div class="chapter-heading"><span class="eyebrow">'+(course==='web'?'LESSON':'CHAPTER')+' '+String(chapter.id).padStart(2,'0')+'</span><h2>'+esc(chapter.title)+'</h2><p>'+esc(chapter.scope||'')+'</p>'+((chapter.pages||[]).length?'<div class="lesson-actions"><a class="btn small" href="'+C[course].pdf+'#page='+Number(chapter.pages[0])+'" target="_blank" rel="noopener">'+icon('file')+'查看本'+unitOf(course)+'讲义 · 第 '+esc(chapter.pages.join('、'))+' 页</a></div>':'')+'</div>'+'<div class="note-legend"><span><strong class="note-fill">红色加粗</strong> 题库填空词</span><span><strong class="note-key">蓝色加粗</strong> 复习关键词</span><span class="note-legend-warning">橙色提示 易混与注意</span><small>标记依据现有讲义与题库，不代表确定考试原题。</small></div>'+(chapter.sections||[]).map(s=>NoteRenderer.renderSection(s)).join('')+'<div class="lesson-actions"><button class="btn primary" id="chapterPractice">'+icon('target')+'练习本'+unitOf(course)+'知识点</button></div></div></div>':'<div class="empty"><h3>章节索引正在准备</h3><p>可以先打开完整讲义。</p></div>');
 root.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>{notesChapter=Number(b.dataset.chapter);renderNotes();if(matchMedia('(min-width:851px)').matches){window.scrollTo({top:0,behavior:'instant'});const active=root.querySelector('[data-chapter].active');if(active){active.focus({preventScroll:true});const list=active.parentElement;list.scrollLeft+=active.getBoundingClientRect().left-list.getBoundingClientRect().left-(list.clientWidth-active.offsetWidth)/2}}});
 if($('chapterPractice'))$('chapterPractice').onclick=()=>{practiceCfg.chapters=[Number(chapter.id)];practiceCfg.onlyWrong=false;practiceCfg.paramOnly=false;view='practice';render()};
}
function practicePool(){let a=qlist().filter(q=>practiceCfg.type==='all'||q.type===practiceCfg.type);if(practiceCfg.chapters.length)a=a.filter(q=>practiceCfg.chapters.includes(Number(q.chapter)));if(practiceCfg.onlyWrong){const wrong=Object.values(local.wrong).filter(w=>w.course===course&&w.q);const known=new Set(a.map(q=>q.id));for(const w of wrong){if(!known.has(w.q.id)&&(!practiceCfg.chapters.length||practiceCfg.chapters.includes(Number(w.q.chapter)))&&(practiceCfg.type==='all'||practiceCfg.type===w.q.type))a.push(w.q)}const ids=new Set(wrong.map(w=>w.q.id));a=a.filter(q=>ids.has(q.id))}if(course==='mcu'&&practiceCfg.paramOnly)a=a.filter(q=>q.parameterFocus===true);return a}
function requestedQty(){return Math.max(1,Math.min(100,Math.floor(Number(practiceCfg.qty==='custom'?practiceCfg.custom:practiceCfg.qty)||1)))}
function renderPractice(){
 const available=practicePool().length,paramBank=course==='mcu'&&practiceCfg.paramOnly?qlist().filter(q=>q.parameterFocus===true):qlist(),counts=typeCounts(paramBank),paramCount=qlist().filter(q=>q.parameterFocus===true).length;const chips=(opts,sel,attr)=>opts.map(([v,l])=>'<button class="chip '+(v===sel?'selected':'')+'" type="button" '+attr+'="'+esc(v)+'" aria-pressed="'+(v===sel)+'">'+esc(l)+'</button>').join('');
 root.innerHTML=hd('专项突破','自由组合范围、题型与练习方式，集中拿下薄弱考点。')+errorNotice()+'<div class="panel form-panel"><div class="formrow"><div class="formlabel">复习范围 <button class="btn small subtle" id="allCh">全部'+(course==='web'?'课时 / 清除选择':'章节 / 清除选章')+'</button></div><div class="chapter-pills">'+Array.from({length:C[course].count},(_,i)=>i+1).map(ch=>'<button class="chip '+(!practiceCfg.chapters.length||practiceCfg.chapters.includes(ch)?'selected':'')+'" data-pch="'+ch+'" aria-pressed="'+(!practiceCfg.chapters.length||practiceCfg.chapters.includes(ch))+'"><span class="chapter-num">'+String(ch).padStart(2,'0')+'</span>'+esc(chTitle(ch))+'</button>').join('')+'</div><div class="source">选中 '+(practiceCfg.chapters.length?practiceCfg.chapters.length:C[course].count)+' '+unitOf(course)+'。首次点击将从全部范围改为指定范围。</div></div>'+
 '<div class="formrow"><div class="formlabel">练习题型</div><div class="option-row">'+chips([['all','混合题型'],...TYPES.filter(t=>counts[t]>0||practiceCfg.type===t).map(t=>[t,(course==='mcu'&&t==='code'?'代码题':T[t])+' · '+counts[t]])],practiceCfg.type,'data-type')+'</div></div>'+
 (course==='mcu'?'<div class="formrow"><label class="switch-field"><input id="paramOnly" type="checkbox" '+(practiceCfg.paramOnly?'checked':'')+'> 只练函数参数专项（'+paramCount+' 道）</label><div class="source">函数名、参数位置及含义、返回值和单位，含代码挖空。</div></div>':'')+
 '<div class="formrow"><div class="formlabel">练习数量 <small>实际可用 <strong id="avail">'+available+'</strong> 题</small></div><div class="option-row">'+chips([['10','10 题'],['20','20 题'],['30','30 题'],['custom','自定义']],practiceCfg.qty,'data-qty')+'</div>'+(practiceCfg.qty==='custom'?'<label class="custom-qty">输入题量 <input class="line-field number-input" id="customQty" type="number" min="1" max="100" value="'+esc(practiceCfg.custom)+'"> 题（最多100）</label>':'')+'</div>'+
 '<div class="formrow"><div class="formlabel">练习模式</div><div class="option-row">'+chips([['step','逐题解析'],['paper','整组选答 · 统一交卷']],practiceCfg.mode,'data-mode')+'</div></div>'+
 '<div class="formrow"><label class="switch-field"><input id="onlyWrong" type="checkbox" '+(practiceCfg.onlyWrong?'checked':'')+'> 只练错题本中的题目（本机 '+cntWrong()+' 道）</label></div>'+
 '<div class="notice">主观题一律在纸上作答，写完后标记已完成；查看参考答案和评分点自行打分。</div><div class="formfoot"><p id="practiceSummary">本次抽取 '+Math.min(available,requestedQty())+' 道不重复题'+(available<requestedQty()?'，当前题量不足，按实际题量出题':'')+'。</p><button class="btn primary" id="startPractice" '+(available?'':'disabled')+'>开始专项练习</button></div></div>';
 $('allCh').onclick=()=>{practiceCfg.chapters=[];renderPractice()};
 root.querySelectorAll('[data-pch]').forEach(b=>b.onclick=()=>{const ch=Number(b.dataset.pch);practiceCfg.chapters=practiceCfg.chapters.includes(ch)?practiceCfg.chapters.filter(v=>v!==ch):[...practiceCfg.chapters,ch];renderPractice()});
 for(const [attr,key] of [['type','type'],['qty','qty'],['mode','mode']])root.querySelectorAll('[data-'+attr+']').forEach(b=>b.onclick=()=>{practiceCfg[key]=b.dataset[attr];renderPractice()});
 $('onlyWrong').onchange=e=>{practiceCfg.onlyWrong=e.target.checked;renderPractice()};if($('paramOnly'))$('paramOnly').onchange=e=>{practiceCfg.paramOnly=e.target.checked;if(practiceCfg.paramOnly&&practiceCfg.type!=='all'&&!qlist().some(q=>q.parameterFocus===true&&q.type===practiceCfg.type))practiceCfg.type='all';renderPractice()};if($('customQty'))$('customQty').oninput=e=>{practiceCfg.custom=e.target.value;$('practiceSummary').textContent='本次抽取 '+Math.min(available,requestedQty())+' 道不重复题'+(available<requestedQty()?'（按实际题量）':'')+'。'};
 $('startPractice').onclick=()=>{const pool=practicePool(),qs=balancedPick(pool,Math.min(pool.length,requestedQty())).map(q=>({...q,score:OBJECTIVE.has(q.type)?1:points(q),optional:false}));startSession(qs,'practice',practiceCfg.mode)};
}
function renderExamSetup(){
 const counts=typeCounts(qlist()),sp=C[course].spec;let missing=sp.filter(([t,n])=>counts[t]<(t==='app'?4:n)&&!(t==='comprehensive'&&typeof window.makeNetworkVariant==='function')).map(([t])=>T[t]);
 root.innerHTML=hd('模拟考试','按照期末复习范围随机组卷，不重复抽取同一题目。')+errorNotice()+'<div class="panel form-panel"><div class="course-head">'+courseMark(course)+'<div><h2>'+esc(C[course].title)+' · 100 分模拟卷</h2><p>共 '+C[course].count+' '+unitOf(course)+'，均衡抽取指定范围内题目。</p></div></div><table class="paper-matrix"><thead><tr><th>题型</th><th>题量</th><th>每题分值</th><th>小计</th></tr></thead><tbody>'+sp.map(([t,n,p])=>'<tr><td>'+(course==='mcu'&&t==='code'?'代码题':T[t])+(t==='app'?'<span class="type-detail">实验指定任务，系统从4题抽2题</span>':t==='code'?(course==='web'?'<span class="type-detail">随机抽取 1 道或 2 道，均须完成</span>':'<span class="type-detail">给定代码框架，每题5处挖空</span>'):'')+'</td><td>'+(t==='code'&&course==='web'?'1–2':n)+' 道'+(t==='app'?'（系统随机抽取）':'')+'</td><td>'+(t==='code'&&course==='web'?'10 或 20':p)+' 分</td><td>'+n*p+' 分</td></tr>').join('')+'</tbody><tfoot><tr><td>满分</td><td>'+(course==='web'?'40–41':sp.reduce((a,x)=>a+x[1],0))+' 道</td><td></td><td>100 分</td></tr></tfoot></table>'+
 '<div class="notice">随机选题兼顾章节覆盖，计时从开始答卷起算；主观题在纸上作答，交卷后对照评分标准自行打分。'+(course==='software'?'应用题从实验指导书固定四个任务中由系统随机抽取两道，两道均须完成。':course==='web'?'Web 题量与分值为复习模拟配置（非老师正式卷面题量）。每套随机指定 1 道代码题（20 分）或 2 道代码题（每道 10 分），参考代码和采分点在交卷后查看。':course==='mcu'?'单片机题量和分值为复习自测配置，非老师确认的正式试卷。12月31日老师点名 LED、LCD、超声波代码；本卷保留原题型分值，每卷至少抽3道参数选择、2道参数填空、1道参数判断；抽2道代码挖空题（每题5空、每空2分），至少1道来自新参数专项。':'综合大题含教材重点计算内容，参考答案列出关键步骤。')+'</div>'+(missing.length?'<div class="notice amber">题量不足：'+esc(missing.join('、'))+'，暂时不能生成完整试卷。</div>':'')+'<div class="formfoot"><p>每次重新组卷均随机选题，重复出现同一考点有助于巩固。</p><button class="btn primary" id="startExam" '+(missing.length?'disabled':'')+'>'+icon('exam')+'随机生成试卷</button></div></div>';
 if(course==='network'){
  const active=local.active?.course==='network'&&local.active.kind==='textbook'&&!local.active.ended;
  root.insertAdjacentHTML('beforeend','<div class="panel form-panel textbook-card" style="margin-top:20px"><div class="course-head">'+courseMark('network')+'<div><span class="eyebrow">TEXTBOOK EXERCISES</span><h2>教材勾画原题集中测试</h2><p>105 道 · 按原章节、题号排列 · 独立于随机模拟卷</p></div><span class="pill green">已核对教材</span></div><div class="notice">42 道选择、27 道填空、21 道判断、10 道简答、5 道计算；每题 1 分，满分 105 分，非正式 100 分卷。填写多空时可用顿号或逗号分隔，主观题纸笔作答。每道客观题都有答案、解析及讲义知识点位置。第3章选择11按老师口径选B。'+(textbookBank.length?'':'资料暂未加载，请刷新。')+'</div><div class="lesson-actions"><button class="btn primary" id="startTextbook" '+(!textbookBank.length?'disabled':'')+'>'+icon('exam')+(active?'继续原题测试':'开始集中测试')+'</button><button class="btn" id="stepTextbook" '+(!textbookBank.length?'disabled':'')+'>逐题核对</button><button class="btn" id="showTextbookShort" '+(!textbookBank.length?'disabled':'')+'>'+icon('book')+'简答题速背</button></div></div>');
  const runTextbook=(mode)=>{try{if(active&&mode==='paper'){session=local.active;current=session.cursor||0;view='session';render();return}startSession(makeTextbookExam(textbookBank),'textbook',mode)}catch(e){toast(e.message)}};
  $('startTextbook').onclick=()=>runTextbook('paper');$('stepTextbook').onclick=()=>runTextbook('step');$('showTextbookShort').onclick=()=>navigate('textbookShort');
 }
 if(course==='software'){
  const old=local.history.some(h=>h.course==='software'&&h.kind==='blind'),active=local.active?.course==='software'&&local.active.kind==='blind'&&!local.active.ended;
  root.insertAdjacentHTML('beforeend','<div class="panel form-panel" style="margin-top:20px"><div class="course-head">'+courseMark('software')+'<div><span class="eyebrow">INDEPENDENT TEST</span><h2>软工独立盲测卷 A</h2><p>单独出题 · 100 分 · 不与常规题库混抽</p></div><span class="pill '+(old?'amber':'green')+'">'+(old?'已交卷':'首次盲测')+'</span></div><div class="notice">40 道客观题、4 道简答题全部重新设计，应用题仍按老师规定从四个固定实验任务中随机指定两道。交卷前不显示章节、答案或解析；主观题照常纸笔作答。'+(old?'本卷已做过，重做只能用于复习，不能再视为陌生题测试。':'建议合上讲义，独立完成，以首次交卷成绩检验迁移能力。')+'</div><div class="formfoot"><p>'+(!blindBank.length?'盲测资料暂时未加载，请刷新重试。':'46 道 · 100 分')+'</p><button class="btn primary" id="startBlind" '+(!blindBank.length?'disabled':'')+'>'+icon('exam')+(active?'继续盲测':old?'重做盲测卷':'开始盲测')+'</button></div></div>');
  $('startBlind').onclick=()=>{try{if(active){session=local.active;current=session.cursor||0;view='session';render();return}startSession(makeBlindExam(blindBank,qlist()),'blind','paper')}catch(e){toast(e.message)}};
 }
 $('startExam').onclick=()=>{try{startSession(makeExam(course,qlist(),Math.random,window.makeNetworkVariant),'exam','paper')}catch(e){toast(e.message)}};
}
function renderTextbookShort(){const qs=textbookBank.filter(q=>q.type==='short');root.innerHTML=hd('教材简答题速背','勾画 10 道简答题 · 按章节列出答题要点。','<button class="btn" id="backTextbook">返回教材测试</button>')+(qs.length?qs.map(q=>'<article class="panel textbook-study"><div class="question-meta"><span class="pill">'+esc(chLabel(q.chapter,'network'))+'</span><span class="pill">简答 '+q.originalNo+'</span></div><h3>'+esc(q.stem).replace(/\n/g,'<br>')+'</h3><ul>'+q.rubric.map(r=>'<li>'+esc(r.text)+'</li>').join('')+'</ul>'+(safePath(q.diagram)?'<img class="answer-diagram" src="'+esc(safePath(q.diagram))+'" alt="参考时序图">':'')+'<div class="source">'+esc(q.source)+'</div></article>').join(''):'<div class="empty">教材数据暂未加载。</div>');$('backTextbook').onclick=()=>navigate('exam')}
function startSession(qs,kind,mode){if(!qs.length)return toast('当前范围内没有可练习题目。');const begin=()=>{session={id:makeId(),course,kind,mode,qs,started:Date.now(),ended:null,cursor:0,answers:{},manual:{},rubricChecks:{},revealed:{},selected:[]};current=0;local.active=session;save();view='session';render();window.scrollTo({top:0,behavior:'instant'})};
 if(local.active&&!local.active.ended)confirmAction('开始新的练习？','新的练习会替换尚未交卷的答题记录；已完成的历史与错题本不会删除。',begin,'开始新练习');else begin()}
function persistSession(){if(session&&!session.ended){session.cursor=current;local.active=session;save()}}
function questionNumber(q,i){return String(i+1)}
function scoreFor(q){if(OBJECTIVE.has(q.type))return objectiveScore(q,session.answers[q.id]);if(!Object.hasOwn(session.manual,q.id))return null;const v=Number(session.manual[q.id]);return Number.isFinite(v)?Math.max(0,Math.min(Number(q.score),v)):null}
function answerString(q){if(q.type==='choice')return String.fromCharCode(65+q.answer)+'．'+String(q.options?.[q.answer]??'');if(q.type==='judge')return q.answer?'正确':'错误';if(q.type==='fill')return q.displayAnswer|| (Array.isArray(q.answer)?q.answer.join(' / '):String(q.answer??''));return ''}
function optionHTML(q,locked){const v=session.answers[q.id];return (q.type==='choice'?q.options:[true,false]).map((o,i)=>{const val=q.type==='judge'?o:i,label=q.type==='judge'?(o?'正确':'错误'):o,selected=v===val,cls=locked?(val===q.answer?'correct':selected?'incorrect':''):selected?'selected':'';return '<label class="choice-option '+cls+'"><input type="radio" name="response-'+esc(q.id)+'" data-answer-opt="'+i+'" '+(selected?'checked ':'')+(locked?'disabled':'')+'><span class="option-letter">'+(q.type==='judge'?(o?'✓':'×'):String.fromCharCode(65+i))+'</span><span>'+esc(label)+'</span></label>'}).join('')}
function rubricPoints(q){const p=points(q);return (q.rubric||[]).map(x=>q.score*Number(x.points||0)/p)}
function markHTML(q){const sc=scoreFor(q),subj=!OBJECTIVE.has(q.type),checks=session.rubricChecks[q.id]||[],ps=rubricPoints(q);const cls=sc===q.score?'good':sc!==null?'bad':'';const status=sc===null?'待自行评分':sc===q.score?'回答正确 / 满分':sc===0?'未得分':'部分得分';
 return '<div class="mark-panel '+cls+'" data-mark-id="'+esc(q.id)+'"><div class="mark-head"><strong>'+status+'</strong><span class="pill '+(sc===null?'amber':sc===q.score?'green':'red')+'">'+(sc===null?'待评':String(sc)+' / '+q.score+' 分')+'</span></div>'+(!subj?'<div class="answer-line"><strong>参考答案：</strong>'+esc(answerString(q))+'</div>':'')+(q.explanation?'<div class="explanation"><strong>解析：</strong>'+esc(q.explanation)+'</div>':'')+(q.type==='code'&&typeof q.codeAnswer==='string'&&q.codeAnswer.trim()?'<div class="code-answer-wrap"><strong>'+(session.course==='mcu'?'填空后的完整参考代码：':'完整参考代码：')+'</strong><pre class="answer-code"><code>'+esc(q.codeAnswer)+'</code></pre></div>':'')+(safePath(q.diagram)?'<img class="answer-diagram" src="'+esc(safePath(q.diagram))+'" alt="参考答案示意图">':'')+(q.source?'<div class="source"><strong>教材 / 讲义依据：</strong>'+esc(q.source)+'</div>':'')+
 (subj?(q.rubric?.length?'<div class="rubric"><strong>请勾选你答对的评分要点</strong>'+q.rubric.map((r,i)=>'<label class="rubric-label"><input type="checkbox" data-rubric="'+i+'" '+(checks.includes(i)?'checked':'')+'><span>'+esc(r.text)+'</span><span class="points">+'+Number(ps[i].toFixed(2))+' 分</span></label>').join('')+'</div>':'')+'<label class="custom-qty">自行给分（可按评分点部分得分） <input class="line-field number-input" data-manual-number type="number" min="0" max="'+q.score+'" step="0.5" value="'+(sc??Number(checks.reduce((s,i)=>s+(ps[i]||0),0).toFixed(2)))+'"> / '+q.score+' 分</label><p class="rubric-sum" data-rubric-sum>当前拟得：'+(sc??Number(checks.reduce((s,i)=>s+(ps[i]||0),0).toFixed(2)))+' / '+q.score+' 分</p><button class="btn small primary" data-save-rubric="'+esc(q.id)+'">确认并保存本题评分</button>':'')+'</div>';
}
const PAPER_DONE='已在纸上作答';
function paperAnswerHTML(q,v,locked){
 const done=answered(q,v);
 if(locked)return '<div class="paper-answer compact"><div><strong>'+(done?'已标记作答完成':'未标记完成')+'</strong><p>对照纸上的答案与下方参考解析，自行确认得分。</p></div></div>';
 const instruction=q.type==='app'?'请在纸上画出题目要求的 UML 图。':q.type==='code'?(session.course==='mcu'&&Array.isArray(q.blankAnswers)?'请按①～⑤在纸上填写各空答案，不必抄写完整代码。':'请在纸上填写代码空缺或写出题目要求的代码。'):q.type==='calc'||q.type==='comprehensive'?'请在纸上写出计算过程、公式和结果。':'请在纸上写出完整答案和要点。';
 return '<div class="paper-answer '+(done?'paper-done':'')+'"><div><span class="paper-kicker">纸笔作答</span><strong>'+instruction+'</strong><p>写完后标记完成即可，无需打字。答案和评分标准稍后展示。</p></div><button type="button" class="btn '+(done?'':'primary')+'" data-paper-done aria-pressed="'+done+'">'+(done?icon('check')+' 已完成 · 撤销':'标记已完成')+'</button></div>';
}
function stemHTML(q){
 if(q.type!=='code')return esc(q.stem)+(Array.isArray(q.promptTable)?'<div class="table-scroll"><table class="paper-matrix textbook-table">'+q.promptTable.map((r,i)=>'<tr>'+r.map(v=>'<'+(i?'td':'th')+'>'+esc(v)+'</'+(i?'td':'th')+'>').join('')+'</tr>').join('')+'</table></div>':'');
 const lines=String(q.stem).split('\n');
 const first=lines.findIndex(x=>/^\s*(?:\/\/|<\/?[A-Za-z]|<!--|@[A-Z]|public\s)/.test(x));
 if(first<0)return esc(q.stem);
 let end=lines.length;
 if(/^(?:请|[①②③④⑤]填|[①②③④⑤]至[①②③④⑤]填)/.test(lines[end-1].trim()))end--;
 return '<div class="code-prompt">'+esc(lines.slice(0,first).join('\n').trim())+'</div><pre class="answer-code starter-code"><code>'+esc(lines.slice(first,end).join('\n').trimEnd())+'</code></pre>'+(end<lines.length?'<div class="code-prompt">'+esc(lines.slice(end).join('\n'))+'</div>':'');
}
function questionHTML(q,i,review=false){
 const locked=review||!!session.revealed[q.id]||session.ended,v=session.answers[q.id];
 return '<article class="qpanel '+(review?'review-question':'')+'" data-q-id="'+esc(q.id)+'"><div class="question-meta"><span class="qnumber">第 '+esc(questionNumber(q,i))+' 题</span><span class="pill">'+typeOf(q)+'</span><span class="pill">'+q.score+' 分</span>'+(!examKind(session.kind)||session.kind==='textbook'||locked?'<span class="pill">'+esc(q.chapter>0?chLabel(q.chapter,session.course):'综合考点')+'</span>':'')+(q.originalNo?'<span class="pill">教材'+esc(typeOf(q))+' '+q.originalNo+'</span>':'')+'</div>'+
 '<div class="question-text">'+stemHTML(q)+'</div>'+
 (q.type==='choice'||q.type==='judge'?'<div class="choices">'+optionHTML(q,locked)+'</div>':q.type==='fill'?'<input class="qanswer" data-written placeholder="'+(q.answerGroups?'多空用顿号或逗号分隔':'在此输入答案')+'" value="'+esc(v??'')+'" '+(locked?'readonly':'')+' autocomplete="off" aria-label="填空答案">':paperAnswerHTML(q,v,locked))+
 (locked?markHTML(q):'')+'</article>';
}
function navigationHTML(){const selected=countSelected(session),done=selected.filter(q=>answered(q,session.answers[q.id])).length;const chapterMode=session.kind==='textbook',keys=chapterMode?[1,2,3,4,5,6,7,8]:TYPES;const groups=keys.flatMap(t=>{const arr=session.qs.map((q,i)=>({q,i})).filter(x=>chapterMode?x.q.chapter===t:x.q.type===t);if(!arr.length)return [];return ['<div class="qgroup" data-count="'+arr.length+'"><div class="qgroup-label">'+(chapterMode?'第 '+t+' 章':T[t])+' <span>'+arr.length+'</span></div><div class="number-grid">'+arr.map(({q,i})=>'<button class="number-btn '+(i===current?'active ':'')+(answered(q,session.answers[q.id])?'done ':'')+(session.revealed[q.id]?(scoreFor(q)===q.score?'ok':scoreFor(q)===null?'pending':'bad'):'')+'" data-qgo="'+i+'" aria-label="第 '+esc(questionNumber(q,i))+' 题" '+(i===current?'aria-current="true"':'')+'>'+esc(questionNumber(q,i).replace('应用 ',''))+'</button>').join('')+'</div></div>']});
 return '<h3>答题卡</h3><p style="font-size:13px">'+done+' / '+selected.length+' 已作答'+'</p><div class="progress-line"><i style="width:'+100*done/Math.max(1,selected.length)+'%"></i></div><div class="qgroups '+(chapterMode?'textbook-qgroups':'')+'">'+groups.join('')+'</div><div class="legend"><em><i></i>已作答</em><em><i class="empty-dot"></i>未作答</em></div><button class="btn primary" id="sideSubmit">交卷</button>'}
function gotoQ(i){current=Math.max(0,Math.min(i,session.qs.length-1));persistSession();renderSession();window.scrollTo({top:0,behavior:'instant'})}
function setAnswer(q,val){session.answers[q.id]=val;persistSession();const n=$('answerNav');if(n){n.innerHTML=navigationHTML();bindNavigation()}}
function reveal(q){if(!answered(q,session.answers[q.id])){toast(OBJECTIVE.has(q.type)?'请先填写答案或选择选项。':'请先在纸上作答并标记已完成。');return}session.revealed[q.id]=true;persistSession();renderSession()}
function bindNavigation(){root.querySelectorAll('[data-qgo]').forEach(b=>b.onclick=()=>gotoQ(Number(b.dataset.qgo)));if($('sideSubmit'))$('sideSubmit').onclick=submitSession}
function bindQuestionUI(container,q,review){
 container.querySelectorAll('[data-answer-opt]').forEach(b=>{if(!b.disabled)b.onchange=()=>{setAnswer(q,q.type==='judge'?Number(b.dataset.answerOpt)===0:Number(b.dataset.answerOpt));container.querySelectorAll('.choice-option').forEach(el=>el.classList.toggle('selected',el.contains(b)&&b.checked))}});
 const inp=container.querySelector('[data-written]');if(inp&&!inp.readOnly)inp.oninput=e=>setAnswer(q,e.target.value);
 const paper=container.querySelector('[data-paper-done]');if(paper)paper.onclick=()=>{setAnswer(q,answered(q,session.answers[q.id])?'':PAPER_DONE);renderSession()};
 const mark=container.querySelector('[data-mark-id]');if(mark){const box=[...mark.querySelectorAll('[data-rubric]')],number=mark.querySelector('[data-manual-number]'),sum=mark.querySelector('[data-rubric-sum]'),ps=rubricPoints(q);const val=()=>Number(Math.max(0,Math.min(q.score,Number(number?.value)||0)).toFixed(2));const recalc=()=>sum.textContent='当前拟得：'+val()+' / '+q.score+' 分';box.forEach(b=>b.onchange=()=>{number.value=Number(box.filter(b=>b.checked).reduce((s,b)=>s+(ps[Number(b.dataset.rubric)]||0),0).toFixed(2));recalc()});if(number)number.oninput=recalc;mark.querySelector('[data-save-rubric]')?.addEventListener('click',()=>{session.manual[q.id]=val();session.rubricChecks[q.id]=box.filter(b=>b.checked).map(b=>Number(b.dataset.rubric));if(session.ended){recordResult(session);renderReview()}else{persistSession();renderSession()}toast('本题评分已保存')})}
}
function renderSession(){if(!session||session.ended){view='home';return render()}course=session.course;const q=session.qs[current];root.innerHTML='<div class="exam-top"><div><strong>'+esc(C[course].title)+' · '+kindTitle(session.kind)+'</strong><p>'+ (session.mode==='step'?'逐题解析':'整组交卷')+' · '+(current+1)+' / '+session.qs.length+'</p></div><div class="timer">'+icon('clock')+'<span id="timerValue">'+elapsed(timeNow())+'</span></div><button class="btn small" id="topSubmit">交卷</button></div><div class="exam-grid"><div class="exam-content">'+questionHTML(q,current)+'<div class="question-action"><button class="btn" id="prevQ" '+(current===0?'disabled':'')+'>上一题</button><div class="right">'+(session.mode==='step'&&!session.revealed[q.id]?'<button class="btn" id="checkQ">查看解析</button>':'')+(current===session.qs.length-1?'<button class="btn primary" id="nextQ">交卷查看结果</button>':'<button class="btn primary" id="nextQ">下一题</button>')+'</div></div></div><aside class="navpanel" id="answerNav">'+navigationHTML()+'</aside></div>';
 $('topSubmit').onclick=submitSession;$('prevQ').onclick=()=>gotoQ(current-1);$('nextQ').onclick=()=>{if(current===session.qs.length-1)submitSession();else gotoQ(current+1)};if($('checkQ'))$('checkQ').onclick=()=>reveal(q);bindNavigation();bindQuestionUI(root.querySelector('[data-q-id]'),q,false);setTimer()}
function submitSession(){if(!session||session.ended)return;const selected=countSelected(session),blank=selected.filter(q=>!answered(q,session.answers[q.id])).length;confirmAction('确认交卷？',blank?'仍有 '+blank+' 道题未作答或未标记完成。纸笔题仍可在交卷后自行评分。交卷后将显示答案与解析。':'已完成全部作答，交卷后将显示得分与解析。',()=>{session.ended=Date.now();local.active=null;recordResult(session);view='review';reviewFilter='all';render();window.scrollTo({top:0,behavior:'instant'})},'确认交卷')}
function recordResult(s){const entry={id:s.id,course:s.course,kind:s.kind,ended:s.ended,started:s.started,snapshot:s};const idx=local.history.findIndex(h=>h.id===s.id);if(idx>=0)local.history[idx]=entry;else local.history.unshift(entry);local.history=local.history.slice(0,100);for(const q of countSelected(s)){let sc=OBJECTIVE.has(q.type)?objectiveScore(q,s.answers[q.id]):Object.hasOwn(s.manual,q.id)?s.manual[q.id]:null;if(sc===null)continue;const key=s.course+':'+q.id;const old=local.wrong[key];if(old&&old.at>s.ended)continue;if(sc<q.score){local.wrong[key]={course:s.course,q,at:s.ended,mistakes:old?.sessionId===s.id?(old.mistakes||1):(old?.mistakes||0)+1,sessionId:s.id}}else delete local.wrong[key]}save()}
function renderReview(){if(!session){view='history';return render()}course=session.course;const g=grades(session),selected=countSelected(session);let shown=selected.filter(q=>reviewFilter==='all'||reviewFilter==='wrong'&&scoreFor(q)!==null&&scoreFor(q)<q.score||reviewFilter==='pending'&&scoreFor(q)===null);
 root.innerHTML='<div class="page-head page-head-row"><div><div class="crumb">'+esc(C[course].title)+' · '+kindTitle(session.kind)+'</div><h1>练习结果</h1><p>用时 '+elapsed(timeNow())+' · '+formatDate(session.ended)+'</p></div><button class="btn screen-only" id="backHistory">返回历史</button></div><div class="panel"><div class="score-head"><div class="score-circle"><div><strong>'+Number(g.earned.toFixed(2))+'</strong><small>/ '+g.max+' 分'+(g.pending?' · 暂计':'')+'</small></div></div><div class="score-meta"><h2>'+(g.pending?'客观题已判分，主观题待确认':'本次练习已完成')+'</h2><p>满分题 '+g.correct+' 道 · 扣分题 '+g.wrong+' 道'+(g.pending?' · 待评分 '+Number(g.pending.toFixed(2))+' 分':'')+'</p><p>扣分题自动加入本机错题本。</p></div></div><div class="score-breakdown">'+Object.entries(g.by).map(([t,z])=>'<div class="score-row"><span>'+T[t]+'</span><div class="progress-line"><i style="width:'+100*z.earned/Math.max(1,z.max)+'%"></i></div><strong>'+Number(z.earned.toFixed(2))+' / '+z.max+(z.pending?'（待评）':'')+'</strong></div>').join('')+'</div>'+(g.pending?'<div class="notice amber">请在主观题解析中勾选正确的评分点并保存。当前分数仅包含已判分题目，尚不代表最终成绩。</div>':'')+'<div class="lesson-actions screen-only"><button class="btn primary" id="redoWrong">巩固错题</button><button class="btn" id="retry">重新组题</button><button class="btn" id="printReview">打印解析</button></div></div><div class="section-title"><h2>答案与解析</h2></div><div class="review-filters screen-only">'+[['all','全部 '+selected.length],['wrong','错题 '+g.wrong],['pending','待评分 '+selected.filter(q=>scoreFor(q)===null).length]].map(([v,l])=>'<button class="chip '+(reviewFilter===v?'selected':'')+'" data-filter="'+v+'">'+l+'</button>').join('')+'</div>'+ (shown.length?shown.map(q=>questionHTML(q,session.qs.indexOf(q),true)).join(''):'<div class="empty"><h3>没有此类题目</h3><p>可切换其他筛选查看解析。</p></div>');
 $('backHistory').onclick=()=>navigate('history');$('redoWrong').onclick=()=>{practiceCfg.onlyWrong=true;practiceCfg.paramOnly=false;practiceCfg.chapters=[];practiceCfg.type='all';navigate('practice')};$('retry').onclick=()=>navigate(examKind(session.kind)?'exam':'practice');$('printReview').onclick=()=>window.print();root.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{reviewFilter=b.dataset.filter;renderReview()});root.querySelectorAll('[data-q-id]').forEach(el=>{const q=selected.find(q=>q.id===el.dataset.qId);if(q)bindQuestionUI(el,q,true)})
}
function renderWrong(){const entries=Object.entries(local.wrong).filter(([k,w])=>w.course===course).sort((a,b)=>b[1].at-a[1].at);root.innerHTML=hd('错题本','保存每次练习中扣分的题目，重做满分后自动移出。')+(entries.length?'<div class="panel"><div class="page-head-row"><div><h2>'+entries.length+' 道待巩固题目</h2><p>选择薄弱题型或直接重练。</p></div><button id="allWrong" class="btn primary">集中练习错题</button></div>'+entries.map(([k,w],i)=>'<article class="wrong-item"><div><div class="question-meta" style="margin-bottom:6px"><span class="pill">'+typeOf(w.q)+'</span><span class="pill">'+esc(lessonLabel(w.q.chapter,course))+'</span><span class="pill red">扣分 '+(Math.max(1,Math.floor(Number(w.mistakes)||1)))+' 次</span></div><p>'+esc(w.q.stem)+'</p><div class="source">'+esc(w.q.source||'')+'</div></div><button class="btn small" data-wredo="'+i+'">重做本题</button></article>').join('')+'</div>':'<div class="empty"><h3>当前没有错题</h3><p>完成一次练习后，扣分题将自动记录在这里。</p><button class="btn primary" id="emptyPractice">开始练习</button></div>');
 if($('allWrong'))$('allWrong').onclick=()=>{practiceCfg.onlyWrong=true;practiceCfg.paramOnly=false;practiceCfg.type='all';practiceCfg.chapters=[];navigate('practice')};if($('emptyPractice'))$('emptyPractice').onclick=()=>navigate('practice');root.querySelectorAll('[data-wredo]').forEach(b=>b.onclick=()=>{const q=entries[Number(b.dataset.wredo)][1].q;startSession([{...q,score:OBJECTIVE.has(q.type)?1:points(q),optional:false}],'practice','step')})}
function renderHistory(){const entries=local.history.filter(h=>h.course===course&&h.snapshot);root.innerHTML=hd('练习历史','查看以往的练习成绩、答案解析及主观题评分。')+(entries.length?'<div class="panel history-list">'+entries.map((h,i)=>{const g=grades(h.snapshot);return '<article class="history-item"><div><strong>'+kindTitle(h.kind)+' · '+countSelected(h.snapshot).length+' 道</strong><small>'+formatDate(h.ended)+' · 用时 '+elapsed(h.ended-h.started)+(g.pending?' · 主观题待评分':'')+'</small></div><div class="result">'+Number(g.earned.toFixed(2))+'/'+g.max+'</div><button class="btn small" data-history="'+i+'">查看解析</button></article>'}).join('')+'</div>':'<div class="empty"><h3>还没有练习记录</h3><p>从专项练习或一套模拟考试开始。</p><button class="btn primary" id="historyEmpty">开始练习</button></div>');
 if($('historyEmpty'))$('historyEmpty').onclick=()=>navigate('practice');root.querySelectorAll('[data-history]').forEach(b=>b.onclick=()=>{session=entries[Number(b.dataset.history)].snapshot;reviewFilter='all';navigate('review')})}
function validateQuestion(q){return q&&typeof q.id==='string'&&/^[a-zA-Z0-9_-]{1,149}$/.test(q.id)&&!['__proto__','constructor','prototype'].includes(q.id)&&TYPES.includes(q.type)&&typeof q.stem==='string'&&q.stem.length<30000&&Number.isInteger(Number(q.chapter))&&Number(q.chapter)>=0&&Number(q.chapter)<=9&&(!q.rubric||Array.isArray(q.rubric)&&q.rubric.every(r=>r&&typeof r.text==='string'&&typeof r.points==='number'&&Number.isFinite(r.points)&&r.points>=0))&&(!q.options||Array.isArray(q.options)&&q.options.every(o=>typeof o==='string'))&&(q.codeAnswer===undefined||typeof q.codeAnswer==='string'&&q.codeAnswer.length<30000)&&(q.score===undefined||typeof q.score==='number'&&Number.isFinite(q.score)&&q.score>0&&q.score<=100)}
function plain(o){return !!o&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype}
function validateSession(s){return s&&C[s.course]&&Array.isArray(s.qs)&&s.qs.length<=(s.kind==='textbook'?105:100)&&s.qs.every(q=>validateQuestion(q)&&typeof q.score==='number')&&plain(s.answers)&&Object.values(s.answers).every(x=>['string','boolean','number'].includes(typeof x))&&plain(s.manual)&&Object.values(s.manual).every(x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100)&&plain(s.rubricChecks)&&Object.values(s.rubricChecks).every(x=>Array.isArray(x)&&x.every(Number.isInteger))&&plain(s.revealed)&&Object.values(s.revealed).every(x=>typeof x==='boolean')&&Array.isArray(s.selected)&&typeof s.started==='number'&&typeof s.id==='string'}
function dataDialog(){
 dialog.innerHTML='<h2>学习数据</h2><p>所有答题、错题、主观题评分和历史保存在当前浏览器。本网站不需要注册，成绩和错题仅存于本浏览器，不跨设备，也不会上传。</p><div class="data-actions"><button class="btn" id="exportData">'+icon('download')+'导出本机学习记录（JSON）</button><label class="btn">导入本机学习记录<input id="importData" type="file" accept=".json,application/json" hidden></label><button class="btn danger" id="resetData">清空本机记录</button></div><div class="notice"><strong>题库维护：</strong>共享知识点与题库由网站维护者统一更新；导入学习记录不会覆盖共享资料。</div><div class="dialog-actions"><button class="btn primary" id="closeData">完成</button></div>';
 $('closeData').onclick=()=>dialog.close();$('exportData').onclick=()=>{const blob=new Blob([JSON.stringify(local,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='期末研习室-学习记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('已导出本机记录')};
 $('importData').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>8*1024*1024)throw new Error('文件太大');const v=JSON.parse(await f.text());if(!v||!C[v.course]||!Array.isArray(v.history)||v.history.length>100||!v.history.every(h=>h&&typeof h.ended==='number'&&validateSession(h.snapshot))||!v.wrong||typeof v.wrong!=='object'||Object.values(v.wrong).length>3000||!Object.values(v.wrong).every(w=>w&&C[w.course]&&validateQuestion(w.q))||v.active&&!validateSession(v.active))throw new Error('不是有效的研习室记录');dialog.close();confirmAction('导入学习记录？','导入将替换本浏览器现有学习记录，不会改动共享题库。',()=>{local=v;course=local.course;session=local.active;save();view='home';render();toast('导入完成')},'导入并替换')}catch(err){toast('导入失败：'+err.message)}};
 $('resetData').onclick=()=>{dialog.close();confirmAction('清空本机记录？','历史、错题与未完成练习都会删除。可以先导出备份。',()=>{local=initial();course=local.course;session=null;save();view='home';render();toast('本机记录已清空')},'清空记录')};dialog.showModal()
}
$('brand').onclick=()=>navigate('home');$('settingsBtn').onclick=dataDialog;
async function fetchJSON(path){const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
async function init(){await Promise.all(Object.keys(C).map(async id=>{data[id]={bank:[],notes:{chapters:[]}};const res=await Promise.allSettled([fetchJSON('data/'+id+'-bank.json'),fetchJSON('data/'+id+'-notes.json')]);if(res[0].status==='fulfilled'&&Array.isArray(res[0].value))data[id].bank=res[0].value.filter(validateQuestion);else failures[id]='题库加载失败';if(res[1].status==='fulfilled'&&Array.isArray(res[1].value?.chapters))data[id].notes=res[1].value;else failures[id]=(failures[id]?failures[id]+'、':'')+'讲义索引加载失败'}));await Promise.allSettled([fetchJSON('data/software-blind-a.json').then(b=>{if(Array.isArray(b)&&b.every(validateQuestion))blindBank=b}),fetchJSON('data/network-textbook.json').then(b=>{if(Array.isArray(b)&&b.length===105&&b.every(validateQuestion))textbookBank=b})]);render()}
init();
})();
