// Cloudflare Worker: secure OpenAI-compatible chat proxy.
// Configure secrets/variables in the Worker dashboard:
//   Secret: AI_API_KEY
//   Variable: ALLOWED_ORIGIN = https://YOUR-USERNAME.github.io
//   Variable: AI_MODEL = gpt-4o-mini (optional)
//   Variable: AI_API_URL = https://api.openai.com/v1/chat/completions (optional)
const JSON_HEADERS = {"Content-Type":"application/json; charset=utf-8"};

function json(data,status,headers={}){
  return new Response(JSON.stringify(data),{status,headers:{...JSON_HEADERS,...headers}});
}

export default {
  async fetch(request,env){
    const origin=request.headers.get("Origin")||"";
    const allowed=env.ALLOWED_ORIGIN||"";
    const originAllowed=allowed && origin===allowed;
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
      return json({ok:true,service:"My AI Companion Worker",aiConfigured:Boolean(env.AI_API_KEY)},200,cors);
    }
    if(url.pathname!=="/chat")return json({error:"Not found"},404,cors);
    if(request.method!=="POST")return json({error:"Method not allowed"},405,{...cors,"Allow":"GET, POST, OPTIONS"});
    if(!env.AI_API_KEY)return json({error:"Server AI secret is not configured"},503,cors);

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

    const apiUrl=env.AI_API_URL||"https://api.openai.com/v1/chat/completions";
    let upstream;
    try{
      upstream=await fetch(apiUrl,{
        method:"POST",
        headers:{"Authorization":"Bearer "+env.AI_API_KEY,"Content-Type":"application/json"},
        body:JSON.stringify({
          model:env.AI_MODEL||"gpt-4o-mini",
          messages:[
            {role:"system",content:"You are a friendly, age-appropriate Bangla chat companion. Be helpful, playful when suitable, respectful, and concise. Do not flirt, sexualize, encourage risky behavior, or claim to be a human. Reply in the language used by the user."},
            ...messages
          ],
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
    return json({reply:reply.trim()},200,cors);
  }
};
