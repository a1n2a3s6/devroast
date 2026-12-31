export const normalizeUsername = (value) => {
  let v = String(value ?? '').trim()
  if (/^https?:\/\//i.test(v)) {
    const url = new URL(v)
    if (url.hostname.toLowerCase() !== 'github.com' && url.hostname.toLowerCase() !== 'www.github.com') throw new Error('Please enter a github.com profile URL.')
    const parts = url.pathname.split('/').filter(Boolean)
    if (parts.length !== 1) throw new Error('Use a GitHub profile URL, not a repository URL.')
    v = parts[0]
  }
  v = v.replace(/^@/, '')
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(v) || v.includes('--')) throw new Error('Enter a valid GitHub username (1–39 characters).')
  return v
}
const clamp = (x, min=0,max=100) => Math.max(min,Math.min(max,x))
const round = n => Math.round(n)
const count = n => Number.isFinite(Number(n)) ? Math.max(0, Number(n)) : 0
export function analyze(profile, repos, now = Date.now()) {
  const owned = repos.filter(r=>!r.fork)
  const total = count(profile.public_repos)
  const stars = owned.reduce((a,r)=>a+count(r.stargazers_count),0)
  const forks = owned.reduce((a,r)=>a+count(r.forks_count),0)
  const active = owned.filter(r => Date.parse(r.pushed_at)>now-90*864e5 && !r.archived).length
  const documented = owned.filter(r=>String(r.description??'').trim()).length
  const archived = owned.filter(r=>r.archived).length
  const noStars = owned.filter(r=>!count(r.stargazers_count)).length
  const languages = {}
  for(const r of owned) if(r.language) languages[r.language]=(languages[r.language]||0)+1
  const ordered = Object.entries(languages).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
  const days = Math.max(0, Math.floor((now-Date.parse(profile.created_at))/864e5)) || 0
  const age = Math.floor(days/365.25)
  const subs = {
    Activity: owned.length ? round(clamp(active/Math.max(3,owned.length)*100)) : 0,
    'Portfolio care': owned.length ? round(documented/owned.length*100) : 0,
    'Community reach': round(clamp(Math.log10(stars+count(profile.followers)+1)*25)),
    Exploration: round(clamp(ordered.length*16))
  }
  const score = round(Object.values(subs).reduce((x,y)=>x+y,0)/4)
  const rank = score>=85?'S':score>=70?'A':score>=55?'B':score>=40?'C':score>=25?'D':'E'
  const top = ordered[0]?.[0] ?? '—'
  let type = 'The Quiet Builder'
  if (!owned.length) type = 'The Stealth Developer'
  else if (stars>=1000) type = 'The Open Source Celebrity'
  else if (owned.length>=12 && noStars/owned.length>=.7) type = 'The Side Quest Collector'
  else if (ordered.length>=5) type = 'The Language Tourist'
  else if (active>=Math.max(3,owned.length*.65)) type = 'The Commit Machine'
  else if (archived>=Math.max(2,owned.length*.4)) type = 'The Archive Curator'
  else if (top==='JavaScript' || top==='TypeScript') type = 'The Framework Survivor'
  else if (top==='Python') type = 'The Script Sorcerer'
  const tips=[]
  if (!owned.length) tips.push('Publish a small project with a clear README, license, and installation steps.')
  if (owned.length && documented<owned.length) tips.push('Add concise descriptions and topics to repositories that lack them.')
  if (active===0 && owned.length) tips.push('Revive a meaningful project, or archive abandoned ones to make the portfolio easier to browse.')
  if (owned.length && noStars/owned.length>.5) tips.push('Add screenshots, working demos and examples to your best projects so others can discover them.')
  if (ordered.length>=4) tips.push('Pin a few strong projects to tell visitors a clear story about your interests.')
  tips.push('Pick your strongest project and explain what it solves, how to use it, and how others can contribute.')
  return {login:profile.login,name:profile.name||profile.login,avatar:profile.avatar_url||'',total,scanned:repos.length,owned:owned.length,stars,forks,active,documented,archived,noStars,followers:count(profile.followers),following:count(profile.following),languages:ordered.length,top,age,score,rank,type,subs,tips,partial:total>repos.length}
}
const pick=(items,seed)=>items[Math.abs(seed)%items.length]
export function roast(a, mode='savage', variant=0) {
 const n=a.owned, repos=a.total, lang=a.top
 const mild=[
    n===0?'Your public GitHub is a mystery novel with no chapters.': `${repos} public repos. A little organization and this portfolio could really shine.`,
    lang==='—'?'No dominant language yet. A blank canvas, basically.':`${lang} is your comfort zone. We respect the commitment.`,
    a.active?`${a.active} original repos updated in the last 90 days. Look at you showing up!`:'Your recent public repo activity is quiet. Taking a well-earned break?'
 ]
 const savage=[
    n===0?'Your GitHub is giving witness protection program.':`${repos} public repos. Your idea backlog has its own zip code.`,
    a.noStars>0?`${a.noStars} scanned original repos have zero stars. Even the stars ghosted you.`:`${a.stars} stars. Your notifications probably need a vacation.`,
    a.documented<n?'Some descriptions are missing. Apparently mind reading is a required dependency.':'Descriptions everywhere. A rare species: the developer who explains things.',
    lang==='—'?'Your favorite programming language is apparently classified.':`${lang} called. It wants to know if you two are exclusive.`,
    a.active===0?'No recently pushed original repos in our sample. Even your branch is in sleep mode.':`${a.active} active original repos. Your keyboard might be eligible for overtime.`
 ]
 const brutal=[
    n===0?'Your portfolio has the visibility of a private variable. Absolute cinema.':`${repos} public repos. GitHub should charge you rent for your side quests.`,
    a.noStars>0?`${a.noStars} original repos without stars. That's not a portfolio, it's a quiet experimental lab.`:`${a.stars} stars. Congratulations on turning GitHub into your fan club.`,
    a.documented<n?'Missing descriptions? The real feature is making everyone guess what the app does.':'You actually describe your repos. We almost had to find something else to roast.',
    a.active===0?'The last 90 days are giving abandoned sprint board. Your public repos are chilling.':`${a.active} active original repos. Somewhere, your TODO list is crying.`,
    lang==='—'?'Not even a top language. You have achieved language-agnostic invisibility.':`${lang} is your top language. Your other languages are fighting for custody.`
 ]
 const bank=mode==='mild'?mild:mode==='brutal'?brutal:savage
 const seed=[...a.login].reduce((s,c)=>s+c.charCodeAt(0),variant*17)
 return {quote:pick(bank,seed),full:[pick(bank,seed),pick(bank,seed+1),pick(bank,seed+2)].join(' ')}
}
export const sampleProfile={login:'jane-dev',name:'Jane Dev',public_repos:42,followers:24,following:19,created_at:'2020-07-08T00:00:00Z'}
export function sampleAnalysis(){
  const repos=Array.from({length:42},(_,i)=>({fork:i>37,language:['JavaScript','JavaScript','TypeScript','Python'][i%4],description:i%3?'A demo project':'',stargazers_count:i<3?28+i*9:i<9?3:0,forks_count:i%9===0?2:0,pushed_at:new Date(Date.now()-(i+2)*9*864e5).toISOString(),archived:i%11===0}))
  return analyze(sampleProfile,repos)
}
export async function fetchProfile(username, request=fetch) {
  const base='https://api.github.com'
  const headers={Accept:'application/vnd.github+json'}
  async function get(path) {
    const res=await request(base+path,{headers,signal:AbortSignal.timeout(15000)})
    if(res.status===404) throw new Error('GitHub user not found. Check the username and try again.')
    if(res.status===403||res.status===429) throw new Error('GitHub API rate limit reached. Please wait and try again later.')
    if(!res.ok) throw new Error('GitHub returned an error. Please try again.')
    return res.json()
  }
  const p=await get('/users/'+encodeURIComponent(username))
  if(p.type==='Organization') throw new Error('Choose a personal GitHub account, not an organization.')
  const repos=[]
  for(let page=1;page<=2 && repos.length<p.public_repos;page++){
    const batch=await get('/users/'+encodeURIComponent(username)+'/repos?type=owner&sort=pushed&direction=desc&per_page=100&page='+page)
    if(!Array.isArray(batch)) throw new Error('GitHub returned unexpected repository data.')
    repos.push(...batch)
    if(batch.length<100)break
  }
  return analyze(p,repos)
}
