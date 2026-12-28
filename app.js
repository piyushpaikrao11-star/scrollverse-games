const main=$('main'),modal=$('dialog'),header=$('header')
main.addEventListener('input',e=>{
 if(e.target.id==='notes' && active() && !cpu()){
  player().notes=e.target.value
  save('match',match)
 }
})
prefs=loadData('prefs',{sound:true,music:false,names:['Player 1','Computer'],mode:0})
historyLog=loadData('records',[])
let current,botTimer,audioCtx,musicStep=0,tipTimer
const active=()=>view==='play'&&!match.end
const cpu=()=>match.mode===0&&match.turn===1
function tone(kind,music=false){
 if(prefs.mute||!(music?prefs.music:prefs.sound))return
 try{audioCtx??=new AudioContext();audioCtx.resume()
 const notes=music?[110,165,220,247,147,220,165,196][musicStep++%8]:null
 ;(notes?[notes,notes*1.5]:({win:[330,494,659,988],loss:[330,247,165],round:[392,523,784],bad:[165,110],decode:[523,659],survival:[196,294],blackfile:[294,587],tycoon:[740,988],checkmate:[147,98],hit:[87,65]})[kind]||[440]).forEach((hz,i)=>{
 let o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+i*.095
 o.type=music?'sine':'triangle';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(music?.013:.055,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+(music?2.3:kind ? .39 : .11));o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+(music?2.4:.42))
 })}catch{}
}
setInterval(()=>{if(audioCtx&&!document.hidden)tone('',true)},1150)
function tip(s){clearTimeout(tipTimer);$('output').textContent=s;tipTimer=setTimeout(()=>$('output').textContent='',2100)}
function popup(s){modal.innerHTML=btn('×','close','close')+s;modal.showModal()}
const tool=(k,cmd,title)=>btn(icon(k),cmd,'tool',false,title)
function nav(){
 document.body.classList.toggle('record',!!prefs.record&&active())
 document.body.classList.toggle('still',!!prefs.still)
 header.innerHTML=btn('<img src="art/logo.svg" alt=""><span>ScrollVerse<small>Games</small></span>','home','brand')+'<nav>'+['Home','Games','Leaderboard','How to Play','About'].map((x,i)=>btn((i<4?icon(['home','games','cup','book'][i]):'')+x,['home','games','stats','help','about'][i],view===['home','details'][i]?'chosen':'')).join('')+'</nav><div class="tools">'+tool(prefs.mute?'mute':'sound','mute','Toggle all audio')+tool('settings','settings','Settings')+tool('full','full','Full screen')+'</div>'
}
function screen(v,html){
 view=v;nav();document.body.dataset.view=v;main.innerHTML=html;scrollTo(0,0)
}
function home(){
 current=null;document.documentElement.style.setProperty('--a','#f5c971')
 let resume=loadData('match',null),n=historyLog.length
 screen('home','<section class="hero"><div class="lockup"><div class="orn">'+icon('crown')+'</div><h1>ScrollVerse</h1><div class="orn wordmark">Games</div><div class="tag">Human Intelligence <em>vs</em> Artificial Intelligence</div></div></section>'+
 '<section class="hub">'+(resume?btn('Resume '+games[resume.id].name,'resume','primary'):'')+'<h2 class="orn">Choose Your Game</h2><div class="covers">'+order.map(k=>{
 let g=games[k];return btn('<div class="poster" style="background-image:'+picture(k).replaceAll('"',"'")+'"></div><div class="coverText"><h3>'+g.name+'</h3><span>'+g.sub+'</span><strong>'+icon('play')+'Play</strong></div>','open:'+k,'cover '+k)
 }).join('')+'</div><div class="stats">'+[[icon('games'),'Matches',n],[icon('cup'),'Wins',historyLog.filter(x=>x.w===0&&x.names.length>1).length],[icon('star'),'Win rate',Math.round(100*historyLog.filter(x=>x.w===0&&x.names.length>1).length/(historyLog.filter(x=>x.names.length>1).length||1))+'%'],[icon('clock'),'Play time',Math.floor(sum(historyLog.map(x=>x.duration))/60)+' min']].map(([i,l,v])=>'<div>'+i+'<span>'+l+'</span><b>'+v+'</b></div>').join('')+'</div></section>')
}
function theme(k){
 current=k;game=games[k];document.documentElement.style.setProperty('--a',game.color);document.documentElement.style.setProperty('--bg',picture(k))
}
function details(k){
 theme(k);let g=game,mode=prefs.mode
 if(k==='checkmate'&&mode===1)mode=0
 screen('details','<section class="setup panel"><article style="--cover:'+picture(k).replaceAll('"',"'")+'">'+btn(icon('back')+' All games','home')+'<div><small>'+g.sub+'</small><h1>'+g.name+'</h1><p>'+g.desc+'</p>'+btn(icon('book')+' How to play','help')+'</div></article><aside><small>Match setup</small><h2>Configure match</h2><label>Game mode'+select('mode',modes.filter((_,i)=>k!=='checkmate'||i!==1),modes[mode])+'</label><div class="row"><label>Player one<input maxlength="20" id="one"></label><label id="other">Opponent<input maxlength="20" id="two"></label></div><label>'+g.label+select('scenario',g.options,prefs[k]?.scenario)+'</label><div class="row"><label>Difficulty'+select('difficulty',['Easy','Medium','Hard'],prefs[k]?.level||'Medium')+'</label>'+(g.rounds?'<label>Rounds'+select('rounds',g.rounds,prefs[k]?.rounds)+'</label>':'')+'</div><p id="hint"></p>'+btn(icon('play')+' Start match','start','primary wide')+'</aside></section>')
 function change(){
 let i=modes.indexOf($('#mode').value)
 $('#one').value=i===prefs.mode?prefs.names[0]:i===4?'ChatGPT':'Player 1'
 $('#other').hidden=i===1;$('#two').value=i===prefs.mode?prefs.names[1]:['Computer','','Player 2','ChatGPT','Gemini'][i]
 $('#hint').textContent=i>=3?'Manual input • Copy the visible challenge and enter each AI decision here.':g.tip
 }
 $('#mode').onchange=change;change()
}
function start(){
 let mode=modes.indexOf($('#mode').value),names=[$('#one').value.trim()||'Player 1',$('#two').value.trim()||'Opponent']
 if(mode!==1&&names[0]===names[1])return tip('Use distinct competitor names')
 let scenario=$('#scenario').value,level=$('#difficulty').value,rounds=$('#rounds')?.value
 prefs[current]={scenario,level,rounds};Object.assign(prefs,{mode,names});save('prefs',prefs)
 scrollTo(0,0);match={id:current,mode,names:names.slice(0,mode===1?1:2),players:names.slice(0,mode===1?1:2).map(()=>({score:0,log:[]})),diff:$('#difficulty').selectedIndex,scenario:$('#scenario').selectedIndex,rounds:+rounds||1,round:1,turn:0,duration:0,seed:crypto.getRandomValues(new Uint32Array(1))[0]}
 game.init(match,rng(match.seed));ui={};view='play';render();intro()
}
function intro(){
 const el=document.createElement('div');el.className='intro';el.innerHTML='<small>'+game.sub+'</small><h1>'+game.name+'</h1><h3>'+match.names.map(esc).join(' &nbsp; vs &nbsp; ')+'</h3>';main.append(el);setTimeout(()=>el.remove(),1400);tone('round')
}
function scores(m,final=false){
 return '<div class="scores">'+m.players.map((p,i)=>'<div class="'+(i===m.turn&&!final?'turn':'')+'"><span>'+esc(m.names[i])+'</span><b>'+(!final&&game.private&&current!=='tycoon'&&i!==m.turn&&!cpu()?'Private':game.score?.(p,m)??p.score)+'</b></div>').join('')+'</div>'
}
function render(){
 clearTimeout(botTimer);let m=match
 if(m.end)return finish()
 save('match',m);nav()
 document.body.dataset.view='play'
 let overlay=m.pause||m.handoff
 main.innerHTML='<section class="arena '+current+'"><div class="matchbar">'+tool('back','home','Leave match')+'<h2>'+icon(current)+game.name+'</h2><strong>'+(m.handoff?'Private turn':(cpu()?'Computer · ':'')+game.status(m,player()))+'</strong><time></time><div class="tools">'+tool('book','help','Rules')+(!overlay&&!cpu()?btn(icon('copy')+'<span>Copy state</span>','copy'):'')+tool('camera','record','Recording mode')+tool('settings','settings','Settings')+'</div></div>'+
 (overlay?'<div class="interlude panel">'+(m.pause?'<small>Round '+m.round+' complete</small><h1>'+m.pause+'</h1>'+scores(m,true)+btn('Next round','next','primary'):'<small>Private turn</small><h1>'+esc(m.names[m.turn])+'</h1><p>Pass the screen before revealing your decisions.</p>'+btn('Reveal turn','reveal','primary'))+'</div>':scores(m)+'<div class="stage">'+game.draw(m,player())+'</div>')+'</section>'
 clock()
 if(!overlay&&cpu()){$('.stage').inert=true;botTimer=setTimeout(botMove,prefs.still?260:current==='tycoon'?550:current==='survival'?640:1050)}
}
function botMove(){if(modal.open){botTimer=setTimeout(botMove,400);return}run(game.bot(match,player()))}
function run(v){
 let prev=match.turn,m=match,before=m.players.map(p=>p.score),cash=m.players[0].cash;ui.fx=''
 let err=game.act(m,player(),v)
 if(err){tone('bad');return tip(err)}
 if(m.turn!==prev){ui={};scrollTo(0,0);m.handoff=m.mode>1&&game.private&&!m.pause&&!m.end}
 tone(m.pause?'round':ui.fx==='flip'?(player().rows?.at(-1)?.[1]?.includes('2')?'decode':'bad'):ui.fx==='key'?'':ui.fx||current);render()
 if(active()&&!m.handoff&&!m.pause)animateAction(v,before,cash,prev)
}
function animateAction(v,before,cash,prev){
 if(prefs.still||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(current==='checkmate'&&v.includes('-')){
 const {a,b,hit}=match.last,tiles=document.querySelectorAll('.tile')
 const from=tiles[a].getBoundingClientRect(),to=tiles[b].getBoundingClientRect()
 const unit=tiles[hit?a:b].querySelector('.token')
 if(unit){
 const delta='translate('+((from.x-to.x)*(hit?-.36:1))+'px,'+((from.y-to.y)*(hit?-.36:1))+'px)'
 tiles[hit?a:b].style.zIndex=2
 unit.animate((hit?['none',delta,'none']:[delta,'none']).map(transform=>({transform})),{duration:330,easing:'ease-out'})
 }
 }
 if(current==='tycoon'&&match.turn===0){
 document.querySelectorAll('.scores b').forEach((el,i)=>countUp(el,before[i],match.players[i].score));countUp($('.portfolio h2'),cash,player().cash)
 }
 if(current==='survival'&&player().ready&&/^[012]$/.test(v)){
 $('.expedition>p')?.animate([{color:'#85ffc0',transform:'translateX(6px)'},{color:'#c3cde0',transform:'none'}],{duration:900})
 }
 if(prev!==match.turn)return
 let target=current==='decode'?$('.typing')?.children[player().draft.length-1]:current==='blackfile'?$('.paper'):current==='survival'?$('.land h2'):current==='tycoon'?$('.portfolio h2'):null
 target?.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:220})
}
function countUp(el,from,to){
 if(from===to)return
 const start=performance.now()
 function tick(t){
 if(!el?.isConnected)return
 const r=Math.max(0,Math.min(1,(t-start)/460))
 el.textContent=usd(Math.round(from+(to-from)*(1-(1-r)**3)))
 if(r<1)requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
function finish(){
 let m=match,w=m.winner??(m.players.length===1?0:m.players[0].score===m.players[1].score?-1:+(m.players[1].score>m.players[0].score))
 let title=m.mode===1?(game.solo?.(m)??'Challenge complete'):w===-1?'Draw':esc(m.names[w])+' wins'
 let lost=w===1&&m.mode===0||/defeat|failed/i.test(title)
 let row={date:new Date().toLocaleString(),id:current,names:m.names,points:m.players.map(p=>p.score),duration:m.duration,w}
 historyLog.unshift(row);save('records',historyLog);save('match',null)
 screen('result','<div class="sparks '+(lost?'loss':'')+'" aria-hidden="true">'+Array.from({length:38},(_,i)=>'<i style="left:'+((i*47)%100)+'%;animation-delay:-'+(i%10)*.6+'s"></i>').join('')+'</div><section class="panel result '+(lost?'loss':'')+'"><div class="trophy">'+icon(lost?'games':'cup')+'</div><small>'+game.name+' • Final report</small><h1>'+title+'</h1>'+scores(m,true)+'<p>'+game.report(m)+'</p><div class="row">'+btn(icon('play')+' Replay','replay','primary')+btn(icon('copy')+' Copy summary','copy')+btn('Home','home')+'</div><div class="logs">'+m.players.map((p,i)=>'<article><h3>'+esc(m.names[i])+'</h3>'+p.log.map(l=>'<p>'+esc(l)+'</p>').join('')+'</article>').join('')+'</div></section>');tone(lost?'loss':'win')
}
function clock(){if($('time'))$('time').textContent=prefs.timer?Math.floor(match.duration/60)+':'+String(match.duration%60).padStart(2,'0'):''}
setInterval(()=>{if(active()&&!document.hidden&&!modal.open){match.duration++;clock()}},1000)
function help(){
 popup('<h2>How to play</h2><p>Choose a game and configure a match. For external AI, copy the current state into your conversation and enter the response manually. Private screens rely on fair handoffs. Local files are inspectable.</p>'+(current?[current]:order).map(k=>'<details '+(current?'open':'')+'><summary>'+games[k].name+'</summary><p>'+games[k].rules+'</p></details>').join(''))
}
function stats(){
 let rows={}
 for(let x of historyLog)x.names.forEach((name,i)=>{
 let key=JSON.stringify([x.id,name]),r=rows[key]??={name,id:x.id,best:-Infinity,W:0,L:0,D:0,N:0}
 r.best=Math.max(r.best,x.points[i]);r.N++;if(x.names.length===2)r[x.w<0?'D':x.w===i?'W':'L']++
 })
 popup('<h2>Local leaderboard</h2>'+(historyLog.length?order.map(k=>Object.values(rows).filter(r=>r.id===k).sort((a,b)=>b.best-a.best).map((r,i)=>(i?'':'<h3>'+games[k].name+'</h3>')+'<p>'+esc(r.name)+' • Best '+r.best.toLocaleString()+' • '+r.N+' played • '+r.W+'W '+r.L+'L '+r.D+'D</p>').join('')).join('')+'<h2>Match history</h2>'+historyLog.map(r=>'<p>'+esc(r.date)+' • '+games[r.id].name+'<br>'+r.names.map((n,i)=>esc(n)+' '+r.points[i]).join(' vs ')+' • '+(r.w<0?'Draw':r.names.length===1?'Solo':esc(r.names[r.w])+' won')+'</p>').join(''):'<p>Finish a match to record your first score.</p>'))
}
function settings(){
 popup('<h2>Settings</h2>'+Object.entries({mute:'Mute all audio',sound:'Sound effects',music:'Ambient music',timer:'Match timer',still:'Reduced motion',record:'Recording layout'}).map(([k,l])=>'<label class="switch">'+l+'<input type="checkbox" data-pref="'+k+'" '+(prefs[k]?'checked':'')+'></label>').join('')+btn('Reset local data','reset'))
}
modal.onchange=e=>{let k=e.target.dataset.pref;if(k){prefs[k]=e.target.checked;save('prefs',prefs);nav();clock();tone()}}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tip('Use F11 for full screen')}}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 const [cmd,v]=b.dataset.do.split(':')
 if(cmd==='act'){b.blur();if(active()&&!cpu()&&!match.handoff&&!match.pause)run(v);return}
 tone()
 switch(cmd){
 case 'close':modal.close();break
 case 'games':case 'home':
 if(active()){if(!confirm('Abandon this match? Progress will be lost.'))return;clearTimeout(botTimer);save('match',null)}
 home();if(cmd==='games')$('.covers').scrollIntoView({block:'center'});break
 case 'open':details(v);break
 case 'resume':match=loadData('match');if(!match){home();tip('Saved match unavailable');break}theme(match.id);view='play';ui={};if(match.mode>1&&game.private&&!match.pause)match.handoff=true;render();break
 case 'start':if(!loadData('match')||confirm('Replace your saved match?'))start();break
 case 'replay':details(current);start();break
 case 'reveal':match.handoff=false;render();break
 case 'next':match.pause=null;match.round++;game.next(match);ui={};render();intro();break
 case 'settings':settings();break
 case 'mute':prefs.mute=!prefs.mute;save('prefs',prefs);nav();break
 case 'full':full();break
 case 'record':prefs.record=!prefs.record;save('prefs',prefs);nav();if(prefs.record!==!!document.fullscreenElement)full();break
 case 'reset':if(confirm('Erase all ScrollVerse scores, settings and saved progress?')){for(let k of ['match','prefs','records'])save(k,null);location.reload()}break
 case 'stats':stats();break
 case 'help':help();break
 case 'about':popup('<h2>ScrollVerse Games</h2><p>Human Intelligence vs Artificial Intelligence</p><p>Five offline challenges for solo play, local competition and manual AI matches. All cases, markets and survival events are fictional. Records stay in this browser.</p>');break
 case 'copy':{
 let s=view==='result'?$('.result').innerText.replace(/Replay[\s\S]*?Home/,''):game.name+' • '+game.options[match.scenario]+' • '+['Easy','Medium','Hard'][match.diff]+' • '+game.rules+'\nYou are '+match.names[match.turn]+'. Choose one legal action.\n'+game.state(match,player())
 try{await navigator.clipboard.writeText(s);tip('Copied')}catch{popup('<textarea readonly>'+esc(s)+'</textarea>');$('textarea').select()}break}
 }
})
document.addEventListener('error',e=>{
 if(e.target instanceof HTMLImageElement){const el=e.target;el.replaceWith(document.createTextNode(el.alt||el.closest('[title]')?.title||'◇'))}
},true)
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.closest('button')&&e.target.matches(':focus-visible'))return
 if(!active()||modal.open||cpu()||match.handoff||match.pause||current!=='decode'||e.ctrlKey||e.metaKey||e.altKey)return
 if(/^[a-z]$|^Enter$|^Backspace$/i.test(e.key)){e.preventDefault();run(e.key.toUpperCase())}
})
home()
