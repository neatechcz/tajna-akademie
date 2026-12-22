export const walls=[[4,9,11,16,19,23,26],[2,8,11,15,19,22,25,32],[5,9,16,18,23,26,30]]
export const patrol=[10,10,17,24,24,17,10]
export const directions=[[-1,0],[0,-1],[1,0],[0,1]]
export function escapeRound(round=0){
  return {player:28,loot:false,round,turn:0,alert:false}
}
export function step(g,dir){
  const [dy,dx]=directions[dir]
  const y=Math.floor(g.player/7)+dy, x=g.player%7+dx
  const player=y*7+x
  if(x<0||x>=7||y<0||y>=5||walls[g.round%walls.length].includes(player))return g
  const turn=g.turn+1
  if(player===patrol[g.turn%patrol.length]||player===patrol[turn%patrol.length])
    return {...escapeRound(g.round),turn,alert:true}
  if(player===28&&g.loot)return escapeRound(g.round+1)
  return {turn,player,loot:g.loot||player===6,alert:false,round:g.round}
}
