
// ====== Data texts ======
const Q_TEXTS = {
  Q1:"Q1 覺察：我能清楚覺察自己此刻的情緒、念頭與身體感受。",
  Q2:"Q2 釋放：當我察覺壓力或情緒時，我能有效地鬆開與代謝。",
  Q3:"Q3 信任：我對生活與未來持有信任與安全感，能允許事情順勢發生。",
  Q4:"Q4 行動：我能把想法拆解成最小可行步驟，並付諸行動。",
  Q5:"Q5 流動：我能維持專注與節奏，接受回饋並快速微調。",
  Q6:"Q6 共鳴：我與他人／世界連結感良好，能創造正向回饋與影響。",
  Q7:"Q7 整合：我能總結經驗並固化成結構與習慣，持續複製成果。"
};
const T_TEXTS = {
  T1:"T1 覺察→釋放：當我看見情緒或議題時，我能順利進入釋放與鬆綁。",
  T2:"T2 釋放→信任：在放下之後，我能自然進入信任與允許的狀態。",
  T3:"T3 信任→行動：從內在信任轉為具體行動的過程對我來說是順暢的。",
  T4:"T4 行動→流動：從單次行動進入穩定節奏與回饋迭代是順暢的。",
  T5:"T5 流動→共鳴：把成果對外分享並獲得回饋與擴散是順暢的。",
  T6:"T6 共鳴→整合：將被驗證的做法整理成 SOP／習慣是順暢的。",
  T7:"T7 整合→新覺察：結束一輪後回到清明覺察開啟下一輪是順暢的。"
};
const STAGE_META = {
  S1:{name:"S1 覺察 Awareness",keywords:["覺知當下","辨識情緒","看見模式","誠實面對"],actions:[
    "寫三句『此刻我真實的感受是…』","3 分鐘腹式呼吸（4-4-6）並記錄身體感受","列出 1 個反覆出現的念頭，標記：是事實還是解讀？"
  ]},
  S2:{name:"S2 釋放 Release",keywords:["鬆綁負荷","情緒代謝","放下執著","完成回收"],actions:[
    "做一次『寫了就撕/燒』釋放書寫（2–3 段）","身體掃描，對緊繃部位做 60 秒放鬆","將一件拖延小事今天完成並打勾"
  ]},
  S3:{name:"S3 信任 Trust",keywords:["允許發生","對齊意圖","資源感","安全感"],actions:[
    "用『我允許…』造句 3 句（對應今日焦點）","回顧 1 次被支持的證據，寫下為何可複製","今天主動請求一次幫助（小範圍即可）"
  ]},
  S4:{name:"S4 行動 Action",keywords:["最小步驟","可驗證","節奏","執行力"],actions:[
    "把目標拆成 10 分鐘可完成的一步，現在就做","設定今日 3 件 MIT","完成後『公開回報』給可信任對象"
  ]},
  S5:{name:"S5 流動 Flow",keywords:["專注","回饋循環","韌性","迭代"],actions:[
    "把卡點→調整 1 個微策略（A/B 嘗試）","25 分鐘番茄鐘全程專注","記錄 1 個有效回饋，明天沿用"
  ]},
  S6:{name:"S6 共鳴 Resonance",keywords:["連結","價值感","貢獻","擴散"],actions:[
    "分享一個小成果或洞見到社群／朋友","邀請 1 人給具體回饋（3 句具體描述）","主動建立一個合作可能（發出一則邀請）"
  ]},
  S7:{name:"S7 整合 Integration",keywords:["總結經驗","固化習慣","結構化","長期化"],actions:[
    "用 5 句話摘要本週 3 件學到＋1 改進","把有效步驟寫成 Checklist 並固定到行程","為下個週期設定一個可衡量指標（KPI）"
  ]}
};
const TRANSITION_META = {
  T1:{label:"S1→S2 臨界（覺察→釋放）",actions:["把『我觀察到…』改寫成『我願意放下…』×3","情緒書寫→身體放鬆收尾（頸肩／腹部）"]},
  T2:{label:"S2→S3 臨界（釋放→信任）",actions:["列出 3 個現有資源（人／物／技能）","寫 1 段：若一切對我有利，今天我允許什麼？"]},
  T3:{label:"S3→S4 臨界（信任→行動）",actions:["產出『最小可行步驟』並在 10 分鐘內啟動","預約 1 個『行動時段』，行前只做準備清單"]},
  T4:{label:"S4→S5 臨界（行動→流動）",actions:["把今日行動回饋記錄並做 1 次微調","建立 25 分鐘專注儀式，結束回顧 2 分鐘"]},
  T5:{label:"S5→S6 臨界（流動→共鳴）",actions:["公開分享 1 個進展／案例，索取具體回饋","辨識最被共鳴的價值，明天主打該元素"]},
  T6:{label:"S6→S7 臨界（共鳴→整合）",actions:["把有效做法寫成 SOP／Checklist","選一個可持續節奏（週／月）放進行事曆"]},
  T7:{label:"S7→S1 臨界（整合→新覺察）",actions:["本週回顧 3 句＋下一輪新意圖 1 句","挑選 1 個欲精進的指標，設置觀測方式"]}
};

