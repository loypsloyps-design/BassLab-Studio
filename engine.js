/* BassLab: geração original de exercícios, sem dependências externas. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.BassEngine=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const mod=(n,m=12)=>((n%m)+m)%m, random=a=>a[Math.floor(Math.random()*a.length)];
const KEYS=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const SCALE={
  majorPent:{name:'Pentatônica maior',steps:[0,2,4,7,9],degrees:['1','2','3','5','6'],letters:[0,1,2,4,5],minor:false,desc:'Som luminoso. A terça maior define a cor e a sexta cria movimento sem a tensão do quarto e sétimo graus.'},
  minorPent:{name:'Pentatônica menor',steps:[0,3,5,7,10],degrees:['1','♭3','4','5','♭7'],letters:[0,2,3,4,6],minor:true,desc:'Som expressivo e firme. A terça menor e a sétima menor dão personalidade, enquanto a quinta sustenta o groove.'},
  blues:{name:'Blues menor',steps:[0,3,5,6,7,10],degrees:['1','♭3','4','♭5','5','♭7'],letters:[0,2,3,4,4,6],minor:true,desc:'A pentatônica menor ganha a blue note (♭5), usada como passagem para a quinta, não como repouso.'},
  major:{name:'Maior (diatônica)',steps:[0,2,4,5,7,9,11],degrees:['1','2','3','4','5','6','7'],letters:[0,1,2,3,4,5,6],minor:false,desc:'Sete graus. A quarta e a sétima acrescentam tensão e opções de resolução.'},
  minor:{name:'Menor natural',steps:[0,2,3,5,7,8,10],degrees:['1','2','♭3','4','5','♭6','♭7'],letters:[0,1,2,3,4,5,6],minor:true,desc:'Sete graus com terça, sexta e sétima menores. Explore a cor modal e resolva na tônica.'}
};
const LEVELS={easy:{name:'Iniciante',desc:'Semínimas, colcheias e pequenos deslocamentos.',maxJump:7},mid:{name:'Intermediário',desc:'Síncopes, motivos repetidos e articulações.',maxJump:9},hard:{name:'Avançado',desc:'Semicolcheias, variações, ghost notes e legatos.',maxJump:12},pro:{name:'Pro',desc:'Frases densas, deslocamentos rítmicos e mudanças de registro.',maxJump:12}};
const STYLES={melodic:{name:'Melódica',desc:'Contorno ascendente e descendente com resolução.'},groove:{name:'Groove',desc:'Ataques rítmicos, notas repetidas e acentos.'},riff:{name:'Riff',desc:'Motivo recorrente, com pequenas variações.'},gospel:{name:'Gospel / louvor',desc:'Caminhadas, antecipações e repouso harmônico.'},fill:{name:'Virada / fill',desc:'Espaço no começo e maior atividade no fim do compasso.'},walking:{name:'Walking',desc:'Movimento contínuo, orientado pelos acordes.'}};
const TUNINGS={4:[{name:'E',midi:28},{name:'A',midi:33},{name:'D',midi:38},{name:'G',midi:43}],5:[{name:'B',midi:23},{name:'E',midi:28},{name:'A',midi:33},{name:'D',midi:38},{name:'G',midi:43}]};
const NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11}, LETTERS=Object.keys(NAT);
function spelling(key,step,letterShift){const letter=LETTERS[(LETTERS.indexOf(key[0])+letterShift)%7]; const pitch=mod(KEYS.indexOf(key)+step);let delta=mod(pitch-NAT[letter]);if(delta>6)delta-=12;return letter+(delta===0?'':delta>0?'#'.repeat(delta):'b'.repeat(-delta));}
function noteName(midi,key='C',scale='majorPent'){const s=SCALE[scale],step=mod(midi-KEYS.indexOf(key)),i=s.steps.indexOf(step);return i>=0?spelling(key,step,s.letters[i]):(key.includes('b')||key==='F'?['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']:['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])[mod(midi)];}
const showNote=n=>n.replace(/#/g,'♯').replace(/b/g,'♭');
const solfege=n=>({C:'Dó',D:'Ré',E:'Mi',F:'Fá',G:'Sol',A:'Lá',B:'Si'}[n[0]]||n[0])+showNote(n.slice(1));
function info(midi,key,scale){const s=SCALE[scale],i=s.steps.indexOf(mod(midi-KEYS.indexOf(key)));return {name:noteName(midi,key,scale),degree:i<0?'—':s.degrees[i],octave:Math.floor(midi/12)-1};}
const chordMap={major:[{n:'I',r:0,q:'maj'},{n:'ii',r:2,q:'min'},{n:'iii',r:4,q:'min'},{n:'IV',r:5,q:'maj'},{n:'V',r:7,q:'maj'},{n:'vi',r:9,q:'min'},{n:'vii°',r:11,q:'dim'}],minor:[{n:'i',r:0,q:'min'},{n:'ii°',r:2,q:'dim'},{n:'III',r:3,q:'maj'},{n:'iv',r:5,q:'min'},{n:'v',r:7,q:'min'},{n:'VI',r:8,q:'maj'},{n:'VII',r:10,q:'maj'}]};
const PROGS={tonic:{name:'Tônica (1 acorde)',major:[0],minor:[0]},pop:{name:'I–V–vi–IV / i–VI–III–VII',major:[0,4,5,3],minor:[0,5,2,6]},worship:{name:'I–IV–V / i–iv–v',major:[0,3,4,0],minor:[0,3,4,0]},cadence:{name:'ii–V–I / iv–v–i',major:[1,4,0,0],minor:[3,4,0,0]}};
function chords(o){const minor=SCALE[o.scale].minor?'minor':'major', list=chordMap[minor],seq=PROGS[o.progression].name?PROGS[o.progression][minor]:[0];return Array.from({length:o.bars},(_,i)=>{const c=list[seq[i%seq.length]],root=mod(KEYS.indexOf(o.key)+c.r),pitches=[root,mod(root+(c.q==='maj'?4:3)),mod(root+(c.q==='dim'?6:7))];return {...c,root,pitches,label:showNote(spelling(o.key,c.r,list.indexOf(c)))+(c.q==='min'?'m':c.q==='dim'?'°':'')};});}
const rhythms={
 easy:[[4,4,4,4],[4,2,2,4,4],[2,2,4,2,2,4],[4,4,2,2,4],[2,2,2,2,4,4]],
 mid:[[2,2,4,2,2,2,2],[3,1,2,2,4,2,2],[4,2,1,1,2,2,4],[2,4,2,2,2,4],[3,1,3,1,2,2,4]],
 hard:[[2,1,1,2,2,1,1,2,4],[1,1,2,2,1,1,2,2,4],[3,1,1,1,2,2,1,1,4],[2,2,1,1,1,1,2,2,2,2]],
 pro:[[1,1,1,1,2,1,1,2,1,1,2,2],[3,1,1,1,1,1,2,1,1,1,1,2],[2,1,1,1,1,1,1,1,1,2,1,1,2],[1,1,2,1,1,1,1,3,1,1,1,2]]};
const defaults={key:'D',scale:'majorPent',level:'mid',style:'groove',bars:2,bpm:96,strings:4,position:'comfortable',progression:'tonic',articulation:'auto'};
function normalize(o={}){return {...defaults,...o,key:KEYS.includes(o.key)?o.key:defaults.key,scale:SCALE[o.scale]?o.scale:defaults.scale,level:LEVELS[o.level]?o.level:defaults.level,style:STYLES[o.style]?o.style:defaults.style,bars:[1,2,4,8].includes(+o.bars)?+o.bars:defaults.bars,bpm:Math.min(200,Math.max(40,+o.bpm||defaults.bpm)),strings:+o.strings===5?5:4,position:['comfortable','low','high'].includes(o.position)?o.position:defaults.position,progression:PROGS[o.progression]?o.progression:defaults.progression,articulation:['auto','clean','slide','legato','ghost','slap'].includes(o.articulation)?o.articulation:defaults.articulation};}
function range(o){return o.position==='low'?[0,7]:o.position==='high'?[9,17]:[2,10];}
function positions(midi,o,all=false){const [min,max]=all?[0,24]:range(o);return TUNINGS[o.strings].flatMap((str,string)=>{const fret=midi-str.midi;return fret>=min&&fret<=max?[{string,fret}]:[]});}
function candidates(o){const [min,max]=range(o),s=SCALE[o.scale];let set=new Set();for(const str of TUNINGS[o.strings])for(let f=min;f<=max;f++){const midi=str.midi+f;if(s.steps.includes(mod(midi-KEYS.indexOf(o.key))))set.add(midi)}return [...set].sort((a,b)=>a-b);}
function best(choices,score){let max=-Infinity,res=choices[0];for(const c of choices){const n=score(c);if(n>max){max=n;res=c;}}return res;}
function pickPitch(pool,prev,o,chord,tick,last,first,dir){const root=KEYS.indexOf(o.key),level=LEVELS[o.level],center=o.position==='high'?50:42,s=SCALE[o.scale];let candidates=pool.filter(m=>Math.abs(m-prev)<=level.maxJump);if(!candidates.length)candidates=pool;
if(last){const target=chord.pitches.includes(root)?root:chord.root;const rootNotes=pool.filter(m=>mod(m)===target&&Math.abs(m-prev)<=12);const fallback=pool.filter(m=>chord.pitches.includes(mod(m)));return best(rootNotes.length?rootNotes:fallback.length?fallback:pool,m=>-Math.abs(m-prev)+Math.random());}
const chordNotes=candidates.filter(m=>chord.pitches.includes(mod(m))&&mod(m-root)!==6);
if((first||tick%4===0)&&chordNotes.length)candidates=chordNotes;
if(first){const tonic=candidates.filter(m=>mod(m)===chord.root);if(tonic.length)candidates=tonic;}
if(mod(prev-root)===6&&o.scale==='blues'){const next=candidates.filter(m=>[5,7].includes(mod(m-root)));if(next.length)candidates=next;}
return best(candidates,m=>{let d=m-prev;let points=Math.random()*5- Math.abs(d)*.27 - Math.abs(m-center)*.055; if(d*dir>0)points+=1.15; if(d===0)points+=o.style==='groove'||o.style==='riff'?1.4:-2.2; if(o.style==='walking')points+=Math.abs(d)<=5&&d!==0?2:-2; if(o.style==='gospel'&&chord.pitches.includes(mod(m)))points+=.6;if(o.scale==='blues'&&mod(m-root)===6)points-=tick%4===0?5:1.1;return points;});
}
function assignFingerings(events,o){let notes=events.filter(e=>!e.rest);let opts=notes.map(e=>positions(e.midi,o));let costs=[],parents=[];for(let i=0;i<notes.length;i++){costs[i]=[];parents[i]=[];for(let k=0;k<opts[i].length;k++){let p=opts[i][k];if(i===0){costs[i][k]=Math.abs(p.fret-(range(o)[0]+2))*.7+p.string*.02;continue;}let min=Infinity,idx=0;opts[i-1].forEach((q,j)=>{const fret=Math.abs(p.fret-q.fret),string=Math.abs(p.string-q.string);let c=costs[i-1][j]+fret*.63+string*1.2+Math.max(0,fret-4)*2+Math.max(0,string-1)*.5; if((o.articulation==='slide'||o.articulation==='legato')&&p.string===q.string&&fret>0&&fret<=4)c-=1.4;if(c<min){min=c;idx=j;}});costs[i][k]=min;parents[i][k]=idx;}}
let k=costs.at(-1).indexOf(Math.min(...costs.at(-1)));for(let i=notes.length-1;i>=0;i--){Object.assign(notes[i],opts[i][k]);k=parents[i][k];}
}
function generate(options){const o=normalize(options);const pool=candidates(o),scale=SCALE[o.scale],root=KEYS.indexOf(o.key),harmony=chords(o),events=[];let prev=best(pool.filter(m=>mod(m)===root),m=>-Math.abs(m-(o.position==='high'?50:38)));let motif=null;
for(let bar=0;bar<o.bars;bar++){let pattern=o.style==='walking'? [4,4,4,4]:random(rhythms[o.level]);if(o.style==='riff'&&bar===0){const half= o.level==='easy'?random([[4,4],[2,2,4],[4,2,2]]):o.level==='mid'?random([[2,2,3,1],[3,1,2,2],[2,1,1,4]]):random([[1,1,2,1,1,2],[2,1,1,1,1,2],[3,1,1,1,2]]);pattern=[...half,...half];}if(o.style==='riff'&&bar>0&&motif)pattern=motif.map(e=>e.duration);let tick=0,dir=bar%2===0?1:-1,barEvents=[];
pattern.forEach((duration,i)=>{const last=bar===o.bars-1&&i===pattern.length-1,first=tick===0,rest=!last&&!first&&o.style==='fill'&&tick<8&&(i===1||i===2)||(!first&&!last&&['hard','pro'].includes(o.level)&&Math.random()<.06);const e={tick:bar*16+tick,duration,bar,rest:!!rest,tech:'normal'};
if(!e.rest){let m;if(o.style==='riff'&&bar>0&&motif&&motif[i]&&!motif[i].rest&&!last){const target=motif[i].midi+harmony[bar].root-harmony[0].root;const allowed=pool.filter(n=>Math.abs(n-prev)<=LEVELS[o.level].maxJump&&(!first||harmony[bar].pitches.includes(mod(n))));if(allowed.length)m=best(allowed,n=>-Math.abs(n-target)+Math.random()*.15);}
if(m===undefined&&o.style==='riff'&&bar===0&&tick>=8&&!last){const model=barEvents.find(x=>x.tick===tick-8&&!x.rest);if(model)m=model.midi;}if(m===undefined)m=pickPitch(pool,prev,o,harmony[bar],tick,last,first,dir);e.midi=m;Object.assign(e,info(m,o.key,o.scale));prev=m;
}events.push(e);barEvents.push(e);tick+=duration;if(Math.random()<.18)dir*=-1;});if(!motif)motif=barEvents.map(e=>({...e}));}
if(o.articulation==='ghost'&&!events.some((e,i)=>i<events.length-1&&!e.rest&&e.tick%4!==0&&e.duration<=2)){
const k=events.findIndex((e,i)=>!e.rest&&i<events.length-1&&e.duration>=3);if(k>=0){const e=events[k],d=e.duration-2;events.splice(k+1,0,{...e,tick:e.tick+d,duration:2,forcedGhost:true});e.duration=d;}}
assignFingerings(events,o);
let prevNote=null;for(let i=0;i<events.length;i++){const e=events[i];if(e.rest){e.tech='rest';prevNote=null;continue;}const same=prevNote&&prevNote.string===e.string&&prevNote.fret!==e.fret&&Math.abs(e.fret-prevNote.fret)<=5&&prevNote.tech!=='ghost';const weak=e.tick%4!==0;const auto=o.articulation==='auto';let prob=o.level==='easy'?.07:o.level==='mid'?.28:o.level==='hard'?.39:.5;
if(i!==events.length-1&&(e.forcedGhost||weak&&e.duration<=2)&&(o.articulation==='ghost'||(auto&&['hard','pro'].includes(o.level)&&Math.random()<.13))&&i>0){e.tech='ghost';}
else if(same&&(o.articulation==='slide'||(auto&&Math.random()<prob))){e.tech='slide';e.fromMidi=prevNote.midi;e.fromFret=prevNote.fret;}
else if(same&&(o.articulation==='legato'||(auto&&o.level!=='easy'&&Math.random()<prob*.8))){e.tech=e.fret>prevNote.fret?'hammer':'pull';e.fromMidi=prevNote.midi;e.fromFret=prevNote.fret;}
else if(o.articulation==='slap'||(auto&&o.style==='groove'&&o.level==='pro'&&Math.random()<.15)){e.tech=e.string<=1?'slap':'pop';}
prevNote=e;}
const proposed=o.articulation;if(['slide','legato'].includes(proposed)&&!events.some(e=>proposed==='slide'?e.tech==='slide':['hammer','pull'].includes(e.tech))){
for(let i=1;i<events.length;i++){const a=events[i-1],b=events[i];if(a.rest||b.rest||a.midi===b.midi||Math.abs(a.midi-b.midi)>5)continue;const pp=positions(a.midi,o),qq=positions(b.midi,o);let pair;for(const p of pp){const q=qq.find(q=>q.string===p.string);if(q){pair=[p,q];break;}}if(pair){Object.assign(a,pair[0]);Object.assign(b,pair[1]);b.tech=proposed==='slide'?'slide':b.midi>a.midi?'hammer':'pull';b.fromMidi=a.midi;b.fromFret=a.fret;break;}}}
if(['slide','legato'].includes(proposed)&&!events.some(e=>proposed==='slide'?e.tech==='slide':['hammer','pull'].includes(e.tech))){
 for(let i=1;i<events.length-1;i++){const a=events[i-1],b=events[i];if(a.rest||b.rest)continue;
 let possible=[];for(const pos of positions(a.midi,o))for(const m of pool){const q=positions(m,o).find(q=>q.string===pos.string&&q.fret!==pos.fret&&Math.abs(q.fret-pos.fret)<=5);if(q)possible.push({pos,q,m});}
 if(!possible.length)continue;
 const p=best(possible,x=>(harmony[b.bar].pitches.includes(mod(x.m))?2:0)-Math.abs(x.m-b.midi)*.24-Math.abs(x.q.fret-x.pos.fret)*.12);
 Object.assign(a,p.pos);Object.assign(b,p.q,{midi:p.m},info(p.m,o.key,o.scale));b.tech=proposed==='slide'?'slide':b.midi>a.midi?'hammer':'pull';b.fromMidi=a.midi;b.fromFret=a.fret;break;
 }}
const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
return {id,options:o,events,harmony,createdAt:Date.now()};}
function scaleNotes(o){o=normalize(o);return SCALE[o.scale].steps.map((step,i)=>({degree:SCALE[o.scale].degrees[i],name:spelling(o.key,step,SCALE[o.scale].letters[i]),step}));}
function midiHz(m){return 440*Math.pow(2,(m-69)/12);}
function tabText(p){let lines=['BassLab Studio • '+showNote(p.options.key)+' '+SCALE[p.options.scale].name+' • '+p.options.bpm+' BPM',p.harmony.map(c=>c.label).join(' | ')];const tun=TUNINGS[p.options.strings];for(let s=tun.length-1;s>=0;s--){let line=tun[s].name+'|';for(let b=0;b<p.options.bars;b++){for(const e of p.events.filter(e=>e.bar===b)){let token=e.rest?'-':e.string===s?(e.tech==='ghost'?'x':(e.tech==='slide'?'/':e.tech==='hammer'?'h':e.tech==='pull'?'p':'')+e.fret):'-';line+=token.padEnd(4,'-');}line+='|';}lines.push(line);}lines.push('Ritmo (semicolcheias por evento): '+p.events.map(e=>e.duration+(e.rest?' pausa':'')).join(' '));return lines.join('\n');}
return {KEYS,SCALE,LEVELS,STYLES,TUNINGS,PROGS,defaults,normalize,generate,scaleNotes,noteName,showNote,solfege,info,mod,midiHz,positions,chords,tabText,range};
});
