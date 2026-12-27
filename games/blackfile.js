const cases=[
{title:'The Midnight Heist',brief:'At the Meridian Museum the North Star diamond vanished during a twelve-minute gala blackout. Only four staff remained inside. The sealed gallery has one door.',time:'23:54 Lights out / 00:01 Case opens / 00:06 Power returns',
people:['Iris Vale|Curator|I was in the west wing with a donor.','Jon Reed|Guard|I stayed at the north gate.','Mara West|Director|I was on the gala stage.','Dev Rao|Technician|I was alone in the fuse room.'],
motives:['Repay a private loan','Collect insurance','Hide a replica'],answer:[3,0,1],
clues:[
['Donor interview','The donor confirms Iris stayed until the lights returned.',0],
['Gallery recording','Battery camera shows Dev alone opening the case at 00:01 and pocketing the diamond.',3,3],
['Creditor messages','Dev promised his lender the North Star tonight to clear his loan.',3,1,0],
['Gate log','Jon is visible at the north gate throughout the blackout.',1],
['Gala broadcast','Mara hosted the auction live for the full twelve minutes.',2],
['Policy','The museum let its theft insurance lapse last month.'],
['Valuation','The gem was certified genuine before the gala.'],
['Circuit report','The outage began at a service panel outside the gallery.']],
solution:'Dev left the fuse room. The gallery recording captures the theft and the lender messages explain the payment.'},
{title:'The Missing File',brief:'An unreleased battery design was exported from the only offline terminal at Halcyon Labs. Someone removed the original and left an empty folder. Four staff had access.',time:'17:30 Lab closes / 17:42 Export and deletion / 17:50 Alarm',
people:['Nia Grey|Analyst|I was on a client call in the booth.','Ellis Park|Engineer|I left by train at five.','Judith Snow|Counsel|I was meeting our auditor.','Kiran Das|Intern|I was downstairs collecting mail.'],
motives:['Delay production','Expose safety defects','Sell to a rival'],answer:[0,2,4],
clues:[
['Station video','Ellis boarded a nonstop train at 17:05.',1],
['Broker contract','Nia signed for a cash bonus from rival Ion & Co on delivery of the battery design.',0,1,2],
['Audit minutes','The auditor confirms Judith stayed until 18:00.',2],
['Loading bay','Mailroom footage shows Kiran sorting parcels at 17:42.',3],
['Terminal capture','Face and screen recording shows Nia exporting the design to her drive and deleting it at 17:42.',0,3],
['Call register','The client booth was empty after 17:32.'],
['Safety lab','The prototype passed every test.'],
['Recovery memo','Backups let production continue on time.']],
solution:'Nia invented the call. The terminal capture identifies her and the broker contract ties the export to a competitor.'},
{title:'The Forged Masterpiece',brief:'At Alder House, a landscape was replaced with a fresh copy between two inspections. Only the four keyholders could enter the locked studio.',time:'14:00 Original verified / 14:16 Frame opened / 14:30 Copy found',
people:['Lina March|Appraiser|I was across town.','Sol Burke|Owner|I was giving a radio interview.','Ruth Dell|Restorer|I never left the courtyard.','Ari Sen|Courier|I was still on the road.'],
motives:['Inflate an appraisal','Conceal accidental damage','Win a commission'],answer:[2,1,3],
clues:[
['Radio archive','Sol was live at the radio station for the entire interval.',1],
['Delivery tracker','Ari and the van first arrived at 14:40.',3],
['Auction footage','Lina was filmed at a public auction miles away.',0],
['Studio film','A concealed camera shows Ruth fitting her copy into the frame and rolling up the original at 14:16.',2,3],
['Condition report','The original was intact during the 14:00 inspection.'],
['Restoration diary','Ruth wrote at 14:12 that she had just torn the original and needed to hide the damage before inspection.',2,1,1],
['Commission letter','The next commission was already awarded.'],
['Paint analysis','The copy uses modern pigment.']],
solution:'Ruth tore the original after inspection. Her diary records the accident and studio film shows her substituting the copy.'}]
function detective(c,p){
 const clues=p.open.filter(i=>i<8).map(i=>c.clues[i])
 const points=[0,0,0,0];for(let [,,id,w] of clues)if(id!=null)points[id]+=w||-2
 let id=points.indexOf(Math.max(...points)),proof=p.open.find(i=>i<8&&c.clues[i][2]===id&&c.clues[i][3]===3),why=clues.find(x=>x[2]===id&&x[4]!=null)?.[4]
 if(p.left&&(proof==null||why==null))return 'e'+[0,1,2,3,4,5,6,7].find(i=>!p.open.includes(i))
 return 'file-'+id+'-'+(why??0)+'-'+(proof??p.open[0])
}
games.blackfile={
 name:'Blackfile',sub:'Criminal Investigation',color:'#ff7378',private:true,label:'Case file',options:cases.map(c=>c.title),
 desc:'Study the records, challenge alibis and file one decisive accusation.',tip:'Easy gives 10 investigation points, medium 8 and hard 6.',
 rules:'Read the briefing and timeline. Spend one point per interview or record. Find the culprit (60), motive (20) and the strongest direct proof of the act (20). Submit one accusation using an opened record. Keep at least one point for evidence. More unspent points break ties.',
 init(m){m.players.forEach(p=>Object.assign(p,{left:10-m.diff*2,open:[],notes:''}))},
 status:(m,p)=>'Case 00'+(m.scenario+1)+' · '+p.left+' IP',
 act(m,p,v){
 let c=cases[m.scenario]
 if(v==='accuse'||v==='back'){ui.file=v==='accuse';return}
 if(v==='submit')v='file-'+['sus','why','proof'].map(k=>$('#'+k).selectedIndex).map((n,i)=>i===2?p.open.filter(x=>x<8)[n]:n).join('-')
 if(v.startsWith('file-')){
 let a=v.split('-').slice(1).map(Number)
 if(a.length!==3||!c.people[a[0]]||!c.motives[a[1]]||!c.clues[a[2]]||!p.open.includes(a[2]))return 'Select an opened record'
 p.score=sum(c.answer.map((x,i)=>x===a[i]?[60,20,20][i]:0))
 p.log.push(c.people[a[0]].split('|')[0]+' • '+c.motives[a[1]]+' • '+c.clues[a[2]][0]+' • '+p.left+' IP left')
 if(m.turn+1<m.players.length)m.turn++
 else{m.end=true;let [a,b]=m.players;if(b&&a.score===b.score&&a.left!==b.left)m.winner=+(b.left>a.left)}
 return
 }
 let i=+v.slice(1)
 if(!Number.isInteger(i)||i<0||i>=12)return 'Invalid record'
 if(!p.open.includes(i)){
 if(!p.left||p.left===1&&i>=8&&!p.open.some(j=>j<8))return 'Reserve a point for evidence'
 p.left--;p.open.push(i);p.log.push(i<8?c.clues[i][0]:'Interview • '+c.people[i-8].split('|')[0])
 }
 ui.read=i
 },
 bot:(m,p)=>detective(cases[m.scenario],p),
 draw(m,p){
 let c=cases[m.scenario],opened=p.open.filter(i=>i<8),i=ui.read??p.open.at(-1)
 let banner='<div class="land" style="background-image:linear-gradient(90deg,#100910 25%,transparent),'+picture('case'+m.scenario).replaceAll('"',"'")+'"><small>Confidential • 00'+(m.scenario+1)+'</small><h2>'+c.title+'</h2><p>'+c.brief+'</p></div>'
 if(ui.file)return '<div class="panel dossier">'+banner+'<label>Culprit'+select('sus',c.people.map(x=>x.split('|')[0]))+'</label><label>Motive'+select('why',c.motives)+'</label><label>Direct proof'+select('proof',opened.map(x=>c.clues[x][0]))+'</label><div class="row">'+action('Back','back')+action('Seal accusation','submit','primary')+'</div></div>'
 return '<div class="invest"><div class="panel">'+banner+'<p>'+c.time+'</p><div class="suspects">'+c.people.map((x,j)=>{let [name,role]=x.split('|');return action('<img src="art/p'+j+'.jpg"><b>'+name+'</b><span>'+role+' · '+(p.open.includes(j+8)?'Read':'1 IP')+'</span>','e'+(j+8),'item')}).join('')+'</div><h3>Investigation notes</h3><textarea id="notes" maxlength="1800" placeholder="Record your deductions…" oninput="player().notes=this.value;save(\'match\',match)">'+esc(p.notes)+'</textarea></div><aside class="panel"><small>Evidence locker</small><div class="records">'+c.clues.map(([l],j)=>action(icon('book')+l+'<span>'+(opened.includes(j)?'✓':'1 IP')+'</span>','e'+j,i===j?'selected':'')).join('')+'</div><div class="paper">'+(i==null?'Open a record or interview a suspect.':i<8?'<b>'+c.clues[i][0]+'</b><p>'+c.clues[i][1]+'</p>':'“'+c.people[i-8].split('|')[2]+'”')+'</div>'+action('File accusation','accuse','primary wide',!opened.length)+'</aside></div>'
 },
 state(m,p){let c=cases[m.scenario];return [c.brief,c.time,p.left+' IP',...c.people.map((x,i)=>x.split('|').slice(0,p.open.includes(i+8)?3:2).join(' • ')),...c.clues.map(([l,t],i)=>l+(p.open.includes(i)?' • '+t:' (closed)')),c.motives.join(' / '),'Interview, open evidence or accuse.'].join('\n')},
 report:m=>cases[m.scenario].solution,solo:m=>player().score===100?'Case solved':'Incomplete case'
}
