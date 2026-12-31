import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeUsername,analyze,roast,sampleAnalysis,fetchProfile} from '../docs/core.mjs'
test('username and profile URL validation',()=>{
 assert.equal(normalizeUsername('@octocat'),'octocat')
 assert.equal(normalizeUsername('https://github.com/torvalds/'),'torvalds')
 for(const x of ['https://evil.com/user','https://github.com/owner/repo','a--b','-abc','a/b',''])assert.throws(()=>normalizeUsername(x))
})
test('analyzes only originals and marks sampled profiles',()=>{
 const now=Date.parse('2026-12-31T00:00:00Z')
 const a=analyze({login:'x',public_repos:5,followers:3,created_at:'2020-01-01'},[
 {language:'Python',description:'hello',stargazers_count:11,forks_count:2,pushed_at:'2026-12-10'},
 {fork:true,language:'Java',stargazers_count:1000},
 {language:'Python',description:'',stargazers_count:0,pushed_at:'2020-01-01'}
 ],now)
 assert.equal(a.owned,2);assert.equal(a.stars,11);assert.equal(a.top,'Python');assert.equal(a.active,1);assert.equal(a.partial,true);assert.equal(a.documented,1);assert.ok(a.score>=0&&a.score<=100)
})
test('empty profile never produces NaN',()=>{
 const a=analyze({login:'empty',public_repos:0,followers:0},[])
 assert.equal(a.score,0);assert.equal(a.type,'The Stealth Developer');assert.equal(a.top,'—')
})
test('roast supports three intensities and rerolls',()=>{
 const a=sampleAnalysis()
 for (const m of ['mild','savage','brutal']){const r=roast(a,m);assert.ok(r.quote);assert.ok(r.full.length>r.quote.length)}
 assert.notEqual(roast(a,'savage',0).quote,roast(a,'savage',1).quote)
})
test('profile fetch correctly paginates and caps scan at 200',async()=>{
 const calls=[]
 const mock=async(url)=>{calls.push(url);return{ok:true,json:async()=>url.includes('/repos?')?Array.from({length:100},()=>({language:'Python'})):{login:'x',public_repos:300}}}
 const a=await fetchProfile('x',mock)
 assert.equal(a.scanned,200);assert.equal(a.total,300);assert.equal(calls.length,3)
})
test('fetch reports missing profiles and rate limits',async()=>{
 for(const [status,pattern] of [[404,/not found/],[403,/rate limit/],[429,/rate limit/]])await assert.rejects(fetchProfile('x',async()=>({status,ok:false})),pattern)
})
