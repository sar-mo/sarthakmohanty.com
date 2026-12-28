/*
 * Add #debug to the address for frame rate, numbers and switches. The panel itself
 * is only fetched when somebody asks for it.
 */
const places = {start:[0,4], ford:[.2,13], pond:[-8.2,12.8], beach:[-17.2,3], hibiscus:[-11.8,6.6], garden:[13.4,10.2], burrows:[18.4,4.6], tree:[4.6,2.8], hill:[1,-8]}
const acts = ['scan','sniff','chase','romp','bump','nap','stack','play','mirror','dare','comb','ford','company','blossom','twin','drop','stomp','shelter','hat','hatch','chick','parade','rainbow','boat','snail']

export function panels({weather, bow, light, moon, renderer, watcher, post, keepUp, robot, player, life, flock, stones, gusts, edge, toggle, resize, mind}) {
  let panel = null, request = null, still = false
  async function toggled() {
    const wanted = location.hash === '#debug'
    if (!wanted) { panel?.close(); panel = null; return }
    if (panel) return
    const {debug} = await import('./debug.js')
    if (panel || location.hash !== '#debug') return
    panel = debug({
      light, moon, renderer, canvas:renderer.domElement,
      zoom(value) {
        watcher.wide = 1/value
        resize()
      },
      state:() => ({
        picture:post.size,
        moon:moon.moon,
        detail:['full','reduced','low'][keepUp.level],
        speed:`${robot.pacing.toFixed(1)} m/s`,
        at:`${player.x.toFixed(1)}, ${player.z.toFixed(1)}`
      }),
      doing() {
        const now = mind()?.activity ?? 'loading'
        return now === 'controlled' ? 'manual' : now
      },
      acts,
      places:Object.keys(places),
      visit(name) { robot.place(...places[name]); robot.release(); mind()?.play('pause') },
      // One line for each kind: how many, and what the nearest one is doing.
      animals() {
        const kinds = {}
        for (const {kind} of life.all) kinds[kind] = (kinds[kind] ?? 0)+1
        return Object.fromEntries(Object.entries(kinds).map(([kind,count]) => [kind,`${count}${count > 1 ? ',' : ''} ${life.near(player,Infinity,[kind])?.doing ?? ''}`]))
      },
      // Hands back the controls first, then asks once it has them.
      act(name) { if (still) return; robot.release(); request = name },
      tools:{
        'day / night':() => toggle.click(),
        gust:() => gusts.blow(),
        drizzle:() => weather.begin('drizzle'),
        sunshower:() => weather.begin('sunshower'),
        shower:() => weather.begin('shower'),
        downpour:() => weather.begin('downpour'),
        'stop the rain':() => weather.stop(),
        rainbow:() => bow.begin(player)
      },
      switches:{
        barrier:on => { edge.shown = on },
        'stay put':on => { still = on }
      }
    })
  }
  window.addEventListener('hashchange',toggled)
  toggled()
  return {
    get open() { return !!panel },
    /* Stays put when nobody is driving. */
    get still() { return still },
    /* How fast time goes. */
    get rate() { return panel?.rate ?? 1 },
    begin(now) { panel?.begin(now) },
    end() { panel?.end() },
    /* Has him do what was asked for, once he is his own again. */
    perform() {
      const him = mind()
      if (!request || him.activity === 'controlled') return
      const near = () => [...flock.flock].sort((a,b) => a.position.distanceTo(player)-b.position.distanceTo(player))[0]
      const about = request === 'chase' ? near() : request === 'stack' ? stones.next(player) : request === 'mirror' ? him.reflecting() : undefined
      if (about || !['chase','stack','mirror'].includes(request)) him.play(request,about)
      request = null
    }
  }
}
