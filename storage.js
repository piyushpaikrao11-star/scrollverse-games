// Reject incompatible saves before rendering. Browser storage is shared by origin.
const integer = (n,max) => Number.isInteger(n) && n>=0 && n<=max
const vector = (v,length,max) => Array.isArray(v) && v.length===length && v.every(x=>integer(x,max))
const validNames = a => Array.isArray(a) && [1,2].includes(a.length) && a.every(n=>typeof n==='string' && n.length<=20)
const validRow = r => r && order.includes(r.id) && validNames(r.names) &&
  vector(r.points,r.names.length,Number.MAX_SAFE_INTEGER) && integer(r.duration,1e9) &&
  (r.w===-1 || integer(r.w,r.names.length-1)) && typeof r.date==='string'

function validMatch(m){
 if(!m || !order.includes(m.id) || !validNames(m.names) || !integer(m.mode,4) ||
    !integer(m.turn,m.names.length-1) || m.names.length!==(m.mode===1?1:2) ||
    !integer(m.diff,2) || !integer(m.scenario,games[m.id].options.length-1) ||
    !integer(m.round,60) || !m.round || !integer(m.duration,1e9) || !integer(m.seed,4294967295) ||
    !Array.isArray(m.players) || m.players.length!==m.names.length || m.end ||
    !(games[m.id].rounds||['1']).includes(String(m.rounds)) || typeof m.rounds!=='number' ||
    (m.id!=='checkmate' && m.round>m.rounds) || (m.pause && (m.id!=='decode'||m.pause!==m.answer)))return false
 if(!m.players.every(p=>p && integer(p.score,Number.MAX_SAFE_INTEGER) &&
    Array.isArray(p.log) && p.log.every(l=>typeof l==='string')))return false
 switch(m.id){
 case 'decode':
  return m.len===m.diff+4 && Array.isArray(m.deck) && m.deck.length>=m.rounds &&
    m.deck.every(a=>Array.isArray(a)&&a.length===2)&&m.deck.every(([c,w])=>Object.hasOwn(pool,c)&&pool[c].includes(w)&&w.length===m.len) &&
    m.category===m.deck[m.round-1][0] && m.answer===m.deck[m.round-1][1] &&
    m.players.every(p=>typeof p.draft==='string' && /^[A-Z]{0,6}$/.test(p.draft) &&
      p.rows.length<=6 && p.rows.every(([w,f])=>dictionary.has(w)&&w.length===m.len&&feedback(m.answer,w)===f) &&
      p.hints.every(([i,c])=>integer(i,m.len-1)&&m.answer[i]===c))
 case 'blackfile':
  return m.players.every(p=>integer(p.left,10)&&typeof p.notes==='string'&&Array.isArray(p.open)&&p.open.every(i=>integer(i,11)))
 case 'survival':
  return vector(m.deck,12,11)&&m.players.every(p=>integer(p.step,12)&&vector(p.v,4,100)&&vector(p.bag,5,7)&&integer(p.cash,100))&&m.players[m.turn].step<12
 case 'tycoon':
  return vector(m.values,6,1e8)&&m.values.every(x=>x>0)&&integer(m.lot,5)&&integer(m.min,1e8)&&
    typeof m.news==='string'&&m.deck.length===m.rounds&&m.deck.every(a=>Array.isArray(a)&&a.length===2&&integer(a[0],11)&&integer(a[1],5))&&
    m.players.every(p=>integer(p.cash,1e8)&&vector(p.owned,6,15)&&vector(p.curve,m.round,1e8)&&(!p.order||trades(m,p).includes(p.order)))
 case 'checkmate':
  return m.mode!==1&&vector(m.tiles,64,4)&&Array.isArray(m.units)&&m.units.length>1&&m.units.every(u=>
    integer(u.team,1)&&integer(u.k,4)&&integer(u.at,63)&&integer(u.hp,12))&&
    (!m.last||(integer(m.last.a,63)&&integer(m.last.b,63)))
 }
}

function loadData(key,fallback){
 try{
  const data=JSON.parse(localStorage.getItem('sv2'+key))
  if(key==='records')return Array.isArray(data)?data.filter(validRow):[]
  if(key==='prefs')return data && validNames(data.names) && data.names.length===2 && integer(data.mode,4)?data:fallback
  if(key==='match' && validMatch(data))return data
 }catch{ /* A malformed save must not prevent a fresh match. */ }
 return fallback
}
function save(key,value){
 try{
  const id='sv2'+key
  if(value===null)localStorage.removeItem(id)
  else localStorage.setItem(id,JSON.stringify(value))
 }catch{tip('Storage unavailable • session only')}
}
