const fs=require('fs'),assert=require('assert').strict
let source=['core','words','storage',...fs.readdirSync('games').map(x=>'games/'+x.slice(0,-3))].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')
eval(source+';\n('+suite.toString()+')()')
function suite(){
console.log(dictionary.size,Object.values(pool).flat().length)
assert.equal(feedback('APPLE','ALLEY'),'21010')
assert.equal(feedback('LEVEL','LLLLE'),'21001')
let count=0
function init(k,scenario=0,diff=1,mode=0,seed=55){
 game=games[k];ui={}
 let m=match={id:k,mode,names:mode===1?['A']:['A','B'],duration:0,scenario,diff,seed,round:1,rounds:k==='decode'?5:k==='tycoon'?10:1,turn:0,players:Array.from({length:mode===1?1:2},()=>({score:0,log:[]}))}
 game.init(m,rng(seed));return m
}
for(let k of order)for(let s=0;s<games[k].options.length;s++)for(let d=0;d<3;d++)for(let mode=0;mode<5;mode++){
 if(k==='checkmate'&&mode===1)continue
 let m=init(k,s,d,mode,1+mode*93+d*8+s),n=0
 while(!m.end){
 if(m.pause){m.pause=null;m.round++;game.next(m)}
 assert.ok(validMatch(JSON.parse(JSON.stringify(m))),k+' save invalid');let p=player(),v=game.bot(m,p)
 assert.ok(game.state(m,p));assert.ok(game.draw(m,p))
 assert.equal(game.act(m,p,v),undefined,k+' '+v)
 if(k==='tycoon')assert.ok(p.cash>=0)
 if(k==='blackfile'&&m.end)assert.equal(p.score,100)
 assert.ok(++n<250,k)
 }
 assert.ok(m.players.every(p=>Number.isFinite(p.score)))
 if(game.private&&m.players.length===2)assert.equal(m.players[0].score,m.players[1].score)
 count++
}
let m=init('decode'),p=player()
assert.ok(game.act(m,p,'ZZZZZ'));assert.equal(p.rows.length,0)
game.act(m,p,'hint');game.act(m,p,m.answer);assert.equal(p.score,85)
m=init('checkmate');assert.ok(game.act(m,player(),'49-4'));assert.ok(game.act(m,player(),'49-51'));assert.ok(!moves(m,m.units[1]).includes(18))
m.units[2].at=28;assert.ok(moves(m,m.units[2]).includes(4));m.units[2].at=36;assert.ok(!moves(m,m.units[2]).includes(4))
m.units[2].at=28;m.units.at(-1).hp=1;game.act(m,player(),'28-4');assert.equal(m.winner,0)
m=init('survival');p=player();game.act(m,p,'go');p.v=[10,0,0,0];game.act(m,p,'1');assert.equal(p.v[0],0)
m=init('tycoon');m.round=3;assert.ok(game.act(m,player(),'bid100001'));assert.ok(game.act(m,player(),'bid10001'));let v='bid'+m.min;game.act(m,player(),v);game.act(m,player(),v);assert.equal(m.players[0].cash,100000);player().cash=0;assert.ok(game.act(m,player(),'buy1'))
m=init('checkmate');m.units=m.units.filter(u=>u.team===0||u.k!==4);m.units[0].at=12;game.act(m,player(),'12-4');assert.equal(m.reason,'Headquarters captured')
m=init('checkmate');m.round=60;game.act(m,player(),'49-41');assert.ok(m.end);assert.equal(m.players[0].score,m.players[1].score)
for(let i=0;i<3;i++){
 m=init('blackfile',i);let [sus,motive,proof]=cases[i].answer
 assert.ok(game.act(m,player(),'file-'+[sus,motive,proof].join('-')))
 game.act(m,player(),'e'+proof);game.act(m,player(),'file-'+[sus,motive,proof].join('-'))
 game.act(m,player(),'e8');game.act(m,player(),'e'+proof);game.act(m,player(),'file-'+[sus,motive,proof].join('-'))
 assert.equal(m.winner,0)
}
m=init('tycoon');m.round=3;game.act(m,player(),'bid'+(m.min+1000));game.act(m,player(),'bid'+m.min);assert.equal(sum(m.players[0].owned),1);assert.equal(sum(m.players[1].owned),0)
m=init('decode');let attempt=Object.values(pool).flat().filter(w=>w.length===5&&w!==m.answer)
for(let i=0;i<6;i++)game.act(m,player(),attempt[i])
assert.equal(m.players[0].score,0);assert.equal(m.turn,1);assert.equal(player().rows.length,0)
assert.equal(count,234);assert.equal(dictionary.size,40599);assert.equal(validMatch({...m,id:'unknown'}),false);console.log(count+' complete simulated matches plus edge cases passed')}

