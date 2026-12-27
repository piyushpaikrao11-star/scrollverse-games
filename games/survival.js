const gear=['Medical kit','Canteen','Rations','Shelter','Compass'],prices=[25,15,15,35,25],vitals=['Health','Water','Food','Energy']
const events=[
['Sirens at the clinic','Flooded subway','Silent pharmacy','Barricade breach','Rooftop signal','Quarantine gate','Dark supermarket','Stalled convoy','Evacuation tunnel','Crowded stairwell','Hospital blackout','School refuge'],
['Tide pool','Reef crossing','Medicinal grove','Tropical squall','High ridge','Rockslide','Fruit trees','Washed-up crates','Hidden lagoon','Rising tide','Stinging coral','Drifting raft'],
['Frozen spring','Ice crossing','Ranger station','Whiteout','Radio tower','Cornice collapse','Fishing hut','Supply sled','Glacier pass','Night frost','Broken stove','Trapper cabin']]
const choices=[
 ['Collect water',0,44,0,-16],['Take a shortcut',-15,0,0,24],['Search for medicine',24,0,0,-20],['Reinforce camp',0,0,-10,-8],['Scout a supply route',0,19,18,-23],['Push through',-17,0,18,7],
 ['Gather food',0,-7,46,-12],['Haul supplies',-8,23,23,-14],['Follow the trail',0,30,0,-12],['Wait under cover',-10,-6,0,28],['Salvage materials',-12,0,30,0],['Stay overnight',8,0,-12,32]]
const scenarioActions=[
 ['Drain a rooftop tank','Cross the metro','Recover antibiotics','Secure the entrance','Trace the signal','Run the checkpoint','Raid the aisles','Unload the trucks','Check the service pipes','Climb past the crowd','Recover meal trays','Sleep in the gym'],
 ['Boil collected rain','Cross the reef','Collect healing leaves','Anchor the tarp','Look for smoke','Climb to the palms','Harvest fruit','Open the crates','Find fresh water','Move camp uphill','Gather shellfish','Sleep on the raft'],
 ['Melt spring ice','Cross the ice','Check the first aid box','Seal the windows','Follow radio cables','Dig through snow','Check the catch','Recover the sled','Locate a stream','Tend the fire','Cook the last stew','Sleep by the hearth']]
