// Times are in milliseconds. The identical course makes split comparisons meaningful.
const Orbit = (() => {
  const centers = [
    1400, 2710, 4120, 5200, 6610, 7880, 8960, 10400, 11600,
    12750, 13700, 14860, 15710, 16850, 17900, 18800, 19940, 20900,
    21900, 22800, 23600, 24600, 25400, 26350, 27100, 28020, 29000
  ]
  const gates = centers.map((at, i) => {
    const stage = Math.floor(i / 9)
    return {at, stage, window: [205, 160, 120][stage], open: i ? centers[i-1]+320 : 0}
  })
  function angle(ms) {
    const t = ms / 1000
    return -Math.PI/2 + 2.1*t + .035*t*t
  }
  class Run {
    constructor() {
      this.score = this.combo = this.longest = this.hits = this.perfect = 0
      this.log = []
    }
    get gate() { return gates[this.log.length] }
    record(offset, time) {
      const {window, at} = this.gate
      const hit = offset !== null && Math.abs(offset) <= window
      const perfect = hit && Math.abs(offset) <= window / 4
      const value = hit ? (100 + Math.min(this.combo,10)*10)*(perfect?2:1) : 0
      this.combo = hit ? this.combo+1 : 0
      this.longest = Math.max(this.longest,this.combo)
      this.hits += Number(hit)
      this.perfect += Number(perfect)
      this.score += value
      this.log.push({at, time, offset, value, total:this.score,
        label: perfect?'Perfect':hit?'Hit':offset===null?'Miss':'Early'})
    }
    advance(ms) {
      while(this.gate && ms > this.gate.at + this.gate.window) this.record(null,this.gate.at+this.gate.window)
    }
    tap(ms) {
      this.advance(ms)
      const gate = this.gate
      if (gate && ms >= gate.open) this.record(Math.round(ms-gate.at),ms)
    }
    get median() {
      const xs = this.log.filter(x=>x.value).map(x=>x.offset).sort((a,b)=>a-b)
      return xs.length ? Math.round((xs[Math.floor(xs.length/2)]+xs[Math.floor((xs.length-1)/2)])/2) : null
    }
  }
  return {Run, gates, angle}
})()
if(typeof module !== 'undefined') module.exports=Orbit