// ====== State ======
const state = { Q:{}, T:{}, result:null, usePenalty:false, tau:4.0, delta:0.3 };
const $ = (sel)=>document.querySelector(sel);

// ====== Compute ======
function computeScores(answers, penalty=false, tau=4.0, delta=0.3){
  const Q = Array.from({length:7},(_,i)=>Number(answers[`Q${i+1}`]||0));
  const T = Array.from({length:7},(_,i)=>Number(answers[`T${i+1}`]||0));
  const wQ=0.60, wPrev=0.20, wNext=0.20;
  const stagesRaw = [];
  for(let i=0;i<7;i++){
    const prev = T[(i+6)%7];
    const next = T[i];
    let v = wQ*Q[i]+wPrev*prev+wNext*next;
    if(penalty){
      if(prev<tau) v-=delta;
      if(next<tau) v-=delta;
      v = Math.max(0,v);
    }
    stagesRaw.push(v);
  }
  const stages = stagesRaw.map(v=>Math.round(v*10)/1);   // 0..100
  const transitions = T.map(v=>Math.round(v*10)/1);
  const dominant = stages.indexOf(Math.max(...stages))+1;
  const bottleneckIdx = [...transitions.keys()].sort((a,b)=>transitions[a]-transitions[b]).slice(0,2).map(i=>i+1);
  return {
    stages:Object.fromEntries(stages.map((v,i)=>[`S${i+1}`,v])),
    transitions:Object.fromEntries(transitions.map((v,i)=>[`T${i+1}`,v])),
    dominant_stage:`S${dominant}`,
    bottleneck_transitions:bottleneckIdx.map(i=>`T${i}`)
  };
}

// ====== UI Build ======
function buildSliders(){
  const qWrap = $('#q-sliders'), tWrap = $('#t-sliders');
  qWrap.innerHTML = ''; tWrap.innerHTML = '';
  for(let i=1;i<=7;i++){
    const id=`Q${i}`;
    qWrap.insertAdjacentHTML('beforeend',`
      <div class="card">
        <label for="${id}">${Q_TEXTS[id]}</label>
        <input type="range" id="${id}" min="0" max="10" step="1" value="5" oninput="document.getElementById('${id}-val').innerText=this.value">
        <div class="meta">現在分數：<b id="${id}-val">5</b></div>
      </div>`);
    state.Q[id]=5;
  }
  for(let i=1;i<=7;i++){
    const id=`T${i}`;
    tWrap.insertAdjacentHTML('beforeend',`
      <div class="card">
        <label for="${id}">${T_TEXTS[id]}</label>
        <input type="range" id="${id}" min="0" max="10" step="1" value="5" oninput="document.getElementById('${id}-val').innerText=this.value">
        <div class="meta">現在分數：<b id="${id}-val">5</b></div>
      </div>`);
    state.T[id]=5;
  }
  // bind
  Object.keys(state.Q).forEach(k=>{ document.getElementById(k).addEventListener('change',e=>state.Q[k]=Number(e.target.value));});
  Object.keys(state.T).forEach(k=>{ document.getElementById(k).addEventListener('change',e=>state.T[k]=Number(e.target.value));});
}