function drain(m){return [0,9+(m.scenario===1?4:0)+m.diff,8+(m.scenario===2?4:0)+m.diff,7+(m.scenario===0?4:0)+m.diff]}
function delta(a){return a.map((n,i)=>n?(n>0?'+':'')+n+' '+vitals[i]:'').filter(Boolean).join(' · ')}
function options72(m,p){
 let e=m.deck[p.step],a=choices[e].slice(),b=['Rest',0,0,0,24]
 a[0]=scenarioActions[m.scenario][e];if(m.scenario===0&&[2,6,7].includes(e))a[1]-=8;if(m.scenario===1&&[0,4,8].includes(e))a[2]+=12;if(m.scenario===2&&[3,9,11].includes(e))a[1]+=p.bag[3]?10:-10;
 if([1,4,8].includes(e)&&p.bag[4]){a[1]=8;a[4]+=15}
 if([3,5,9].includes(e)&&!p.bag[3]){b[1]=-22;a[1]-=6}
 if([3,5,9].includes(e)&&p.bag[3]){b[1]=6;a[1]+=12}
 return [a,b,['Forage',-6,18,17,-8]].map(([name,...d])=>[name,d.map((n,i)=>n-drain(m)[i])])
}
function outcome(p,d){
 let a=p.v.map((n,i)=>clamp(n+d[i]))
 a[0]=clamp(a[0]-a.slice(1).filter(n=>!n).length*16)
 return a
}
function survivalValue(p){return p.step*100000+p.v[0]*500+sum(p.v.slice(1))+sum(p.bag.slice(0,3))*10}
games.survival={
 name:'The Last 72',sub:'Survival Simulator',private:true,color:'#6ee5a1',label:'Scenario',options:['Zombie outbreak','Deserted island','Extreme winter'],
 desc:'Pack for three days beyond rescue. Every six hours, decide what you can afford to lose.',
 tip:'Higher difficulty raises consumption. Both players face the same sequence.',
 rules:'Spend up to 100 credits before departure. Each action advances six hours. Displayed changes include consumption. Use consumables before acting for +35 each. Shelter protects rest in hazards and a compass improves route events. Each empty need costs 16 health after each action. Zero health ends a run. Rank by hours, then health, then total other bars plus 10 per unused consumable. Fictional simulation.',
 init(m,r){m.deck=shuffle([...events[0].keys()],r);m.players.forEach(p=>Object.assign(p,{bag:[0,0,0,0,0],cash:100,v:[100,75,75,80],step:0}))},
 score:p=>p.step*6+' h · '+p.v[0]+' HP',status:(m,p)=>p.ready?'Hour '+p.step*6+' / 72':'Base camp',
 act(m,p,v){
 let i=+v.slice(1)
 if(!p.ready){
 if(v==='go'){p.ready=true;p.log.push('Pack • '+gear.map((g,j)=>p.bag[j]?g+' ×'+p.bag[j]:'').filter(Boolean).join(', '));return}
 if(v==='reset'){p.bag.fill(0);p.cash=100;return}
 if(v[0]!=='b'||!(i in gear)||prices[i]>p.cash||(i>2&&p.bag[i]))return 'Unavailable'
 p.cash-=prices[i];p.bag[i]++;return
 }
 if(v[0]==='u'){
 if(i>2||!p.bag[i]||p.v[i]===100)return 'Cannot use this item'
 p.bag[i]--;p.v[i]=clamp(p.v[i]+35);p.log.push('Used '+gear[i]);return
 }
 let opt=options72(m,p)[+v];if(!opt)return 'Choose an event action'
 let old=p.v;p.v=outcome(p,opt[1]);p.log.push((p.step+1)*6+'h • '+events[m.scenario][m.deck[p.step]]+' / '+opt[0]+' • '+delta(p.v.map((n,i)=>n-old[i])))
 p.step++
 if(!p.v[0]||p.step===12){
 p.score=survivalValue(p)
 if(m.turn+1<m.players.length)m.turn++;else m.end=true
 }
 },
 bot(m,p){
 if(!p.ready){let i=[3,4,1,2].find(i=>!p.bag[i]&&prices[i]<=p.cash);return i==null?'go':'b'+i}
 let i=p.v.findIndex((n,i)=>i<3&&n<=45&&p.bag[i]);if(i>=0)return 'u'+i
 let score=([,d])=>sum(outcome(p,d).map((x,i)=>i?Math.sqrt(x)*6:x*2))
 return String(options72(m,p).map((x,i)=>[score(x),i]).sort((a,b)=>b[0]-a[0])[0][1])
 },
 draw(m,p){
 let pack=gear.map((g,i)=>action('<img src="art/i'+(5+i)+'.jpg"><b>'+g+'</b><span>'+(p.ready?(i>2?p.bag[i]?'Equipped':'Absent':'Use • '+p.bag[i]):prices[i]+' cr · ×'+p.bag[i])+'</span>',(p.ready?'u':'b')+i,'item',p.ready?i>=3||!p.bag[i]||p.v[i]===100:p.cash<prices[i]||i>2&&p.bag[i])).join('')
 return '<div class="panel expedition"><div class="land" style="background-image:linear-gradient('+['#ff9c4310','#07092719','#93274140','#0d194199'][p.step%4]+',#050c16),'+picture('scene'+m.scenario).replaceAll('"',"'")+'"><small>'+this.options[m.scenario]+' · '+(p.ready?'Day '+(1+Math.floor(p.step/4))+' · '+['Dawn','Noon','Dusk','Night'][p.step%4]:'Loadout')+'</small><h2>'+(p.ready?events[m.scenario][m.deck[p.step]]:p.cash+' credits left')+'</h2></div>'+(p.ready?'<div class="vitals">'+vitals.map((k,i)=>bar(k,p.v[i],['#ff7379','#55caff','#f8b552','#75ecac'][i])).join('')+'</div><div class="choices">'+options72(m,p).map(([l,d],i)=>action('<b>'+l+'</b><span>'+delta(d)+'</span>',i)).join('')+'</div><p>' +esc(p.log.at(-1))+'</p>':'<p>Pack supplies for 72 hours. Consumables restore 35. Shelter protects camp and a compass improves routes.</p>')+'<div class="pack">'+pack+'</div>'+(!p.ready?'<div class="row">'+action('Clear pack','reset')+action('Begin expedition','go','primary')+'</div>':'')+'</div>'
 },
 state:(m,p)=>games.survival.options[m.scenario]+' '+p.step*6+'h '+JSON.stringify(Object.fromEntries(vitals.map((k,i)=>[k,p.v[i]])))+' Pack '+gear.map((x,i)=>x+' ×'+p.bag[i]).join(', ')+(p.ready?' '+events[m.scenario][m.deck[p.step]]+' '+options72(m,p).map(([l,d])=>l+' '+delta(d)).join(' / '):' Credits '+p.cash+' Prices '+prices+' in pack order. Buy, reset or depart. One shelter and compass maximum.'),
 report:m=>m.players.map((p,i)=>esc(m.names[i])+' • '+(p.v[0]?'Survived':'Lost')+' • '+(survivalValue(p)%500)+' reserves').join('<br>'),solo:m=>player().v[0]?'Survived 72 hours':'Defeat'
}
