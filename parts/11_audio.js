/* ============ 晶片音樂引擎（WebAudio 程序合成） ============ */
let AC=null, masterG=null, musicOn=true, curMusic=null, seqCh=[], seqTimer=null;

function ensureAudio(){
  if(AC) return;
  try{
    AC = new (window.AudioContext||window.webkitAudioContext)();
    masterG = AC.createGain(); masterG.gain.value=.9; masterG.connect(AC.destination);
    if(curMusic) _startSeq(curMusic);
  }catch(e){ AC=null; }
}

/* 曲目：五聲音階。[midi音高,十六分音符數]，0=休止 */
const TRACKS = {
  title:{ tempo:72, mel:[[69,4],[72,4],[74,8],[76,4],[74,4],[72,8],[69,4],[67,4],[69,12],[0,4],[76,4],[79,4],[81,8],[79,4],[76,4],[74,8],[72,2],[74,2],[72,12],[0,4]],
          bass:[[45,8],[52,8],[48,8],[52,8],[43,8],[50,8],[45,8],[52,8]] },
  town:{ tempo:132, mel:[[72,2],[74,2],[76,4],[79,4],[81,2],[79,2],[76,4],[74,4],[76,2],[74,2],[72,4],[69,4],[72,8],[0,4],[74,2],[76,2],[79,4],[81,4],[84,4],[81,2],[79,2],[76,4],[74,2],[76,2],[72,8],[0,4]],
         bass:[[48,4],[55,4],[52,4],[55,4],[45,4],[52,4],[48,4],[55,4]] },
  town2:{ tempo:120, mel:[[76,4],[74,2],[72,2],[74,4],[76,4],[79,4],[76,4],[74,8],[72,4],[74,2],[76,2],[74,4],[72,4],[69,4],[72,4],[67,8],[0,4]],
          bass:[[48,4],[52,4],[55,4],[52,4],[45,4],[48,4],[43,4],[48,4]] },
  island:{ tempo:84, mel:[[81,4],[79,4],[76,8],[74,4],[76,4],[79,8],[76,4],[74,4],[72,8],[74,4],[76,4],[74,12],[0,4],[72,4],[74,4],[76,4],[79,4],[81,8],[79,4],[76,4],[74,16],[0,4]],
          bass:[[50,8],[57,8],[48,8],[55,8],[45,8],[52,8],[50,8],[57,8]] },
  battle:{ tempo:168, mel:[[69,2],[72,2],[74,2],[76,2],[74,2],[72,2],[69,4],[69,2],[72,2],[74,2],[77,2],[76,2],[74,2],[72,4],[76,2],[76,2],[74,2],[72,2],[74,4],[72,2],[69,2],[67,2],[69,2],[72,2],[74,2],[69,8]],
          bass:[[45,2],[45,2],[52,2],[45,2],[48,2],[48,2],[55,2],[48,2],[43,2],[43,2],[50,2],[43,2],[45,2],[45,2],[52,2],[45,2]] },
  boss:{ tempo:152, mel:[[62,4],[65,4],[68,4],[67,2],[65,2],[62,4],[65,4],[70,4],[68,4],[65,2],[62,2],[60,8],[62,4],[65,4],[68,4],[72,4],[70,4],[68,4],[65,4],[62,8]],
         bass:[[38,4],[38,2],[38,2],[41,4],[38,4],[36,4],[36,2],[36,2],[43,4],[36,4]] },
  tower:{ tempo:96, mel:[[57,8],[60,4],[62,4],[63,8],[62,4],[60,4],[57,8],[55,4],[57,4],[60,16],[0,8],[63,8],[65,4],[63,4],[62,8],[60,4],[57,4],[55,16],[0,8]],
          bass:[[33,8],[36,8],[31,8],[33,8]] },
  sad:{ tempo:66, mel:[[76,8],[74,4],[72,8],[69,4],[72,8],[74,4],[72,16],[0,4],[69,8],[72,4],[74,8],[76,4],[74,8],[72,4],[69,16],[0,4]],
        bass:[[45,12],[48,12],[43,12],[45,12]] },
  ending:{ tempo:88, mel:[[72,4],[76,4],[79,8],[81,4],[79,4],[76,8],[74,4],[76,4],[79,4],[76,4],[72,8],[74,4],[72,4],[69,16],[0,4],[76,4],[79,4],[84,8],[81,4],[79,4],[81,8],[79,4],[76,4],[74,4],[76,4],[72,16],[0,4]],
          bass:[[48,8],[55,8],[45,8],[52,8],[50,8],[55,8],[48,8],[55,8]] },
  victory:{ tempo:140, once:true, mel:[[72,2],[72,2],[72,2],[76,4],[74,2],[76,4],[79,8],[0,2]], bass:[[48,4],[48,2],[55,4],[52,4],[48,8],[0,2]] },
};

