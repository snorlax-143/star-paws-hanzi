// Finger paths are in stage coordinates next to the part that will move.
// Positive Y points up. A child can start anywhere on the toy, even if
// they have not yet learned to follow the hand's direction exactly.
const hands=[
  [[1.31,1.31,-.71,-.72],[.61,.89,.48,1.71],[1.11,2.72,.57,-.78]],
  [[.19,.67,1.22,0],[1.39,.97,1.28,0],[2.07,1.03,1.14,-.44]],
  [[.45,.79,.72,-.33],[.71,.71,-.28,1.83],[.62,2.51,.63,-1.06]],
  [[1.81,1.45,-1.36,0],[1.26,1.64,-.57,1.49],[-.89,1.64,-.83,-.86]],
  [[-1.43,1.26,1.37,0],[.51,1.34,1.16,0],[1.72,1.43,1.23,-.49]],
  [[-1.91,3.93,.92,-1.45],[.38,2.15,0,0],[-1.51,1.65,-.85,-.97]],
  [[1.41,2.77,0,-1.26],[1.39,1.22,0,1.41],[1.24,2.51,-.56,-.98]],
  [[1.84,.69,.96,0],[1.83,.97,0,1.68],[1.83,2.73,0,-1.67]],
  [[.31,2.91,0,0],[-1.38,2.21,-1.12,-1.29],[-2.33,.47,0,1.26]],
  [[1.07,1.66,.42,1.47],[1.64,3.39,1.02,.42],[2.14,3.48,0,0]],
  [[-1.74,1.14,0,-.58],[-.36,.79,1.33,0],[1.07,.49,.23,1.02]],
  [[-1.04,3.23,.26,-1.13],[-1.09,.57,1.21,.06],[.31,.61,1.41,0]],
  [[2.86,1.82,-.15,-.94],[0,1.74,0,0],[2.01,.62,.47,.61]],
  [[1.31,2.42,0,0],[1.33,2.18,0,-1.32],[1.32,.87,0,1.51]],
  [[-.93,1.43,0,0],[1.78,.79,-.69,.19],[1.38,1.21,1.37,-.42]],
  [[-.27,.86,0,0],[1.16,.63,1.24,0],[2.36,.66,1.03,.47]],
  [[1.41,2.81,0,-1.41],[1.32,.89,0,1.56],[1.22,2.52,-.61,-.96]],
  [[-.48,1.47,0,1.47],[.75,3.46,-.91,.18],[-.47,2.91,0,-1.41]]
]
const glove=`<svg viewBox="0 0 102 112" aria-hidden="true" class="guideHand" hidden>
  <circle cx="32" cy="21" r="17" fill="#fff4b1" fill-opacity=".55" stroke="#fff" stroke-width="5"/>
  <path fill="#ffca61" stroke="#7b4026" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M24 58V23c0-14 17-15 17 0v17c5-6 15-4 16 3 7-6 15-3 17 5 9-3 17 1 17 10v12c0 12-9 19-11 26H40L12 64c-9-11 2-22 12-6Z"/>
  <path d="M30 43V21m17 23v11m16-9v11m15-4v6" fill="none" stroke="#fff1b0" stroke-width="5" stroke-linecap="round"/>
  <rect x="33" y="90" width="52" height="17" rx="8" fill="#51d5ff" stroke="#215489" stroke-width="4"/>
</svg>`
function guide(yard,renderer,t){
  const el=yard.guide
  if(yard.busy||yard.drag||yard.step===3||yard.g.opts.calm||t-yard.idle<1.1){
    el.style.opacity=0
    return
  }
  const [x,y,dx,dy]=hands[yard.i][yard.step],u=((t-yard.idle-1.1)%2.8)/2.8
  const f=Math.min(1,Math.max(0,(u-.16)*1.7)),p=f*f*(3-2*f)
  const a=p*2*Math.PI
  const [cx,cy]=dx||dy?[x+dx*p,y+dy*p]:[x+Math.sin(a)*.47,y+Math.cos(a)*.47]
  const [sx,sy]=renderer.project(cx,cy,.891)
  el.style.left=(sx*100).toFixed(2)+'%'
  el.style.top=(sy*100).toFixed(2)+'%'
  el.style.opacity=Math.max(0,Math.min(.97,u*9,(.924-u)*8))
  el.style.scale=.938+.106*Math.cos(u*6.28)
  el.removeAttribute('hidden')
}
module.exports={hands,glove,guide}
