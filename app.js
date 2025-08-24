/* Enervi7 PWA app.js */
(function(){
  const Q_TEXTS=[
    "Q1 覺察：我能清楚覺察自己此刻的情緒、念頭與身體感受。",
    "Q2 釋放：當我察覺壓力或情緒時，我能有效地鬆開與代謝。",
    "Q3 信任：我對生活與未來持有信任與安全感，能允許事情順勢發生。",
    "Q4 行動：我能把想法拆解成最小可行步驟，並付諸行動。",
    "Q5 流動：我能維持專注與節奏，接受回饋並快速微調。",
    "Q6 共鳴：我與他人／世界連結感良好，能創造正向回饋與影響。",
    "Q7 整合：我能總結經驗並固化成結構與習慣，持續複製成果。"
  ];
  const T_TEXTS=[
    "T1 覺察→釋放：看見情緒或議題時能順利鬆開與釋放。",
    "T2 釋放→信任：放下之後，自然進入信任與允許。",
    "T3 信任→行動：內在信任轉為具體行動是順暢的。",
    "T4 行動→流動：從單次行動進入穩定節奏與迭代。",
    "T5 流動→共鳴：對外分享並獲得回饋與擴散。",
    "T6 共鳴→整合：把有效做法整理成 SOP／習慣。",
    "T7 整合→新覺察：結束一輪後回到清明覺察開啟下一輪。"
  ];
  const STAGE_KEYS=["安住","根基","感受","行動","交流","洞察","願景"];

  // 單方精油（主導階段）
  const SINGLE_OILS={
    S1:["薰衣草","佛手柑","乳香","岩蘭草","羅馬洋甘菊"],
    S2:["檀香","絲柏","廣藿香","橙花","大西洋雪松"],
    S3:["乳香","沒藥","雲杉","紅桔","羅勒"],
    S4:["迷迭香","檸檬","胡椒薄荷","黑雲杉","綠薄荷"],
    S5:["葡萄柚","萊姆","甜橙","快樂鼠尾草","馬鬱蘭"],
    S6:["依蘭","天竺葵","玫瑰草","雪松","黑雲杉"],
    S7:["乳香","檀香","黑雲杉","岩蘭草","檸檬草"]
  };
  // 複方精油（瓶頸轉換）— Young Living 常見配方（示例）
  const BLEND_OILS={
    T1:["Stress Away 放鬆舒壓","Release 釋放"],
    T2:["Valor 勇氣","Believe 信念"],
    T3:["Motivation 動力","Highest Potential 極致潛能"],
    T4:["En-R-Gee 能量","Into the Future 迎向未來"],
    T5:["Joy 喜悅","Harmony 和諧"],
    T6:["Thieves 盜賊複方","Transformation 轉化"],
    T7:["Present Time 活在當下","Abundance 豐盛"]
  };

  // 行動建議（依主導階段）
  const ACTIONS={
    S1:["寫三句『此刻我真實的感受是…』","3 分鐘腹式呼吸（4-4-6）並記錄身體感受","列出 1 個反覆出現的念頭，標記：是事實還是解讀？"],
    S2:["做一次『寫了就撕/燒』釋放書寫（2–3 段）","身體掃描，對緊繃部位做 60 秒放鬆","將一件拖延小事今天完成並打勾"],
    S3:["用『我允許…』造句 3 句（對應今日焦點）","回顧一次被支持的證據，寫下為何可複製","今天主動請求一次幫助（小範圍即可）"],
    S4:["把目標拆成 10 分鐘可完成的一步，現在就做","設定今日 3 件 MIT","完成後『公開回報』給可信任對象"],
    S5:["把卡點→調整 1 個微策略（A/B 嘗試）","25 分鐘番茄鐘全程專注","記錄 1 個有效回饋，明天沿用"],
    S6:["分享一個小成果或洞見到社群／朋友","邀請 1 人給具體回饋（3 句具體描述）","主動建立一個合作可能（發出一則邀請）"],
    S7:["用 5 句話摘要本週 3 件學到＋1 改進","把有效步驟寫成 Checklist 並固定到行程","為下個週期設定一個可衡量指標（KPI）"]
  };

  // ===== UI build =====
  const qGroup=document.getElementById('qGroup');
  const tGroup=document.getElementById('tGroup');
  function sliderHTML(id,label){
    return `<div class="item">
      <label for="${id}">${label}</label>
      <input type="range" id="${id}" min="0" max="10" step="1" value="5">
      <div class="muted">目前分數：<span id="${id}-val">5</span></div>
    </div>`;
  }
  Q_TEXTS.forEach((txt,i)=>{qGroup.insertAdjacentHTML('beforeend',sliderHTML(`Q${i+1}`,txt));});
  T_TEXTS.forEach((txt,i)=>{tGroup.insertAdjacentHTML('beforeend',sliderHTML(`T${i+1}`,txt));});

  // 進度條
  const bar=document.getElementById('progressBar');
  const pText=document.getElementById('progressText');
  function updateProgress(){
    const vals=[...document.querySelectorAll('input[type=range]')].map(x=>+x.value);
    const filled=vals.filter(v=>v!==5).length; // 有動過就算
    const pct=Math.round((filled/14)*100);
    bar.style.width=pct+'%'; pText.textContent=`${filled}/14`;
  }
  document.addEventListener('input',e=>{
    if(e.target.matches('input[type=range]')){
      document.getElementById(e.target.id+'-val').textContent=e.target.value;
      updateProgress();
    }
  });

  // 核心計分
  function compute(answers,{penalty,tau,delta}){
    const Q=[1,2,3,4,5,6,7].map(i=>+answers['Q'+i]);
    const T=[1,2,3,4,5,6,7].map(i=>+answers['T'+i]);
    const wQ=0.6, wPrev=0.2, wNext=0.2;
    const S=[];
    for(let i=0;i<7;i++){
      const prev=T[(i+6)%7], next=T[i];
      let v=wQ*Q[i] + wPrev*prev + wNext*next;
      if(penalty){
        if(prev<tau) v-=delta;
        if(next<tau) v-=delta;
        v=Math.max(0,v);
      }
      S.push(Math.round(v*10)); // 0..100
    }
    const Qonly=Q.map(v=>v*10);
    const Tony=T.map(v=>v*10);
    const dom=S.indexOf(Math.max(...S));
    const bottlenecks=[...Tony].map((v,i)=>({i,v})).sort((a,b)=>a.v-b.v).slice(0,2).map(o=>o.i);
    return {S,Qonly,Tony,dom,bottlenecks};
  }

  // Radar & history charts
  let radarChart=null, historyChart=null;

  async function render({S,Qonly,Tony}){
    await ensureLibs();
    const ctx=document.getElementById('radar');
    const labels=STAGE_KEYS;
    const data={
      labels,
      datasets:[
        {label:'整合', data:S, fill:true,
         borderColor:'#7c5bff', backgroundColor:'rgba(124,91,255,.25)', pointRadius:2, borderWidth:2},
        {label:'僅 Q', data:Qonly, fill:false,
         borderColor:'#9aa', borderDash:[6,4], pointRadius:1, borderWidth:2},
        {label:'僅 T', data:Tony, fill:false,
         borderColor:'#c7b7ff', pointRadius:1, borderWidth:2}
      ]
    };
    const opt={responsive:true, scales:{r:{min:0,max:100,angleLines:{color:'#333'},grid:{color:'#2b2a44'},pointLabels:{color:'#cfd0ff'}}},
               plugins:{legend:{labels:{color:'#ddd'}}}};
    if(radarChart) radarChart.destroy();
    radarChart=new Chart(ctx,{type:'radar',data,options:opt});
  }

  function saveHistory(avg){
    const key='enervi7_history';
    const arr=JSON.parse(localStorage.getItem(key)||'[]');
    arr.push({t:Date.now(), avg});
    while(arr.length>30) arr.shift();
    localStorage.setItem(key,JSON.stringify(arr));
    drawHistory();
  }
  async function drawHistory(){
    await ensureLibs();
    const key='enervi7_history';
    const arr=JSON.parse(localStorage.getItem(key)||'[]');
    const last7=arr.slice(-7);
    const labels=last7.map(x=>new Date(x.t).toLocaleDateString());
    const data=last7.map(x=>x.avg);
    const ctx=document.getElementById('historyChart');
    if(historyChart) historyChart.destroy();
    historyChart=new Chart(ctx,{type:'line',data:{labels,datasets:[{label:'整合平均',data, borderColor:'#7c5bff'}]},options:{scales:{y:{min:0,max:100}}}});
  }

  // 建議區塊
  function pickOils(dom,bn){
    const singles=SINGLE_OILS['S'+(dom+1)]||[];
    const blends=[...new Set([...(BLEND_OILS['T'+(bn[0]+1)]||[]),...(BLEND_OILS['T'+(bn[1]+1)]||[])])];
    return {singles,blends};
  }
  function renderLists(dom,bn){
    const oilsUl=document.getElementById('oils');
    const actionsUl=document.getElementById('actions');
    oilsUl.innerHTML=''; actionsUl.innerHTML='';
    const {singles,blends}=pickOils(dom,bn);
    const all=[...singles,...blends];
    all.forEach(n=>{const li=document.createElement('li'); li.textContent=n; oilsUl.appendChild(li);});
    (ACTIONS['S'+(dom+1)]||[]).forEach(a=>{const li=document.createElement('li'); li.textContent=a; actionsUl.appendChild(li);});
  }

  // 下載 PNG
  async function downloadPNG(){
    await ensureLibs();
    const node=document.getElementById('resultCard');
    const canvas=await html2canvas(node,{background:'#161623',scale:2});
    const a=document.createElement('a');
    a.href=canvas.toDataURL('image/png');
    a.download='enervi7-result.png';
    a.click();
  }

  // Run
  document.getElementById('runBtn').addEventListener('click',async()=>{
    const answers={};
    for(let i=1;i<=7;i++){answers['Q'+i]=document.getElementById('Q'+i).value;}
    for(let i=1;i<=7;i++){answers['T'+i]=document.getElementById('T'+i).value;}
    const pm={penalty:document.getElementById('penaltyChk').checked, tau:+document.getElementById('tau').value, delta:+document.getElementById('delta').value};
    const res=compute(answers,pm);
    document.getElementById('results').hidden=false;
    await render(res);
    const dom=res.dom, bn=res.bottlenecks;
    const summary=`主導階段：<b>${STAGE_KEYS[dom]}</b> ｜ 瓶頸：<b>S${bn[0]+1}→S${(bn[0]+2>7)?1:bn[0]+2}</b>；次瓶頸：<b>S${bn[1]+1}→S${(bn[1]+2>7)?1:bn[1]+2}</b>`;
    document.getElementById('summary').innerHTML=summary;
    renderLists(dom,bn);
    // save history
    const avg=Math.round(res.S.reduce((a,b)=>a+b,0)/7);
    saveHistory(avg);
  });

  document.getElementById('downloadBtn').addEventListener('click',downloadPNG);

  // Journal + history controls
  document.getElementById('saveJournal').addEventListener('click',()=>{
    const key='enervi7_journal';
    const arr=JSON.parse(localStorage.getItem(key)||'[]');
    arr.push({t:Date.now(), text:document.getElementById('journal').value});
    localStorage.setItem(key,JSON.stringify(arr));
    alert('已保存到本機。');
  });
  document.getElementById('clearHistory').addEventListener('click',()=>{
    localStorage.removeItem('enervi7_history');
    alert('已清除歷史'); drawHistory();
  });

  // PWA install
  let deferredPrompt=null;
  window.addEventListener('beforeinstallprompt',(e)=>{
    e.preventDefault(); deferredPrompt=e;
    const btn=document.getElementById('installBtn'); btn.hidden=false;
    btn.onclick=async()=>{btn.hidden=true; if(deferredPrompt){deferredPrompt.prompt(); deferredPrompt=null;}};
  });

  // SW
  if('serviceWorker' in navigator){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('./sw.js?ver=1.1');
    });
  }

  // init
  updateProgress(); drawHistory();
})();