let radarChart=null;
function drawRadar(result){
  const labels = ["安住","根基","感受","行動","交流","洞察","願景"];
  const vals = [1,2,3,4,5,6,7].map(i=> result.stages[`S${i}`] );
  const ctx = document.getElementById('radar').getContext('2d');
  if(radarChart){ radarChart.destroy(); }
  radarChart = new Chart(ctx, {
    type:'radar',
    data:{
      labels:labels,
      datasets:[{
        label:'整合分數',
        data:vals,
        fill:true,
        borderWidth:2
      }]
    },
    options:{
      responsive:true,
      scales:{ r:{ suggestedMin:0, suggestedMax:100, angleLines:{color:'rgba(255,255,255,.1)'}, grid:{color:'rgba(255,255,255,.08)'}, ticks:{color:'#a7a7c7', backdropColor:'transparent'} } },
      plugins:{ legend:{display:false} }
    }
  });
}

function showSummary(result){
  const sDom = result.dominant_stage;
  const [b1,b2] = result.bottleneck_transitions;
  $('#summary').innerHTML = `主導階段：<b>${STAGE_META[sDom].name}</b>｜瓶頸：<b>${TRANSITION_META[b1].label}</b>；次瓶頸：<b>${TRANSITION_META[b2].label}</b>`;
  // scores
  const left = $('#stage-scores'), right = $('#trans-scores');
  left.innerHTML=''; right.innerHTML='';
  for(let i=1;i<=7;i++){
    const v = result.stages[`S${i}`];
    const level = v<40?'低':(v<70?'中':'高');
    left.insertAdjacentHTML('beforeend', `<div class="kv"><b>S${i}</b> ${STAGE_META[`S${i}`].name}：${v}（${level}）</div>`);
  }
  for(let i=1;i<=7;i++){
    const v = result.transitions[`T${i}`];
    const level = v<40?'低':(v<70?'中':'高');
    right.insertAdjacentHTML('beforeend', `<div class="kv"><b>T${i}</b> ${TRANSITION_META[`T${i}`].label}：${v}（${level}）</div>`);
  }
}

function buildSuggestions(){
  const wrap = $('#suggestions'); wrap.innerHTML='';
  const ids = ["S1","S2","S3","S4","S5","S6","S7"];
  ids.forEach((sid,idx)=>{
    const m = STAGE_META[sid];
    wrap.insertAdjacentHTML('beforeend',`
      <div class="card">
        <h3>${m.name}</h3>
        <div class="meta">關鍵字：</div>
        <div>${m.keywords.map(k=>`<span class="pill">${k}</span>`).join('')}</div>
        <div class="meta" style="margin-top:8px">行動建議：</div>
        <ul>${m.actions.map(a=>`<li>${a}</li>`).join('')}</ul>
      </div>
    `);
  });
}

// ====== Init ======
window.addEventListener('DOMContentLoaded', ()=>{
  buildSliders();
  buildSuggestions();
  // controls
  $('#start').addEventListener('click', ()=>{
    state.usePenalty = $('#penalty').checked;
    state.tau = Number($('#tau').value);
    state.delta = Number($('#delta').value);
    const payload = {...state.Q, ...state.T};
    const res = computeScores(payload, state.usePenalty, state.tau, state.delta);
    state.result = res;
    drawRadar(res);
    showSummary(res);
    document.getElementById('results').scrollIntoView({behavior:'smooth'});
  });
  // PWA install banner
  if('serviceWorker' in navigator){ navigator.serviceWorker.register('./sw.js'); }
});
