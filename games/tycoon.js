const assets=[
 ['Technology',38,8,3,'High'],['Real estate',48,6,2,'Low'],['Retail',23,5,2,'Medium'],['Energy',42,7,3,'Medium'],['Logistics',32,6,3,'Low'],['Hospitality',30,7,3,'High']]
const news=['Cloud demand surges','Mortgage rates ease','Retail sales jump','Grid expansion','Port traffic grows','Tourism rebounds','Chip shortage','Vacancy spike','Consumer slowdown','Power surplus','Shipping disruption','Travel restrictions']
const usd=n=>'$'+n.toLocaleString('en-US')
function net(m,p){return p.cash+sum(p.owned.map((n,i)=>n*m.values[i]))}
function market(m){
 let [k,lot]=m.deck[m.round-1],i=k%6,rate=[25,10,15,15,10,25][i]*(k<6?1:-1)*(1+m.diff*.2)
 m.values[i]=Math.round(m.values[i]*(100+rate)/100000)*1000
 m.values[i]=Math.max(m.values[i],5000)
 rate=Math.round(rate*10)/10;m.news=news[k]+' • '+assets[i][0]+' '+(rate>0?'+':'')+rate+'%'
 m.lot=lot;m.min=Math.ceil(m.values[lot]*.6/1000)*1000
 m.players.forEach(p=>p.score=net(m,p))
}
function trades(m,p){
 if(m.round%3===0)return ['pass',...Array.from({length:Math.max(0,1+Math.floor((p.cash-m.min)/1000))},(_,i)=>'bid'+(m.min+i*1000))]
 return ['pass',...assets.flatMap((_,i)=>[...(p.cash>=m.values[i]?['buy'+i]:[]),...(p.owned[i]?['sell'+i]:[])])]
}
games.tycoon={
 name:'Tycoon',sub:'Business & Negotiation',color:'#c698ff',private:true,label:'Market cycle',options:['Mixed market','Growth cycle','Bear market'],rounds:['10','6','15'],
 desc:'Build a portfolio from $100,000. Read the market and outbid your rival in sealed auctions.',tip:'Difficulty increases price swings. All currency is fictional.',
 rules:'One trade per round. Buy or sell one unit at its displayed value, or hold. After trading, every unit pays income less costs. News changes values before decisions. Every third round is a sealed auction for one extra lot. Bid in $1,000 steps from the reserve up to cash, or pass. Highest bid pays its bid, ties cancel. Solo bids at reserve or higher win. Highest cash plus portfolio wins.',
 init(m,r){m.values=assets.map(x=>x[1]*1000);m.players.forEach(p=>Object.assign(p,{cash:100000,owned:assets.map(()=>0),curve:[100000]}));m.deck=Array.from({length:m.rounds},()=>[Math.floor(r()*6)+(r()<[.5,.7,.3][m.scenario]?0:6),Math.floor(r()*6)]);market(m)},
 status:m=>'Round '+m.round+' / '+m.rounds,
 score:p=>usd(p.score),
 act(m,p,v){
 if(v==='offer')v='bid'+$('#offer').value
 if(!trades(m,p).includes(v))return 'Invalid trade or bid'
 p.order=v
 if(m.turn+1<m.players.length){m.turn++;return}
 let bids=m.players.map(x=>+x.order.slice(3)||0)
 m.players.forEach((x,j)=>{
 let o=x.order,i=+o.slice(o.startsWith('sell')?4:3),text='Held cash'
 if(o.startsWith('bid')){
 let won=i>(bids[1-j]||0);text=(won?'Won ':'Missed ')+assets[m.lot][0]+' at '+usd(i)
 if(won){x.owned[m.lot]++;x.cash-=i}
 }else if(o!=='pass'){
 let dir=o.startsWith('buy')?1:-1;x.cash-=dir*m.values[i];x.owned[i]+=dir;text=(dir>0?'Bought ':'Sold ')+assets[i][0]
 }
 let gain=sum(x.owned.map((n,k)=>n*(assets[k][2]-assets[k][3])*1000))
 x.cash+=gain;x.score=net(m,x);x.curve.push(x.score);x.log.push('R'+m.round+' • '+text+' • +'+usd(gain)+' • '+usd(x.score));delete x.order
 })
 if(m.round===m.rounds)m.end=true
 else{m.turn=0;m.round++;market(m)}
 },
 bot(m,p){
 let gain=i=>(assets[i][2]-assets[i][3])*1000
 if(m.round%3===0){let bid=Math.floor(Math.min(p.cash,m.values[m.lot]*.85+gain(m.lot)*.35)/1000)*1000;return bid>=m.min?'bid'+bid:'pass'}
 let score=v=>gain(+v.slice(3))/m.values[+v.slice(3)]
 return trades(m,p).filter(v=>v.startsWith('buy')).sort((a,b)=>score(b)-score(a))[0]||'pass'
 },
 draw(m,p){
 let auction=m.round%3===0,legal=trades(m,p),max=Math.max(...p.curve,p.score)*1.1
 return '<div class="market"><div class="portfolio panel"><div><small>Cash available</small><h2>'+usd(p.cash)+'</h2></div><div><small>Portfolio</small><h2>'+usd(p.score-p.cash)+'</h2></div><div class="chart">'+[...p.curve,p.score].map(v=>'<i title="'+usd(v)+'" style="height:'+v/max*100+'%"></i>').join('')+'</div></div><div class="spread"><h3>'+esc(m.news)+'</h3>'+action(auction?'Pass':'Hold cash','pass')+'</div>'+(auction?'<div class="panel auction"><img src="art/i'+(10+m.lot)+'.jpg"><div><small>Sealed auction</small><h2>'+assets[m.lot][0]+'</h2>Value '+usd(m.values[m.lot])+' · Net income '+usd(1000*(assets[m.lot][2]-assets[m.lot][3]))+'<label>Reserve '+usd(m.min)+' • $1,000 increments<input type="number" min="'+m.min+'" step="1000" max="'+p.cash+'" id="offer" value="'+m.min+'"></label>'+action('Seal bid','offer','primary',p.cash<m.min)+'</div></div>':'<div class="assets">'+assets.map(([name,,inc,cost,risk],i)=>'<div class="panel asset"><img src="art/i'+(10+i)+'.jpg"><h3>'+name+'</h3><strong>'+usd(m.values[i])+'</strong> · '+risk+' risk<p>Income $'+inc+'k · Costs $'+cost+'k</p><div class="row">'+action('Buy','buy'+i,'',!legal.includes('buy'+i))+action('Sell · '+p.owned[i],'sell'+i,'',!p.owned[i])+'</div></div>').join('')+'</div>')+'<p>'+ (esc(p.log.at(-1)||'')||'Income settles after each trade.')+'</p></div>'
 },
 state:(m,p)=>'Round '+m.round+'/'+m.rounds+' '+m.news+' cash '+p.cash+' net '+p.score+' '+assets.map(([l,,a,b,r],i)=>i+' '+l+' value '+m.values[i]+' income '+a+'k costs '+b+'k risk '+r+' owned '+p.owned[i]).join('; ')+' '+(m.round%3?'Legal '+trades(m,p).join(', '):'Auction '+assets[m.lot][0]+' reserve '+m.min+' or pass'),
 report:m=>m.players.map((p,i)=>esc(m.names[i])+' • Cash '+usd(p.cash)+' • Assets '+usd(p.score-p.cash)+'<br>'+p.owned.map((n,j)=>n?assets[j][0]+' ×'+n:'').filter(Boolean).join(' · ')).join('<br>')
}
