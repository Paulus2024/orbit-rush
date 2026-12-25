const assert = require('node:assert/strict')
const {Run,gates,angle} = require('./engine.js')
assert.equal(gates.length,27)
for (const [i,g] of gates.entries()) {
  assert.ok(g.open < g.at-g.window)
  if(i) assert.ok(g.open > gates[i-1].at+gates[i-1].window)
  assert.ok(angle(g.at)>angle(g.open))
}
const exact=new Run()
for(const g of gates) {
  exact.tap(g.at)
  exact.tap(g.at+1)
}
assert.equal(exact.score,9700)
assert.equal(exact.perfect,27)
assert.equal(exact.median,0)
const edges=new Run()
edges.tap(gates[0].at-205)
edges.tap(gates[1].at+205)
assert.equal(edges.score,210)
edges.tap(gates[2].open)
assert.equal(edges.combo,0)
edges.advance(30000)
assert.equal(edges.log.length,27)
assert.equal(edges.median,0)
for(let i=0;i<1000;i++){
  const play=new Run()
  for(const g of gates)play.tap(g.at+(i%401)-200)
  play.advance(30000)
  assert.equal(play.log.length,27)
  assert.ok(play.score<=9700)
  assert.ok(play.score>=0)
}
console.log('PASS • 1,000 simulations plus boundaries, combos, no double hits and median timing')
