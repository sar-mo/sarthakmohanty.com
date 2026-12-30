// The weather and hour come from the query; `wet`, `burnt` and the like from here
const go2=async(n,x,z)=>{r.post.render=()=>{};for(let i=0;i<n;i++){r.player.set(x,0,z);tick(25);if(i%10==0)await new Promise(d=>setTimeout(d,2))}r.post.render=real;tick(25)}
const {compare}=await import('/tsl-trial/functions-page.js')
r.eyes.on=true;await go2(30,0,4)
if(/hour=2/.test(location.search)){r.weather.begin('downpour');await go2(700,0,4)}else for(let i=0;i<9;i++)r.burn.disc({x:i*5-20,z:4-i},2.4)
await go2(40,0,4)
for(const l of compare(r.renderer,r.scene,r.camera,r.post))log.push(l)
log.push('gl '+r.renderer.getContext().getError())
