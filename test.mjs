import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync, existsSync } from "node:fs";
const store = new Map();
const dom = {
  close() {
    this.open = false;
  },
  showModal() {
    this.open = true;
  },
  append() {},
  addEventListener() {},
};
const context = vm.createContext({
  document: { querySelector: () => dom, body: dom },
  localStorage: {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
  },
  setTimeout() {},
  clearTimeout() {},
  assert,
});
for (const f of ["icons.js", "paper.js", "game.js"])
  vm.runInContext(readFileSync(f, "utf8"), context);
for (let i = 0; i < 8; i++)
  for (let p = 0; p < 8; p++)
    assert.ok(existsSync("assets/" + i + "-" + p + ".webp"));
vm.runInContext(
  `
Math.random=()=>.4
assert.equal(advantage(0,1),1.3)
assert.equal(advantage(1,2),1.3)
assert.equal(advantage(2,0),1.3)
assert.equal(advantage(3,4),1.3)
assert.equal(advantage(4,3),1.3)
start()
turn()
assert.equal(B.units[2].pose,4)
assert.equal(B.units[2].ready,4)
B.queue=[B.units[2]]
turn()
assert.equal(B.units[2].pose,3)
B.units[0].rage=100
B.queue=[B.units[0]]
turn()
assert.equal(B.units[0].rage,0)
assert.equal(B.units[0].ready,1)
assert.equal(B.cut.id,0)
B.units[0].hp=0
turn()
assert.equal(B.units[5].slot,0)
assert.equal(alive(false).length,5)
function simulate(training){
start(training)
for(let i=0;i<500&&B;i++)turn()
assert.equal(B,null)
}
simulate(false)
assert.equal(S.stage,2)
const snapshot=JSON.stringify(S)
simulate(true)
assert.equal(JSON.stringify(S),snapshot)
S.stage=100
simulate(false)
assert.equal(S.stage,100)
let gems=S.gems
pull(10)
assert.equal(S.gems,gems-2700)
assert.equal(S.units[3].parts,100)
assign(0,5)
assert.equal(S.team[0],5)
assert.equal(new Set(S.team).size,6)
let u=S.units[3]
u.parts=300
for(let i=0;i<30;i++)upgrade(3,1)
assert.equal(u.star,30)
assert.equal(cap(u),300)
assert.equal(rank(u),5)
upgrade(3,0)
assert.equal(JSON.parse(localStorage.getItem(key)).units[3].lv,2)
`,
  context,
);
console.log("Battle, progression, gacha, save and sprite checks passed");
