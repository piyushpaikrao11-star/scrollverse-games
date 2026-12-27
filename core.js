'use strict'
const games={}, $=s=>document.querySelector(s), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const icons={
home:'M2 11L12 2 22 11M5 9V21H10V14H14V21H19V9',
games:'M8 6H16Q20 6 21 11L23 19Q22 23 18 19L15 16H9L6 19Q2 23 1 19L3 10Q4 6 8 6M6 11H10M8 9V13M16 12h.2M18 10h.2',
cup:'M6 3H18V8Q18 15 12 16Q6 15 6 8ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V21M7 21H17',
book:'M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21',
sound:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
mute:'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15',
full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
settings:'M10 2H14L15 5 18 4 21 7 20 10 23 11V14L20 15 21 18 18 21 15 20 14 23H10L9 20 6 21 3 18 4 15 1 14V11L4 10 3 7 6 4 9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
play:'M6 3V21L21 12Z',copy:'M8 8H21V22H8ZM4 16H2V2H15V5',
back:'M21 12H3L11 4M3 12L11 20',camera:'M2 5H16V19H2ZM16 10L22 6V18L16 14',
clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14',
star:'M12 2L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',
decode:'M3 20L11 3H13L21 20M7 14H17M2 20H6M18 20H22',
blackfile:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22',
checkmate:'M12 2V8M9 4H15M5 10Q5 6 12 9Q19 6 19 10L16 16H8ZM8 16L6 21H18L16 16M8 18H16',
survival:'M2 20L10 4 14 12 17 8 23 20ZM7 10L10 12 13 10',
tycoon:'M3 20V14H6V20ZM11 20V10H14V20ZM19 20V6H22V20ZM2 10L11 5 13 6 20 1',
crown:'M2 5L8 11 12 2 16 11 22 5 19 18H5ZM5 21H19'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'" fill="'+(['play','crown'].includes(k)?'currentColor':'none')+'"/></svg>'}
function btn(label,cmd,cls='',disabled=false,title=''){return '<button class="'+cls+'" data-do="'+esc(cmd)+'" '+(disabled?'disabled':'')+(title?' title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+'>'+label+'</button>'}
const action=(l,v,c,d,t)=>btn(l,'act:'+v,c,d,t)
function select(id,list,val){return '<select id="'+id+'">'+list.map(x=>'<option '+(x===val?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>'}
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function shuffle(items,r){let a=items.slice();for(let i=a.length-1;i;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const clamp=n=>Math.max(0,Math.min(100,n)), sum=a=>a.reduce((x,y)=>x+y,0)
const order=['decode','blackfile','checkmate','survival','tycoon']
const modes=['Human vs Computer','Single Player','Human vs Human','Human vs External AI','External AI vs External AI']
let match,game,view,ui={},prefs,historyLog
function player(){return match.players[match.turn]}
function picture(n){return 'url("art/'+n+'.jpg")'}
function bar(label,n,color){return '<div class="meter">'+label+'<b>'+n+'</b><div><i style="width:'+clamp(n)+'%;background:'+color+'"></i></div></div>'}
