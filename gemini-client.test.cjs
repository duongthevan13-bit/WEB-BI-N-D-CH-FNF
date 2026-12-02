const assert=require('node:assert/strict');
const {call}=require('../scripts/gemini-client.js');
const ok=(data)=>({ok:true,status:200,json:async()=>data});
const fail=(status,message)=>({ok:false,status,json:async()=>({error:{message}})});
(async()=>{
  const base={apiKey:'test-key',model:'gemini-3.8-flash'};
  // Interactions API success, and no persistent session storage in request.
  let seen=[];
  let r=await call(base,[{role:'system',content:'system rules'},{role:'user',content:'hello'}],150,{
    fetchImpl:async(url,opts)=>{seen.push({url,body:JSON.parse(opts.body),headers:opts.headers});return ok({model:'gemini-3.8-flash',output_text:'Xin chào',usage:{input_tokens:2}});},retryDelayMs:0
  });
  assert.equal(r.answer,'Xin chào');assert.equal(r.api,'Interactions API');
  assert(seen[0].url.endsWith('/interactions'));assert.equal(seen[0].body.store,false);
  assert.equal(seen[0].headers['x-goog-api-key'],'test-key');assert.equal(seen[0].body.system_instruction,'system rules');
  r=await call(base,'step response',150,{fetchImpl:async()=>ok({steps:[{type:'model_output',content:[{type:'text',text:'step output'}]}]}),retryDelayMs:0});
  assert.equal(r.answer,'step output','Interactions step content should be readable when output_text is omitted');
  // Retired chosen model: 404 on Interactions and GenerateContent; advance to supported fallback.
  const calls=[];
  r=await call({apiKey:'test-key',model:'gemini-retired'},'analyze',150,{
    fetchImpl:async(url,opts)=>{const body=JSON.parse(opts.body);calls.push({url,body});if(url.endsWith('/interactions')&&body.model==='gemini-retired')return fail(404,'Model not found');if(url.includes('/models/gemini-retired:generateContent'))return fail(404,'Model not found');if(url.endsWith('/interactions')&&body.model==='gemini-3.8-flash')return ok({model:body.model,output_text:'fallback ok'});throw new Error('Unexpected request '+url);},retryDelayMs:0
  });
  assert.equal(r.model,'gemini-3.8-flash');assert.equal(r.answer,'fallback ok');
  // Endpoint compatibility: if Interactions is unavailable, use GenerateContent.
  r=await call(base,'legacy please',150,{
    fetchImpl:async(url)=>url.endsWith('/interactions')?fail(404,'Interactions endpoint unavailable'):ok({candidates:[{content:{parts:[{text:'legacy ok'}]}}]}),retryDelayMs:0
  });
  assert.equal(r.answer,'legacy ok');assert.equal(r.api,'GenerateContent compatibility');
  // Authentication errors stop immediately instead of looping through models.
  let authCalls=0;
  await assert.rejects(()=>call(base,'hello',150,{fetchImpl:async()=>{authCalls++;return fail(403,'permission denied');},retryDelayMs:0}),/API Key hoặc quyền truy cập/);
  assert.equal(authCalls,1);
  // Rate limit gets one bounded retry, then succeeds.
  let attempts=0;
  r=await call(base,'retry me',150,{fetchImpl:async()=>{attempts++;return attempts===1?fail(429,'quota busy'):ok({output_text:'retried'});},retryDelayMs:0});
  assert.equal(r.answer,'retried');assert.equal(attempts,2);
  // 503 overload: retry selected model once, then move to fallback without duplicate legacy traffic.
  const sequence=[];
  r=await call({apiKey:'test-key',model:'busy-model'},'fallback after overload',150,{
    fetchImpl:async(url,opts)=>{const body=JSON.parse(opts.body);sequence.push({url,model:body.model});if(body.model==='busy-model')return fail(503,'high demand');return ok({model:body.model,output_text:'fallback after 503'});},retryDelayMs:0
  });
  assert.equal(r.model,'gemini-3.8-flash');assert.equal(r.answer,'fallback after 503');
  assert.equal(sequence.filter(x=>x.model==='busy-model').length,2);
  assert(!sequence.some(x=>x.url.includes(':generateContent')),'overload should not trigger duplicate legacy requests');
  console.log('Gemini client tests passed: Interactions, 404 model fallback, legacy compatibility, auth stop, bounded 429 retry and 503 model switch.');
})().catch(error=>{console.error(error);process.exit(1);});
