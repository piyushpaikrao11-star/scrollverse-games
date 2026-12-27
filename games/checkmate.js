const classes=[['Infantry',8,2,4,1,1],['Cavalry',9,3,4,1,1],['Archer',6,2,3,3,0],['Guardian',12,1,4,1,2],['Commander',10,2,5,1,1]]
const cell=i=>'ABCDEFGH'[i%8]+(1+Math.floor(i/8)),hq=[59,4],dist=(i,j)=>Math.abs(i%8-j%8)+Math.abs((i>>3)-(j>>3))
const terrain=['Plain','Forest','Hill','Water','HQ']
function damage(m,u,t){return Math.max(1,classes[u.k][3]+Number(m.tiles[u.at]===2)-classes[t.k][5]-Number(m.tiles[t.at]===1))}
function moves(m,u){
 if(!u||u.team!==m.turn)return []
 let open=[u.at],next=[u.at]
 for(let n=0;n<classes[u.k][2];n++){
 next=next.flatMap(i=>[i-8,i-1,i+1,i+8].filter(j=>{
 if(j<0||j>63||dist(i,j)!==1||open.includes(j)||m.tiles[j]===3||m.units.some(x=>x.at===j))return false
 open.push(j);return true
 }))
 }
 return [...open.slice(1),...m.units.filter(x=>x.team!==u.team&&dist(x.at,u.at)<=classes[u.k][4]).map(x=>x.at)]
}
function tactical(m){return m.units.flatMap(u=>moves(m,u).map(j=>[u,j,m.units.find(x=>x.at===j)]))}
const unitInfo=u=>classes[u.k][0]+' · '+u.hp+' HP'
games.checkmate={
 name:'Checkmate',sub:'Strategic Warfare',color:'#ffd178',label:'Battlefield',options:['Twin rivers','High pass'],
 desc:'Lead five units across contested ground. Protect your commander and seize the opposing headquarters.',tip:'Two armies required. Difficulty changes computer tactics only.',
 rules:'Blue opens at D8, red at E1. One move OR attack per turn. Select a unit then a blue destination or red target. Distances count horizontal and vertical steps. Water and units block movement. Attacks ignore intervening terrain and units. Damage = attack minus defence, minimum 1. Forest adds one defence, hill adds one attack. Enter enemy HQ or eliminate their commander to win immediately. After 60 turns compare remaining HP, equal HP draws. Unit stats in HP / move / attack / range / defence order. '+classes.map(([k,...s])=>k+' '+s.join('/')).join(' • '),
 init(m){
 m.tiles=Array(64).fill(0);m.units=[]
 let layout=m.scenario?[[10,16,29,30],[12,20,26,31],[18,19,24]]:[[9,14,20,25],[13,17,28],[18,26,29]]
 layout.forEach((a,i)=>a.forEach(j=>m.tiles[j]=m.tiles[63-j]=i+1))
 for(let t=0;t<2;t++){
 m.tiles[hq[t]]=4;[51,49,53,60,59].forEach((j,k)=>m.units.push({team:t,k,hp:classes[k][1],at:t?63-j:j}));m.players[t].score=sum(classes.map(x=>x[1]))
 }
 },
 status:m=>'Turn '+m.round+' / 60 · '+(m.turn?'Red':'Blue'),score:p=>p.score+' HP',
 act(m,p,v){
 if(v.startsWith('s')){let u=m.units.find(x=>x.at===+v.slice(1));if(!u||u.team!==m.turn)return 'Select your unit';ui.selected=u.at;return}
 let [a,b]=v.split('-').map(Number),u=m.units.find(x=>x.at===a),t=m.units.find(x=>x.at===b)
 if(!moves(m,u).includes(b))return 'Illegal action'
 let l=m.round+' · '+classes[u.k][0]+' '+cell(a)
 if(t){let d=damage(m,u,t);t.hp-=d;l+=' hits '+cell(b)+' −'+d;ui.fx='hit'
 if(t.hp<=0){m.units=m.units.filter(x=>x!==t);l+=' eliminated';if(t.k===4)m.reason='Commander defeated'}
 }else{u.at=b;l+=' → '+cell(b);if(b===hq[1-m.turn])m.reason='Headquarters captured'}
 m.last={a,b,hit:!!t};p.log.push(l);m.players.forEach((x,i)=>x.score=sum(m.units.filter(u=>u.team===i).map(u=>u.hp)))
 if(m.reason){m.end=true;m.winner=m.turn}
 else if(m.round>=60){m.end=true;m.reason='Turn limit • remaining health'}
 else{m.turn=1-m.turn;m.round++;delete ui.selected}
 },
 bot(m){
 let r=rng(m.seed+m.round),goal=hq[1-m.turn]
 return tactical(m).map(([u,j,t])=>{
 let s=r()*[12,3,1][m.diff]
 if(t){let d=damage(m,u,t);s+=10+d*2+(t.k===4?10:0)+(d>=t.hp?t.k===4?1000:18:0)}
 else{
 let danger=m.units.some(x=>x.team!==m.turn&&dist(j,x.at)<=classes[x.k][4])
 s+=j===goal?1000:3*(dist(u.at,goal)-dist(j,goal))+(m.tiles[j]?1:0)-(danger?m.diff:0)-(u.k===4?4:0)
 if(m.diff===2&&j===hq[m.turn]&&danger)s+=20
 }
 return [s,u.at+'-'+j]
 }).sort((a,b)=>b[0]-a[0])[0][1]
 },
 draw(m){
 let u=m.units.find(x=>x.at===ui.selected),legal=moves(m,u),h=m.last,log=m.players.flatMap(p=>p.log).sort((a,b)=>parseInt(b)-parseInt(a))
 return '<div class="tactics"><div class="board">'+m.tiles.map((x,i)=>{
 let t=m.units.find(z=>z.at===i),ok=legal.includes(i),own=t?.team===m.turn
 return action('<small>'+cell(i)+'</small>'+(x===4?'<em>HQ</em>':'')+(t?'<div class="token team'+t.team+'"><img src="art/i'+t.k+'.jpg"><b>'+t.hp+'</b></div>':''),own?'s'+i:ui.selected+'-'+i,'tile land'+x+' '+(ok?t?'target':'possible':u?.at===i?'focus':'')+(h?.b===i?(h.hit?' struck':' moved'):''),!own&&!ok,cell(i)+' '+terrain[x]+(t?' '+unitInfo(t):'')+(ok&&t?' Damage '+damage(m,u,t):''))
 }).join('')+'</div><aside class="panel"><small>'+this.options[m.scenario]+'</small><h2>'+(u?classes[u.k][0]:'Select a unit')+'</h2><p>'+(u?unitInfo(u)+' • '+terrain[m.tiles[u.at]]+'<br>Move '+classes[u.k][2]+' · Attack '+classes[u.k][3]+' · Range '+classes[u.k][4]+' · Def '+classes[u.k][5]:'Choose a '+(m.turn?'red':'blue')+' unit. Move to a blue marker or strike a red target.')+'</p><div class="row">'+m.units.filter(x=>x.team===m.turn).map(t=>action('<img src="art/i'+t.k+'.jpg">','s'+t.at,'mini',false,unitInfo(t))).join('')+'</div><p>Forest +1 defence · Hill +1 attack<br>Capture '+cell(hq[1-m.turn])+' or defeat the commander.</p><small>Turn history</small>'+log.slice(0,5).map(x=>'<p>'+x+'</p>').join('')+'</aside></div>'
 },
 state:m=>'Turn '+m.round+' '+(m.turn?'Red':'Blue')+' • '+m.tiles.map((x,i)=>x?cell(i)+terrain[x]:'').filter(Boolean).join(' ')+' '+m.units.map(u=>(u.team?'Red ':'Blue ')+cell(u.at)+' '+unitInfo(u)).join(', ')+' Legal actions '+tactical(m).map(([u,j,t])=>cell(u.at)+(t?' hits ':' to ')+cell(j)).join(', '),
 report:m=>m.reason
}