function _voice(type, midi, t0, dur, vol){
  const o=AC.createOscillator(), gn=AC.createGain();
  o.type=type; o.frequency.value=440*Math.pow(2,(midi-69)/12);
  gn.gain.setValueAtTime(0,t0);
  gn.gain.linearRampToValueAtTime(vol,t0+.012);
  gn.gain.setTargetAtTime(0,t0+dur*.78,.04);
  o.connect(gn); gn.connect(masterG);
  o.start(t0); o.stop(t0+dur+.25);
}
function _startSeq(id){
  _stopSeq();
  const tr=TRACKS[id]; if(!tr||!AC||!musicOn) return;
  const stepDur=60/tr.tempo/4;
  seqCh=[ {pat:tr.mel, i:0, t:AC.currentTime+.08, type:'square', vol:.055},
          {pat:tr.bass,i:0, t:AC.currentTime+.08, type:'triangle', vol:.075} ];
  seqCh.done=false;
  seqTimer=setInterval(()=>{
    if(!AC) return;
    for(const ch of seqCh){
      while(ch.t < AC.currentTime+.4){
        if(ch.i>=ch.pat.length){ if(tr.once){ seqCh.done=true; _stopSeq(); return; } ch.i=0; }
        const [m,d]=ch.pat[ch.i++], dur=d*stepDur;
        if(m>0) _voice(ch.type,m,ch.t,dur,ch.vol);
        ch.t+=dur;
      }
    }
  },120);
}
function _stopSeq(){ if(seqTimer){ clearInterval(seqTimer); seqTimer=null; } }
function playMusic(id){
  if(curMusic===id && seqTimer) return;
  curMusic=id;
  if(AC) _startSeq(id);
}
function stopMusic(){ curMusic=null; _stopSeq(); }
function toggleMusic(){
  musicOn=!musicOn;
  if(!musicOn) _stopSeq(); else if(curMusic&&AC) _startSeq(curMusic);
  return musicOn;
}

/* ---- 音效 ---- */
function sfx(id){
  if(!AC) return;
  const t=AC.currentTime;
  const blip=(f1,f2,dur,vol=.12,type='square')=>{
    const o=AC.createOscillator(), gn=AC.createGain();
    o.type=type; o.frequency.setValueAtTime(f1,t); o.frequency.linearRampToValueAtTime(f2,t+dur);
    gn.gain.setValueAtTime(vol,t); gn.gain.linearRampToValueAtTime(0,t+dur);
    o.connect(gn); gn.connect(masterG); o.start(t); o.stop(t+dur+.05);
  };
  const noise=(dur,vol=.16)=>{
    const n=AC.createBufferSource(), buf=AC.createBuffer(1,AC.sampleRate*dur,AC.sampleRate);
    const d=buf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
    n.buffer=buf; const gn=AC.createGain(); gn.gain.value=vol; n.connect(gn); gn.connect(masterG); n.start(t);
  };
  switch(id){
    case 'cur': blip(880,880,.04,.06); break;
    case 'ok': blip(660,990,.08,.1); break;
    case 'cancel': blip(440,220,.1,.08); break;
    case 'hit': noise(.12); blip(220,80,.1,.1,'sawtooth'); break;
    case 'magic': blip(330,1320,.25,.1,'sine'); blip(440,1760,.25,.06,'square'); break;
    case 'heal': blip(523,1046,.15,.08,'sine'); setTimeout(()=>{ if(AC) blip(659,1318,.15,.08,'sine'); },80); break;
    case 'lvup': [523,659,784,1046].forEach((f,i)=>setTimeout(()=>{ if(AC) blip(f,f,.1,.1); },i*90)); break;
    case 'gold': blip(1318,1318,.06,.09); setTimeout(()=>{ if(AC) blip(1760,1760,.1,.09); },60); break;
    case 'door': blip(180,120,.15,.1,'triangle'); break;
    case 'crit': noise(.2,.2); blip(440,60,.18,.14,'sawtooth'); break;
    case 'flee': blip(660,220,.3,.08); break;
    case 'die': noise(.3,.2); blip(420,40,.4,.13,'sawtooth'); setTimeout(()=>{ if(AC) blip(200,30,.25,.08,'square'); },120); break;
  }
}
