const pool={
Nature:'rain wind snow rock sand leaf tree lake wave moon mist dawn star dune hill cave river ocean cloud stone storm beach grass frost flame plant night earth maple coral field creek flower forest island valley desert sunset winter spring summit stream breeze meadow branch planet canyon garden',
Animals:'bear wolf lion deer frog goat swan seal duck crab fish mole hare toad hawk dove tiger whale shark horse mouse snake zebra camel koala eagle otter raven sheep panda goose snail rabbit turtle monkey parrot lizard spider donkey beaver salmon falcon badger jaguar weasel turkey oyster beetle',
Objects:'book flag lamp desk ring ball drum bell coin door bowl fork boot mask kite tent clock chair table phone brush glass knife plate shelf watch piano bread wheel train spoon crown pencil bottle guitar window camera mirror rocket basket hammer ladder bridge ticket pillow candle button wallet',
Food:'cake milk pear corn rice lime plum salt bean soup meat tuna mint herb beef oats apple peach grape melon mango lemon honey cream pasta toast onion pizza olive berry steak salad cheese carrot banana cherry orange cookie almond garlic pepper tomato butter potato coffee walnut muffin cereal'
}
for(let k in pool){pool[k]=pool[k].toUpperCase().split(' ');pool[k].forEach(w=>dictionary.add(w))}
function feedback(answer,word){
 let rest=[...answer],out=rest.map((c,i)=>c===word[i]?(rest[i]=null,2):0)
 return out.map((n,i)=>{let j=rest.indexOf(word[i]);if(n||j<0)return n;rest[j]=null;return 1}).join('')
}
function suggest({category,len,diff},{rows,hints}){
 let a=(diff===2?pool[category]:Object.values(pool).flat()).filter(w=>w.length===len&&rows.every(([g,c])=>feedback(w,g)===c)&&hints.every(([i,c])=>w[i]===c))
 const rank=w=>new Set(w).size+[...w].filter(c=>'ETAOIN'.includes(c)).length*.2
 return diff?a.sort((x,y)=>rank(y)-rank(x))[0]:a[0]
}
games.decode={
 name:'Decode',sub:'Word Intelligence',color:'#54baff',private:true,
 desc:'Crack a hidden word before your rival. Every letter leaves a clue.',label:'Category',options:['Mixed',...Object.keys(pool)],rounds:['1','3','5'],tip:'Easy, medium and hard use 4, 5 and 6 letters respectively.',
 rules:'Guess a dictionary word in six attempts. Green = exact (2), gold = misplaced (1), slate = absent or extra (0). Exact letters count first. Reveal up to two positions. Solve for 100 minus 10 per earlier guess and 15 per hint. Failure earns zero. Both sides play the same word privately. Highest total wins.',
 init(m,r){m.len=4+m.diff;let cats=Object.keys(pool);m.deck=shuffle(cats.filter((c,i)=>!m.scenario||i===m.scenario-1).flatMap(c=>pool[c].filter(w=>w.length===m.len).map(w=>[c,w])),r);this.next(m)},
 next(m){[m.category,m.answer]=m.deck[m.round-1];m.turn=0;m.players.forEach(p=>Object.assign(p,{rows:[],hints:[],draft:''}))},
 status:m=>'Round '+m.round+' / '+m.rounds,
 bot:suggest,
 act(m,p,v){
 if(v==='BACKSPACE'){p.draft=p.draft.slice(0,-1);ui.fx='key';return}
 if(/^[A-Z]$/.test(v)){if(p.draft.length<m.len)p.draft+=v;ui.fx='key';return}
 if(v==='hint'){
 let i=[...m.answer].findIndex((_,i)=>!p.hints.some(([j])=>i===j)&&!p.rows.some(([,f])=>f[i]==='2'))
 if(i<0||p.hints.length>=2)return 'No more hints'
 p.hints.push([i,m.answer[i]]);return
 }
 let w=v==='ENTER'?p.draft:v
 if(w.length!==m.len||!dictionary.has(w))return 'Enter a valid '+m.len+'-letter word'
 if(p.rows.some(([g])=>g===w))return 'Already tried'
 p.rows.push([w,feedback(m.answer,w)]);p.draft='';ui.fx='flip'
 if(w===m.answer||p.rows.length===6){
 let pts=w===m.answer?100-10*(p.rows.length-1)-15*p.hints.length:0
 p.score+=pts;p.log.push(m.answer+' • '+p.rows.map(x=>x[0]).join(' → ')+' • '+p.hints.length+' hints • +'+pts)
 if(m.turn+1<m.players.length)m.turn++
 else if(m.round===m.rounds)m.end=true
 else m.pause=m.answer
 }
 },
 draw(m,p){
 let keys={},n=p.rows.length
 return '<div class="wordboard panel"><div class="spread"><h3>'+m.category+' · '+m.len+' letters</h3>'+action(icon('star')+' Hint −15','hint','',p.hints.length>=2)+'</div><div class="letters">'+Array.from({length:6},(_,i)=>{
 let [word,c]=p.rows[i]||[i===n?p.draft:'','']
 return '<div class="'+(i===n?'typing':i===n-1&&ui.fx==='flip'?'flip':'')+'">'+Array.from({length:m.len},(_,j)=>{
 if(c)keys[word[j]]=Math.max(keys[word[j]]??-1,+c[j])
 return '<b class="f'+c[j]+'" style="--j:'+j+'">'+(word[j]||(i===n?p.hints.find(h=>h[0]===j)?.[1]?.toLowerCase()||'':''))+'</b>'
 }).join('')+'</div>'}).join('')+'</div><div class="legend"><span>Exact</span><span>Misplaced</span><span>Absent</span> • '+(6-n)+' attempts left</div><div class="keys">'+['QWERTYUIOP','ASDFGHJKL','!ZXCVBNM<'].map(row=>'<div>'+[...row].map(c=>action(c==='!'?'Enter':c==='<'?'⌫':c,c==='!'?'ENTER':c==='<'?'BACKSPACE':c,'f'+keys[c])).join('')+'</div>').join('')+'</div></div>'
 },
 state:(m,p)=>'Round '+m.round+'/'+m.rounds+' • '+m.category+' '+m.len+' letters. '+(6-p.rows.length)+' guesses left. Guesses '+JSON.stringify(p.rows)+' Hints (zero based) '+JSON.stringify(p.hints)+(p.hints.length===2?'. Submit a word.':'. Submit a word or request a hint.'),
 report:m=>'Final word • '+m.answer+' &nbsp; / &nbsp; '+m.rounds*100+' points possible',solo:m=>player().score?'Code broken':'Decode failed'
}
