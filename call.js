(()=> {
  const start=document.getElementById("startAvatarCall");
  const stop=document.getElementById("endAvatarCall");
  const status=document.getElementById("avatarCallStatus");
  const video=document.getElementById("callSelfView");
  const chat=document.getElementById("chat");
  let active=false,recognition=null,stream=null,busy=false,history=[],requestController=null;
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const sayStatus=t=>{status.textContent=t};
  const addMessage=(t,who)=>{const el=document.createElement("div");el.className="msg "+who;el.textContent=t;chat.appendChild(el);chat.scrollTop=chat.scrollHeight;};
  const endpoint=()=>{try{return (localStorage.getItem("my-companion-ai-endpoint")||"").trim()}catch(e){return ""}};
  function speaking(on){window.dispatchEvent(new CustomEvent("hana-speaking",{detail:{active:!!on}}));}
  function speak(text){
    return new Promise(resolve=>{
      if(!("speechSynthesis" in window)){resolve();return;}
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(text);
      u.lang="bn-BD";u.rate=.94;u.pitch=1.06;
      const select=document.getElementById("hanaVoiceSelect");
      const voices=speechSynthesis.getVoices()||[];
      if(select&&select.value!==""&&voices[Number(select.value)])u.voice=voices[Number(select.value)];
      u.onstart=()=>speaking(true);
      u.onend=()=>{speaking(false);resolve()};
      u.onerror=()=>{speaking(false);resolve()};
      speechSynthesis.speak(u);
    });
  }
  async function askAI(text){
    const url=endpoint();
    if(!url){sayStatus("আগে Online AI সংযোগে Worker URL সংরক্ষণ করো।");addMessage("Online AI চালু করতে Worker URL সেট করা প্রয়োজন।","bot");return;}
    busy=true;sayStatus("Hana উত্তর তৈরি করছে…");
    try{
      requestController=new AbortController();\n      const timeout=setTimeout(()=>requestController&&requestController.abort(),30000);\n      const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:[...history,{role:"user",content:text}].slice(-12)}),signal:requestController.signal});\n      clearTimeout(timeout);
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"AI সার্ভার উত্তর দেয়নি");
      const answer=String(data.reply||"").trim();
      if(!answer)throw new Error("AI থেকে উত্তর পাওয়া যায়নি");
      history.push({role:"user",content:text},{role:"assistant",content:answer});history=history.slice(-12);
      addMessage(answer,"bot");
      await speak(answer);
      sayStatus(active?"Hana শুনছে—এখন কথা বলো।":"কল শেষ।");
    }catch(e){addMessage("সংযোগে সমস্যা: "+(e.name==="TimeoutError"?"সময় শেষ হয়েছে":e.message||"আবার চেষ্টা করো"),"bot");sayStatus("AI সংযোগ পরীক্ষা করো।");}
    finally{busy=false;if(active)startListening();}
  }
  function startListening(){
    if(!active||busy||!SR||("speechSynthesis" in window&&speechSynthesis.speaking))return;
    try{
      recognition=new SR();recognition.lang="bn-BD";recognition.continuous=false;recognition.interimResults=false;
      recognition.onstart=()=>sayStatus("Hana শুনছে—এখন কথা বলো।");
      recognition.onresult=e=>{const text=Array.from(e.results).map(x=>x[0].transcript).join(" ").trim();if(text){addMessage(text,"user");askAI(text);}};
      recognition.onerror=e=>{if(active&&e.error!=="no-speech"&&e.error!=="aborted")sayStatus("মাইক্রোফোন/Voice Recognition সমস্যা: "+e.error);};
      recognition.onend=()=>{recognition=null;if(active&&!busy&&!speechSynthesis.speaking)setTimeout(startListening,450);};
      recognition.start();
    }catch(e){sayStatus("মাইক্রোফোন চালু হয়নি। Chrome permission পরীক্ষা করো।");}
  }
  async function begin(){
    if(active)return;
    if(!SR){sayStatus("এই Android browser-এ Speech Recognition নেই। Chrome-এ চেষ্টা করো।");return;}
    if(!endpoint()){sayStatus("আগে Online AI সংযোগে Worker URL Save করে Test করো।");return;}
    active=true;start.disabled=true;stop.disabled=false;
    const cameraToggle=document.getElementById("callCameraToggle");
    if(cameraToggle&&cameraToggle.checked&&navigator.mediaDevices?.getUserMedia){
      try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});video.srcObject=stream;video.hidden=false;}
      catch(e){sayStatus("ক্যামেরা পাওয়া যায়নি; ভয়েস কল চালু রাখা হচ্ছে।");}
    }
    addMessage("AI Avatar Call শুরু হয়েছে। বাংলায় কথা বলো; শেষ করতে End Call চাপো।","bot");
    startListening();
  }
  function end(){
    active=false;start.disabled=false;stop.disabled=true;\n    if(requestController){requestController.abort();requestController=null;}
    if(recognition){try{recognition.onend=null;recognition.stop()}catch(e){}recognition=null;}
    if("speechSynthesis" in window)speechSynthesis.cancel();
    speaking(false);
    if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}
    video.srcObject=null;video.hidden=true;sayStatus("কল শেষ হয়েছে।");
  }
  start.addEventListener("click",begin);stop.addEventListener("click",end);
  window.addEventListener("pagehide",end);
  sayStatus(SR?"Worker URL Save ও Test করার পর Start Call চাপো।":"এই browser-এ বাংলা voice recognition সমর্থিত নাও হতে পারে।");
})();