import {normalizeUsername,fetchProfile,roast,sampleAnalysis} from './core.mjs'
const $=id=>document.getElementById(id)
let mode='savage', current=sampleAnalysis(), demo=true, variant=0, latestRoast=roast(current, mode), busy=false, generation=0
let aiAvailable=false
const fmt=n=>new Intl.NumberFormat('en',{notation:n>=10000?'compact':'standard',maximumFractionDigits:1}).format(n)
const readable=n=>new Intl.NumberFormat('en').format(n)
const languageShort={JavaScript:'JS',TypeScript:'TS',Python:'PY',HTML:'HTML',Shell:'Shell','C++':'C++',Ruby:'Ruby','C#':'C#'}
function text(id,value){$(id).textContent=value}
function status(message,error=false){text('form-status',message);$('form-status').classList.toggle('error',error)}
function updateCard(){
 const a=current
 text('display-type',demo?'SAMPLE PREVIEW':'YOUR RESULT')
 text('card-serial',demo?'#DEMO':'#'+a.login.slice(0,12).toUpperCase())
 text('card-name',a.login);text('card-sub',demo?'Demo profile · GitHub':a.name===a.login?'Public GitHub profile':a.name+' · GitHub')
 const avatar=$('avatar');avatar.replaceChildren();avatar.textContent=a.login.slice(0,2).toUpperCase()
 if(a.avatar && /^https:\/\/avatars\.githubusercontent\.com\//.test(a.avatar)){
  const img=new Image();img.alt='';img.referrerPolicy='no-referrer';img.src=a.avatar;img.onload=()=>{if(current===a)avatar.replaceChildren(img)};img.onerror=()=>{} 
 }
 text('card-rank',a.rank);text('card-type',a.type);text('card-repos',fmt(a.total));text('card-stars',fmt(a.stars));text('card-lang',languageShort[a.top]||a.top)
 text('card-quote','“'+latestRoast.quote+'”');text('card-score','PORTFOLIO SCORE: '+a.score+'/100')
 text('preview-foot',demo?'Example data. Your roast will use your public GitHub profile.':a.partial?`Based on a sample of ${a.scanned} of ${a.total} public repos.`:'Public GitHub metadata · Just for entertainment.')
}
function render(showDetails=true){
 latestRoast=roast(current,mode,variant);updateCard();text('engine','RULE-BASED');text('ai-status','')
 if(!showDetails)return
 const a=current;$('result').hidden=false
 $('profile-link').hidden=demo;$('profile-link').href='https://github.com/'+encodeURIComponent(a.login)
 text('result-title',demo?'The sample breakdown.':'The breakdown.')
 text('score-number',a.score+'/100')
 $('score-bars').replaceChildren(...Object.entries(a.subs).map(([key,val])=>{
  const box=document.createElement('div');box.className='bar-row'
  const title=document.createElement('div');title.className='bar-title'
  const label=document.createElement('span');label.textContent=key
  const number=document.createElement('strong');number.textContent=val+'%'
  title.append(label,number)
  const track=document.createElement('div');track.className='bar-track';track.setAttribute('role','progressbar');track.setAttribute('aria-label',key);track.setAttribute('aria-valuenow',val);track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100')
  const fill=document.createElement('div');fill.className='bar-fill';fill.style.width=val+'%';track.append(fill);box.append(title,track);return box
 }))
 const pairs=[['Public repositories',readable(a.total)],['Scanned original repositories',readable(a.owned)],['Stars (scanned originals)',readable(a.stars)],['Forks (scanned originals)',readable(a.forks)],['Original repos pushed in 90 days',readable(a.active)],['Followers',readable(a.followers)],['Top language',a.top],['Languages observed',a.languages],['Account age',a.age+' years']]
 $('dossier').replaceChildren(...pairs.map(([key,val])=>{const row=document.createElement('div');const dt=document.createElement('dt');const dd=document.createElement('dd');dt.textContent=key;dd.textContent=val;row.append(dt,dd);return row}))
 text('full-roast',latestRoast.full)
 $('tips').replaceChildren(...a.tips.map(t=>{const li=document.createElement('li');li.textContent=t;return li}))
 text('coverage',`Analyzed ${a.scanned} of ${a.total} public repositories. Scores use only scanned original repositories and public followers. Top language is by repository count, not lines of code.`)
 $('ai-btn').hidden=!aiAvailable||demo;$('ai-btn').disabled=false
}
async function submit(input,scroll=true){
 if(busy)return
 let username
 try{username=normalizeUsername(input)}catch(e){status(e.message,true);return}
 busy=true; generation++; $('submit').disabled=true; $('demo').disabled=true; text('submit','Roasting…');status('Fetching public GitHub data…')
 try{
  current=await fetchProfile(username);demo=false;variant=0;render();status('Roast complete. The evidence is ready.')
  const url=new URL(location.href);url.searchParams.set('user',current.login);url.searchParams.set('mode',mode);history.replaceState({},'',url)
  if(scroll&&matchMedia('(max-width:680px)').matches)$('roast-card').scrollIntoView({behavior:'smooth',block:'center'})
 }catch(e){status(e.name==='TimeoutError'||e.name==='AbortError'?'GitHub took too long to respond. Try again.':e.message==='Failed to fetch'?'Could not reach GitHub. Check your connection and try again.':e.message,true)}
 finally{busy=false;$('submit').disabled=false;$('demo').disabled=false;text('submit','Roast me')}
}
$('roast-form').addEventListener('submit',e=>{e.preventDefault();submit($('username').value)})
$('demo').addEventListener('click',()=>{generation++;demo=true;current=sampleAnalysis();variant=0;render();status('Showing a sample profile — not a real user.');const url=new URL(location.href);url.search='';history.replaceState({},'',url);$('username').value='';if(matchMedia('(max-width:680px)').matches)$('roast-card').scrollIntoView({behavior:'smooth',block:'center'})})
document.querySelectorAll('[data-mode]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.mode===mode));b.addEventListener('click',()=>{generation++;mode=b.dataset.mode;variant=0;document.querySelectorAll('[data-mode]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});render(!$('result').hidden);if(!demo){const u=new URL(location.href);u.searchParams.set('mode',mode);history.replaceState({},'',u)}})})
$('reroll').onclick=()=>{generation++;variant++;render()}
function wrap(ctx,txt,x,y,maxWidth,lineHeight,maxLines=4){let line='',lines=[];for(const word of txt.split(/\s+/)){let test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);if(lines.length>maxLines){lines=lines.slice(0,maxLines);lines[maxLines-1]+='…'}for(const t of lines){ctx.fillText(t,x,y);y+=lineHeight}return y}
$('download').onclick=async()=>{
 const a=current,c=document.createElement('canvas');c.width=1080;c.height=1080;const ctx=c.getContext('2d')
 ctx.fillStyle='#eae4d5';ctx.fillRect(0,0,1080,1080);ctx.fillStyle='#ff7048';ctx.fillRect(0,0,1080,16)
 const write=(s,x,y,size=30,color='#222',weight=700)=>{ctx.fillStyle=color;ctx.font=weight+' '+size+'px system-ui, sans-serif';ctx.fillText(s,x,y)}
 const rule=y=>{ctx.fillStyle='#222';ctx.fillRect(70,y,940,3)}
 write('DR.',70,100,45,'#d83d20',900);write('DEVROAST',180,97,26);write(demo?'SAMPLE':'PUBLIC GITHUB',785,97,23);rule(135)
 ctx.fillStyle='#ff7048';ctx.fillRect(70,177,115,115);write(a.login.slice(0,2).toUpperCase(),91,250,45,'#222',900)
 ctx.save();ctx.beginPath();ctx.rect(205,165,655,140);ctx.clip();write('@'+a.login,215,239,a.login.length>20?40:54,'#222',900);write('Your developer personality',215,278,26,'#625b4e');ctx.restore()
 ctx.fillStyle='#222';ctx.fillRect(881,177,130,115);write(a.rank,913,258,75,'#f9d96c',950)
 ctx.fillStyle='#25241f';ctx.fillRect(70,328,940,145);write('YOUR DEV ARCHETYPE',98,376,24,'#c8bb9b');ctx.font='900 46px system-ui';ctx.fillStyle='#fff7dd';wrap(ctx,a.type,98,442,865,47,1)
 const stats=[[fmt(a.total),'PUBLIC REPOS'],[fmt(a.stars),'REPO STARS'],[languageShort[a.top]||a.top,'TOP LANGUAGE']]
 stats.forEach(([v,l],i)=>{const x=70+i*320;write(v,x,570,v.length>9?40:55,'#222',900);write(l,x,615,23,'#625b4e')});rule(650)
 ctx.fillStyle='#dc4b26';ctx.fillRect(70,700,9,180);ctx.font='800 37px system-ui';ctx.fillStyle='#222';wrap(ctx,'“'+latestRoast.quote+'”',105,736,890,47,4)
 rule(920);write('PORTFOLIO SCORE: '+a.score+'/100',70,977,26);write('OUTZEROLOOP',760,977,25);write('For entertainment · Based on '+(demo?'sample data':'public GitHub data'),70,1031,21,'#625b4e')
 c.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='devroast-'+a.login+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},'image/png')
}
$('share').onclick=async()=>{
 const message=demo?'Try DevRoast — get your GitHub profile roasted.':`I got roasted by DevRoast: ${current.type} (${current.rank} rank). Think you can do better?`
 const url=new URL(location.href);url.search='';if(!demo){url.searchParams.set('user',current.login);url.searchParams.set('mode',mode)}
 try{if(navigator.share){await navigator.share({title:'DevRoast',text:message,url:url.href});return}await navigator.clipboard.writeText(message+' '+url.href);text('share','Copied!');setTimeout(()=>text('share','Share result'),1800)}
 catch(e){if(e.name!=='AbortError'){window.prompt('Copy your result link:',message+' '+url.href)}}
}
$('ai-btn').onclick=async()=>{
 const g=++generation,a=current;$('ai-btn').disabled=true;text('ai-status','Generating with your local AI model…')
 try{const response=await fetch('/api/roast',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({analysis:a,mode}),signal:AbortSignal.timeout(90000)});const data=await response.json();if(!response.ok)throw new Error(data.error||'Local AI unavailable.')
 if(g!==generation)return
 latestRoast={quote:data.quote,full:data.full};updateCard();text('full-roast',data.full);text('engine','LOCAL AI');text('ai-status','Generated by your local model.')
 }catch(e){if(g===generation)text('ai-status','Local AI could not generate a roast: '+e.message)}finally{if(g===generation)$('ai-btn').disabled=false}
}
render(false)
if(['localhost','127.0.0.1','[::1]'].includes(location.hostname))fetch('/api/health').then(r=>r.json()).then(d=>{aiAvailable=d.ai===true;$('ai-btn').hidden=!aiAvailable||demo}).catch(()=>{})
const params=new URLSearchParams(location.search)
if(['mild','savage','brutal'].includes(params.get('mode'))){document.querySelector('[data-mode="'+params.get('mode')+'"]').click()}
if(params.has('user')){$('username').value=params.get('user');submit(params.get('user'),false)}
