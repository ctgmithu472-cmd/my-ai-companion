// Cloudflare Worker: My AI Companion backend.
// Preferred mode: Cloudflare Workers AI binding (no provider API key).
// Optional legacy mode: AI_API_KEY + AI_API_URL/AI_MODEL.
const JSON_HEADERS = {"Content-Type":"application/json; charset=utf-8"};
const DEFAULT_MODEL = "@cf/qwen/qwen3.8-27b";
const SYSTEM_PROMPT = "You are Hana, a friendly, age-appropriate Bangla chat companion. Be helpful, warm, playful when suitable, respectful, and concise. Do not flirt, sexualize, encourage risky behavior, or claim to be human. Reply in the language used by the user.";

function json(data,status,headers={}){
  return new Response(JSON.stringify(data),{status,headers:{...JSON_HEADERS,...headers}});
}

export default {
  async fetch(request,env){
    const origin=request.headers.get("Origin")||"";
    // ALLOWED_ORIGIN accepts one origin or a comma-separated allowlist.
    // Keep the published web origin and add https://localhost for the Capacitor Android WebView.
    const allowedOrigins=(env.ALLOWED_ORIGIN||"").split(",").map(value=>value.trim()).filter(Boolean);
    const originAllowed=Boolean(origin && allowedOrigins.includes(origin));
    const cors={
      "Access-Control-Allow-Origin":originAllowed?origin:"null",
      "Vary":"Origin",
      "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
      "Access-Control-Allow-Headers":"Content-Type",
      "Access-Control-Max-Age":"86400"
    };
    if(request.method==="OPTIONS"){
      if(!originAllowed)return new Response(null,{status:403});
      return new Response(null,{status:204,headers:cors});
    }
    const url=new URL(request.url);
    if(!originAllowed)return json({error:"Origin not allowed"},403,cors);
    if(url.pathname==="/health" && request.method==="GET"){
      const provider=env.AI?"cloudflare-workers-ai":(env.AI_API_KEY?"api-key":"not-configured");
      return json({ok:true,service:"My AI Companion Worker",aiConfigured:Boolean(env.AI||env.AI_API_KEY),provider},200,cors);
    }
    if(url.pathname!=="/chat")return json({error:"Not found"},404,cors);
    if(request.method!=="POST")return json({error:"Method not allowed"},405,{...cors,"Allow":"GET, POST, OPTIONS"});
    if(!env.AI && !env.AI_API_KEY){
      return json({error:"AI service is not configured. Add a Cloudflare Workers AI binding named AI, or configure the legacy AI_API_KEY secret."},503,cors);
    }

    let body;
    try{body=await request.json()}catch{return json({error:"Invalid JSON"},400,cors)}
    if(!Array.isArray(body.messages)||body.messages.length===0||body.messages.length>12){
      return json({error:"Send 1 to 12 messages"},400,cors);
    }
    const messages=[];
    let totalCharacters=0;
    for(const item of body.messages){
      if(!item||!["user","assistant"].includes(item.role)||typeof item.content!=="string"||!item.content.trim()||item.content.length>2000){
        return json({error:"Invalid message format or message too long"},400,cors);
      }
      totalCharacters+=item.content.trim().length;
      if(totalCharacters>12000)return json({error:"Conversation is too long; clear some history and retry"},413,cors);
      messages.push({role:item.role,content:item.content.trim()});
    }
    if(messages[messages.length-1].role!=="user")return json({error:"Last message must be from the user"},400,cors);

    const model=env.AI_MODEL||DEFAULT_MODEL;
    if(env.AI){
      try{
        const result=await env.AI.run(model,{
          messages:[{role:"system",content:SYSTEM_PROMPT},...messages],
          max_tokens:500,
          temperature:0.7
        });
        const reply=result?.response||result?.choices?.[0]?.message?.content;
        if(typeof reply!=="string"||!reply.trim())return json({error:"Cloudflare AI returned no text"},502,cors);
        return json({reply:reply.trim(),provider:"cloudflare-workers-ai"},200,cors);
      }catch(error){
        return json({error:"Cloudflare Workers AI request failed. Check the AI binding, model availability, and free daily quota."},502,cors);
      }
    }

    const apiUrl=env.AI_API_URL||"https://api.openai.com/v1/chat/completions";
    let upstream;
    try{
      upstream=await fetch(apiUrl,{
        method:"POST",
        headers:{"Authorization":"Bearer "+env.AI_API_KEY,"Content-Type":"application/json"},
        body:JSON.stringify({
          model:env.AI_MODEL||"gpt-4o-mini",
          messages:[{role:"system",content:SYSTEM_PROMPT},...messages],
          temperature:0.7,
          max_tokens:500
        }),
        signal:AbortSignal.timeout(20000)
      });
    }catch{return json({error:"AI provider could not be reached"},502,cors)}
    const result=await upstream.json().catch(()=>null);
    if(!upstream.ok)return json({error:"AI provider request failed",status:upstream.status},502,cors);
    const reply=result?.choices?.[0]?.message?.content;
    if(typeof reply!=="string"||!reply.trim())return json({error:"AI provider returned no text"},502,cors);
    return json({reply:reply.trim(),provider:"api-key"},200,cors);
  }
};
