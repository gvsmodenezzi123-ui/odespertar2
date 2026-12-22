/* CHŪMON — trilha instrumental original gerada em Web Audio.
   Melodias compostas para esta reconstrução; nenhum sample ou tema externo.
   API: score.play('title'|'morning'|'omen'|'battle'|'vow'|'ending'|'off'),
        score.setVolume(0..1), score.mute(boolean), score.toggle(), score.state().
   Todas as alturas são notas MIDI; cada célula representa uma colcheia.
*/
(() => {
  "use strict";
  const tracks = {
    title: {
      bpm: 80, root: [45, 41, 48, 43], chord: [[57,60,64,71],[53,57,60,64],[55,60,64,69],[55,59,62,67]],
      melody: [69,-1,71,72,-1,76,-1,74,72,-1,69,67,-1,64,-1,-1,65,67,69,-1,72,71,-1,67,64,-1,67,69,-1,76,74,-1],
      bass: [0,-1,-1,7,12,-1,7,-1], motif:"bell", drums:"none"
    },
    morning: {
      bpm: 94, root: [50, 46, 53, 48], chord: [[62,65,69,72],[58,62,65,69],[57,60,65,69],[60,64,67,74]],
      melody: [69,72,74,-1,72,69,65,-1,67,-1,69,72,74,72,69,-1,65,67,69,72,-1,69,67,-1,64,65,67,-1,69,67,64,-1],
      bass: [0,-1,7,-1,12,-1,7,-1], motif:"pluck", drums:"walk"
    },
    omen: {
      bpm: 64, root: [42, 41, 37, 36], chord: [[54,57,61,66],[53,56,60,66],[49,52,56,61],[48,51,55,66]],
      melody: [66,-1,-1,-1,67,-1,61,-1,65,-1,-1,64,-1,-1,60,-1,61,-1,63,-1,-1,66,-1,-1,60,-1,-1,-1,66,-1,55,-1],
      bass: [0,-1,-1,-1,0,-1,-1,-1], motif:"glass", drums:"heartbeat"
    },
    battle: {
      bpm: 142, root: [45, 43, 41, 47, 45, 48, 43, 40], chord: [[57,60,64,69],[55,58,62,67],[53,57,60,65],[59,62,65,71],[57,60,64,69],[60,64,67,72],[55,58,62,67],[52,55,59,64]],
      melody: [69,72,76,74,72,-1,67,69,67,70,74,72,70,-1,65,67,65,69,72,76,74,72,69,-1,71,74,77,76,74,-1,71,67,69,76,79,76,72,69,67,69,72,76,79,81,79,76,72,-1,74,70,67,65,67,70,74,77,76,71,67,64,67,71,76,-1],
      bass: [0,0,-1,7,0,12,7,-1], motif:"lead", drums:"rush"
    },
    vow: {
      bpm: 75, root: [39, 39, 42, 46], chord: [[51,54,58,63],[51,54,58,66],[54,57,61,66],[58,61,65,70]],
      melody: [63,-1,-1,66,-1,-1,70,-1,66,-1,-1,63,-1,58,-1,-1,66,-1,69,-1,73,-1,69,-1,70,-1,73,-1,77,-1,75,-1],
      bass: [0,-1,-1,-1,0,-1,-1,0], motif:"glass", drums:"heartbeat"
    },
    ending: {
      bpm: 68, root: [45, 41, 48, 43], chord: [[57,60,64,69],[53,57,60,64],[55,60,64,72],[55,59,62,69]],
      melody: [76,-1,74,72,-1,69,-1,-1,72,-1,69,67,65,-1,-1,-1,67,-1,69,72,-1,74,76,-1,74,-1,71,-1,69,-1,-1,-1],
      bass: [0,-1,-1,-1,7,-1,-1,-1], motif:"bell", drums:"none"
    }
  };
  let ac, master, trackBus, trackName="off", next=0, step=0, timer=null, muted=false, volume=.52, noiseBuffer=null;
  const hz=n=>440*Math.pow(2,(n-69)/12);
  const now=()=>ac?.currentTime||0;
  function ensure(){
    if(!ac){
      const C=window.AudioContext||window.webkitAudioContext;
      if(!C)return false;
      try{
        ac=new C();master=ac.createGain();master.gain.value=muted?0:volume;
        const compressor=ac.createDynamicsCompressor();
        compressor.threshold.value=-20; compressor.ratio.value=3;
        master.connect(compressor); compressor.connect(ac.destination);
        const n=Math.floor(ac.sampleRate*.36);noiseBuffer=ac.createBuffer(1,n,ac.sampleRate);
        const data=noiseBuffer.getChannelData(0);let seed=4145;
        for(let i=0;i<n;i++){seed=(seed*1664525+1013904223)>>>0;data[i]=(seed/4294967296*2-1)*(1-i/n);}
      } catch(e){return false;}
    }
    if(ac.state==="suspended"){const p=ac.resume();if(p?.catch)p.catch(()=>{});}
    return true;
  }
  function voice(note,when,length,amp,type,bus,opts={}){
    if(note<0||!bus||!ac)return;
    const o=ac.createOscillator(),g=ac.createGain();
    o.type=type||"triangle";o.frequency.setValueAtTime(hz(note),when);
    if(opts.detune)o.detune.value=opts.detune;
    const attack=opts.attack??.012,release=opts.release??.15;
    g.gain.setValueAtTime(0,when);
    g.gain.linearRampToValueAtTime(Math.max(.0001,amp),when+attack);
    g.gain.exponentialRampToValueAtTime(Math.max(.0001,amp*.36),when+Math.max(attack+.01,length*.7));
    g.gain.exponentialRampToValueAtTime(.0001,when+length+release);
    o.connect(g);g.connect(bus);o.start(when);o.stop(when+length+release+.03);
    o.onended=()=>{o.disconnect();g.disconnect()};
  }
  function perc(kind,when,amp,bus){
    if(!ac||!bus)return;
    const gain=ac.createGain();
    gain.gain.setValueAtTime(amp,when);gain.gain.exponentialRampToValueAtTime(.0001,when+(kind==="hat"?.045:kind==="snare"?.14:.2));gain.connect(bus);
    let source;
    if(kind==="hat"||kind==="snare"){
      source=ac.createBufferSource();source.buffer=noiseBuffer;
      const filter=ac.createBiquadFilter();filter.type=kind==="hat"?"highpass":"bandpass";filter.frequency.value=kind==="hat"?6600:1800;filter.Q.value=.9;
      source.connect(filter);filter.connect(gain);source.start(when);source.stop(when+(kind==="hat"?.05:.16));
      source.onended=()=>{filter.disconnect();source.disconnect();gain.disconnect()};
    }else{
      source=ac.createOscillator();source.type="sine";source.frequency.setValueAtTime(kind==="heart"?81:108,when);
      source.frequency.exponentialRampToValueAtTime(37,when+.16);source.connect(gain);source.start(when);source.stop(when+.21);
      source.onended=()=>{source.disconnect();gain.disconnect()};
    }
  }
  function schedule(t,s,when,bus){
    const beat=60/t.bpm, half=beat/2, i=s%8, bar=Math.floor(s/8)%t.chord.length, chord=t.chord[bar], root=t.root[bar];
    // Arpeggio and lower register share the same original harmonic timeline.
    const ai=[0,2,1,3,2,1,3,2][i],soft=t.drums==="rush"?.041:.03;
    if(t.motif!=="glass"||i%2===0)voice(chord[ai],when,half*.67,soft,"triangle",bus,{release:.11});
    if(i===0){
      chord.forEach((n,j)=>voice(n,when+j*.008,beat*3.3,t.drums==="rush"?.014:.024,"sine",bus,{attack:.14,release:.36,detune:j%2?3:-3}));
    }
    if(t.bass[i]>=0)voice(root+t.bass[i]-12,when,half*.79,t.drums==="rush"?.095:.067,"triangle",bus,{release:.09});
    const n=t.melody[s%t.melody.length];
    if(n>=0){
      const held=t.melody[(s+1)%t.melody.length]<0;const len=half*(held?1.46:.76);
      const type=t.motif==="lead"?"square":t.motif==="glass"?"sine":"triangle",amp=t.motif==="lead"?.037:.075;
      voice(n,when,len,amp,type,bus,{attack:t.motif==="glass"?.065:.012,release:t.motif==="glass"?.4:.23});
      if(t.motif==="bell"||t.motif==="glass")voice(n+12,when+.009,len*.6,.019,"sine",bus,{release:.35});
      if(t.motif==="lead")voice(n,when,len,.021,"triangle",bus,{detune:-6,release:.12});
      if(t.motif==="pluck")voice(n+12,when,len*.3,.012,"triangle",bus,{release:.075});
    }
    if(t.drums==="rush"){
      if(i===0||i===3||i===4||i===6)perc("kick",when,.14,bus);
      if(i===2||i===6)perc("snare",when,.074,bus);
      perc("hat",when,i%2?.044:.027,bus);
    }else if(t.drums==="walk"){
      if(i===0||i===4)perc("kick",when,.055,bus);
      if(i===2||i===6)perc("hat",when,.02,bus);
    }else if(t.drums==="heartbeat"&&(i===0||i===1)){
      perc("heart",when,i===0?.10:.043,bus);
    }
  }
  function tick(){
    if(!ac||ac.state!=="running"||!trackBus||!tracks[trackName])return;
    const t=tracks[trackName],interval=30/t.bpm;
    if(next<now()-.18)next=now()+.045;
    while(next<now()+.22){schedule(t,step++,next,trackBus);next+=interval;}
  }
  function fadeOld(){
    if(!trackBus||!ac)return;
    const old=trackBus,time=now();old.gain.cancelScheduledValues(time);old.gain.setTargetAtTime(.0001,time,.16);
    setTimeout(()=>{try{old.disconnect()}catch(e){}},900);trackBus=null;
  }
  function play(name){
    if(name==="off"){fadeOld();trackName="off";if(timer){clearInterval(timer);timer=null;}return;}
    if(!tracks[name])name="title";
    if(!ensure())return;
    if(name===trackName&&trackBus)return;
    fadeOld();trackName=name;trackBus=ac.createGain();trackBus.gain.setValueAtTime(0,now());trackBus.gain.linearRampToValueAtTime(1,now()+.24);trackBus.connect(master);
    step=0;next=now()+.06;if(!timer)timer=setInterval(tick,50);tick();
  }
  function setVolume(v){volume=Math.min(1,Math.max(0,Number(v)||0));if(master)master.gain.setTargetAtTime(muted?0:volume,now(),.08);}
  function mute(v=true){muted=!!v;setVolume(volume);return muted;}
  window.score={play,setVolume,mute,toggle:()=>mute(!muted),state:()=>({track:trackName,muted,volume}),unlock:ensure};
  // AudioContext may be suspended if the title starts before any interaction.
  document.addEventListener("pointerdown",()=>{if(ac?.state==="suspended")ensure()},{passive:true});
  document.addEventListener("keydown",()=>{if(ac?.state==="suspended")ensure()},{passive:true});
})();
