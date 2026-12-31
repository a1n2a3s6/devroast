import {createServer} from 'node:http'
import {readFile,stat} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('./docs/',import.meta.url))
const port=Number(process.env.PORT||4173)
const model=process.env.OLLAMA_MODEL||''
const modelUrl='http://127.0.0.1:11434/api/generate'
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.txt':'text/plain; charset=utf-8'}
function reply(res,code,body,type='application/json; charset=utf-8'){
 res.writeHead(code,{'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'})
 res.end(type.startsWith('application/json')?JSON.stringify(body):body)
}
let modelRunning=false
const safeNum=v=>Number.isFinite(v)?Math.max(0,Math.min(1e9,v)):0
async function ai(req,res){
 if(!model)return reply(res,503,{error:'Set OLLAMA_MODEL to enable local AI.'})
 if(modelRunning)return reply(res,429,{error:'The model is busy. Try again.'})
 if(req.headers.origin && req.headers.origin!==`http://127.0.0.1:${port}` && req.headers.origin!==`http://localhost:${port}`)return reply(res,403,{error:'Only same-origin local requests are allowed.'})
 let raw=''
 for await (const chunk of req){raw+=chunk.toString();if(raw.length>20000)return reply(res,413,{error:'Request too large.'})}
 let data
 try{data=JSON.parse(raw)}catch{return reply(res,400,{error:'Invalid JSON.'})}
 if(!data.analysis||typeof data.analysis!=='object')return reply(res,400,{error:'Missing analysis.'})
 const a=data.analysis,mode=['mild','savage','brutal'].includes(data.mode)?data.mode:'savage'
 // Only derived numeric metadata is shared with the model; no repo names, code, or user text.
 const facts=Object.fromEntries(['total','scanned','owned','stars','forks','active','documented','archived','noStars','followers','languages','age','score'].map(k=>[k,safeNum(a[k])]))
 modelRunning=true
 try{
  const upstream=await fetch(modelUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,stream:false,format:'json',prompt:`Write a playful GitHub portfolio roast based ONLY on these public metadata counts: ${JSON.stringify(facts)}. Intensity: ${mode}. Be funny, kind, and specific. No personal insults, no invented facts or skill judgments. Return JSON with quote (max 130 characters) and full (2-4 short sentences, max 600 characters). If scanned is lower than total, describe counts as sampled.`}),signal:AbortSignal.timeout(85000)})
  if(!upstream.ok)throw new Error('Ollama returned an error.')
  const payload=await upstream.json()
  const result=JSON.parse(payload.response)
  if(typeof result.quote!=='string'||typeof result.full!=='string'||!result.quote.trim()||!result.full.trim())throw new Error('Invalid AI response.')
  reply(res,200,{quote:result.quote.trim().slice(0,130),full:result.full.trim().slice(0,600)})
 }catch(e){reply(res,502,{error:'Could not reach or parse the local Ollama model. Check that Ollama is running and the model is installed.'})}
 finally{modelRunning=false}
}
createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost')
  if(u.pathname==='/api/health'&&req.method==='GET')return reply(res,200,{ai:Boolean(model)})
  if(u.pathname==='/api/roast'&&req.method==='POST')return await ai(req,res)
  if(req.method!=='GET'&&req.method!=='HEAD')return reply(res,405,{error:'Method not allowed.'})
  const path=resolve(root,'.'+decodeURIComponent(u.pathname))
  const target=path===resolve(root)?resolve(root,'index.html'):path
  if(!target.startsWith(resolve(root)+sep))return reply(res,404,{error:'Not found.'})
  const info=await stat(target)
  if(!info.isFile())return reply(res,404,{error:'Not found.'})
  const bytes=await readFile(target)
  reply(res,200,req.method==='HEAD'?'':bytes,mime[extname(target)]||'application/octet-stream')
 }catch(e){reply(res,404,{error:'Not found.'})}
}).listen(port,'127.0.0.1',()=>console.log(`DevRoast: http://127.0.0.1:${port} · local AI ${model?'enabled':'disabled'}`))
