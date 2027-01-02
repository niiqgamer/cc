const $ = (s) => document.querySelector(s),
  main = $("#game"),
  modal = $("dialog");
const names = [
  "Astrid",
  "Eirlys",
  "Sylvan",
  "Marina",
  "Raven",
  "Baldur",
  "Ember",
  "Bjorn",
];
const tiers = ["SSR", "UR", "SR", "SR", "UR", "R", "R", "SSR"],
  elements = [0, 3, 1, 2, 4, 3, 0, 2],
  elementNames = ["ไฟ", "ลม", "น้ำ", "แสง", "มืด"],
  symbols = ["flame", "wind", "droplet", "sun", "moon"];
const skills = [
  "ฟันเพลิงคู่",
  "หอกพิพากษา",
  "ศรพายุ",
  "พรแห่งธารา",
  "คมมีดเงา",
  "ค้อนทลายเกราะ",
  "ดาวไฟ",
  "ขวานเหมันต์",
];
const effects = [
  "โจมตี 2 เป้าหมาย 125%",
  "โจมตีทั้งหมด 120%",
  "ยิงศัตรูเลือดน้อยสุด 220%",
  "โจมตี 130% และรักษาทีม 12%",
  "โจมตี 250% และดูดเลือด 30%",
  "โจมตี 180% ลดพลังโจมตีเป้าหมาย 15%",
  "โจมตีทั้งหมด 80%",
  "โจมตี 160% และแช่แข็ง 1 เทิร์น",
];
const ults = [
  "สุริยาวินาศ",
  "แสงแห่งวาลฮัลลา",
  "อัสนีวายุ",
  "มหาสมุทรนิรันดร์",
  "ราตรีไร้สิ้น",
  "ทัณฑ์สวรรค์",
  "ฝนดาวเพลิง",
  "โลกเยือกแข็ง",
];
const passive = [
  "โจมตีทีม +8%",
  "พลังชีวิตทีม +15%",
  "ความเร็วทีม +10",
  "รักษาทีม 8% เมื่อเพื่อนตาย",
  "คริติคอลทีม +15%",
  "ทีมรับความเสียหายลดลง 6%",
  "โจมตีทีม +5%",
  "พลังชีวิตทีม +10%",
];
const grades = ["ตำนาน", "อมตะ", "แฟรี่", "ออริจิน", "สีสัน", "คอสมิก"],
  colors = ["#ffcf58", "#ff86c3", "#ff5555", "#ccedff", "#69ffcb", "#bb8fff"];
const key = "craft-conflict.sky.1",
  day = () => new Date().toLocaleDateString("sv-SE");
function readSave() {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
const state = readSave() || {
  gold: 12500,
  gems: 3000,
  stage: 1,
  team: [0, 7, 2, 3, 6, 5],
  units: names.map((_, i) =>
    [1, 4].includes(i) ? null : { lv: 1, star: 1, parts: 0 },
  ),
  pulls: 0,
  won: 0,
  claims: [],
  speed: 1,
  cut: true,
};
const S = state,
  owned = () => names.map((_, i) => i).filter((i) => S.units[i]),
  save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(S));
    } catch {
      toast("เบราว์เซอร์ปิดการบันทึก ข้อมูลจะอยู่ถึงตอนปิดเกม");
    }
  };
const icon = (k) => "<svg" + icons[k],
  btn = (label, action, cls = "") =>
    `<button class="${cls}" onclick="${action}">${label}</button>`;
const num = (n) => n.toLocaleString("en-US"),
  coin = '<i class="coin">✦</i>',
  jewel = '<i class="jewel"></i>';
function asset(i, p) {
  const file = `assets/${i}-${p}.webp`;
  return globalThis.embedded?.[file] || file;
}
const art = (i, p = 0) =>
  `<span class="art p${p}" style="background-image:url(${asset(i, p)})"></span>`;
const el = (e) =>
  `<i class="el e${e}" title="${elementNames[e]}">${icon(symbols[e])}</i>`;
const rank = (u) => Math.floor((u.star - 1) / 5),
  cap = (u) => u.star * 10;
function stats(i) {
  const u = S.units[i] || { lv: 1, star: 1 },
    m =
      { R: 1, SR: 1.2, SSR: 1.5, UR: 1.85 }[tiers[i]] *
      (1 + (u.lv - 1) * 0.09 + (u.star - 1) * 0.35);
  return {
    hp: Math.round([740, 730, 550, 620, 590, 870, 510, 850][i] * m),
    atk: Math.round([130, 145, 125, 100, 160, 95, 120, 110][i] * m),
    spd: [105, 122, 127, 100, 138, 84, 111, 90][i] + u.star,
  };
}
let notice;
function toast(t) {
  let a = $("aside");
  (modal.open ? modal : document.body).append(a);
  a.textContent = t;
  a.className = "show";
  clearTimeout(notice);
  notice = setTimeout(() => (a.className = ""), 1900);
}
function resources() {
  return `<div class="resources">${btn(coin + num(S.gold) + icon("plus"), "shop()")}${btn(jewel + num(S.gems) + icon("plus"), "quests()")}</div>`;
}
function lobby() {
  modal.close();
  renderCity();
}
function renderCity() {
  main.innerHTML = `<section class="city">
<header>${btn(art(S.team[0]) + `<span>Valkyrie<small>Lv. ${1 + Math.floor(S.won / 5)} <progress value="${(S.won % 5) + 1}" max="5"></progress></small></span>`, "profile()", "profile")}
<div class="logo">Craft <em>&</em> Conflict<div>◆</div></div>
${resources()}${btn(icon("settings"), "settings()", "gear")}</header>
${[
  ["sparkles", "อัญเชิญ", "summon()", 18, 36],
  ["crown", "พระราชวัง", "quests()", 50, 34],
  ["swords", "ลานประลอง", "prepare(true)", 84, 36],
  ["anvil", "โรงตีเหล็ก", "collection(1)", 18, 72],
  ["book-open-text", "หอสมุด", "collection(2)", 84, 72],
]
  .map(
    ([k, t, a, x, y]) =>
      `<div class="pin" style="left:${x}%;top:${y}%">${btn("<b>" + icon(k) + "</b>" + t + (k == "crown" && available() ? ' <i class="dot"></i>' : ""), a)}</div>`,
  )
  .join("")}
<footer>${[
    ["shield-user", "ยูนิต", "collection()"],
    ["users-round", "จัดทีม", "team()"],
    ["backpack", "กระเป๋า", "bag()"],
    ["scroll-text", "ภารกิจ", "quests()"],
  ]
    .map(([k, t, a]) => btn("<b>" + icon(k) + "</b>" + t, a, "shortcut"))
    .join("")}
${btn(icon("swords") + "<span>ผจญภัย<small>ด่านที่ " + S.stage + "</small></span>", "prepare(false)", "adventure")}</footer></section>`;
}
function panel(title, content, back = "", cls = "") {
  document.body.append($("aside"));
  function show() {
    if (!B && $(".field")) renderCity();
    modal.className = cls;
    const body = `<div class="bar">${back ? btn(icon("chevron-left"), back) : ""}<h2>${title}</h2><button aria-label="ปิด" onclick="dismissPanel()">${icon("x")}</button></div><article>${content}</article>`;
    modal.innerHTML = body;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  if (modal.open && modal.querySelector?.("h2")?.textContent === title) show();
  else paperMotion.fly(show);
}
function dismissPanel() {
  paperMotion.fly(() => modal.close());
}
modal.addEventListener("click", (e) => {
  if (e.target === modal) dismissPanel();
});
modal.addEventListener("cancel", (e) => {
  e.preventDefault();
  dismissPanel();
});
function profile() {
  panel(
    "Valkyrie",
    art(S.team[0], 1) +
      `<h3>Lv. ${1 + Math.floor(S.won / 5)} · ชนะ ${S.won} ครั้ง</h3>ยูนิต ${owned().length}/8　 อัญเชิญ ${S.pulls} ครั้ง`,
    "",
    "compact",
  );
}
function settings() {
  panel(
    "ตั้งค่า",
    `<h3>ความเร็วการต่อสู้</h3>${[1, 2, 4].map((x) => btn(x + "×", `S.speed=${x};save();settings()`, S.speed == x ? "gold" : "")).join("")}<h3>ฉากท่าไม้ตาย</h3>${btn(S.cut ? "เปิด" : "ปิด", "S.cut=!S.cut;save();settings()")}<p>เกมบันทึกอัตโนมัติในเบราว์เซอร์นี้</p>`,
    "",
    "compact",
  );
}
function missions() {
  return [
    ["ของขวัญประจำวัน", true, day(), 300],
    ["อัญเชิญ 10 ครั้ง", S.pulls >= 10, "pull", 500],
    ...[1, 5, 10, 25, 50, 100].map((n) => [
      "ผ่านด่านที่ " + n,
      S.stage > n,
      "s" + n,
      300 + n * 10,
    ]),
  ];
}
function available() {
  return missions().some(([, ok, id]) => ok && !S.claims.includes(id));
}
function quests() {
  panel(
    "พระราชวัง • ภารกิจ",
    resources() +
      missions()
        .map(
          ([title, ok, id, n], i) =>
            `<div class="row">${title}<span>${jewel} ${n}</span>${S.claims.includes(id) ? "รับแล้ว" : ok ? btn("รับรางวัล", `claim(${i})`, "gold") : "ยังไม่สำเร็จ"}</div>`,
        )
        .join(""),
  );
}
function claim(i) {
  let [, ok, id, n] = missions()[i];
  if (ok && !S.claims.includes(id)) {
    S.claims.push(id);
    S.gems += n;
    save();
    renderCity();
    quests();
  }
}
function shop() {
  panel(
    "แลกทอง",
    resources() +
      "<h3>แลก 100 เพชร เป็น 5,000 ทอง</h3>" +
      btn("แลกทอง", "exchange()", "gold"),
    "",
    "compact",
  );
}
function exchange() {
  if (S.gems < 100) return toast("เพชรไม่พอ");
  S.gems -= 100;
  S.gold += 5000;
  save();
  renderCity();
  shop();
}
function bag() {
  panel(
    "กระเป๋า",
    resources() +
      "<h3>เศษยูนิต</h3>" +
      owned()
        .map(
          (i) =>
            `<div class="row">${names[i]} <span>${S.units[i].parts} ชิ้น</span>${btn("เลื่อนขั้น", `detail(${i},"bag()")`)}</div>`,
        )
        .join(""),
  );
}
function stars(u) {
  return u
    ? `<span style="color:${colors[rank(u)]}">${"★".repeat(((u.star - 1) % 5) + 1)} ${u.star}</span>`
    : "";
}
function card(i, action, caption = "", cls = "") {
  let u = S.units[i],
    r = u ? rank(u) : 0;
  return `<button onclick='${action}' class="card ${cls} ${!u ? "locked" : ""} g${r}" style="--frame:${colors[r]}">${art(i)}<strong>${tiers[i]}</strong>${el(elements[i])}<div>${names[i]}<small>${caption || (u ? "Lv." + u.lv + " " + stars(u) : "ยังไม่ได้รับ")}</small></div></button>`;
}
function collection(mode = 0) {
  panel(
    ["ยูนิต", "โรงตีเหล็ก • พัฒนายูนิต", "หอสมุด • สมุดภาพ"][mode] +
      "　" +
      owned().length +
      "/8",
    (mode == 2
      ? "<p>ไฟ → ลม → น้ำ → ไฟ　 แสง ↔ มืด　 ได้เปรียบเพิ่มความเสียหาย 30%</p>"
      : "") +
      '<div class="grid">' +
      (mode === 2 ? names.map((_, i) => i) : owned())
        .map((i) => card(i, `detail(${i},"collection(${mode})")`))
        .join("") +
      "</div>",
  );
}
function detail(i, back) {
  const u = S.units[i],
    { hp, atk, spd } = stats(i);
  panel(
    names[i] + " • " + tiers[i],
    `<section class="detail">${art(i, 1)}<div>${el(elements[i])} ${elementNames[elements[i]]}　${u ? grades[rank(u)] + " " + stars(u) : "ยังไม่ได้รับ"}
<h3>HP ${hp}　 ATK ${atk}　 SPD ${spd}</h3>
<p><b>${skills[i]}</b> · คูลดาวน์ 3 รอบ<br>${effects[i]}</p>
<p><b>${ults[i]}</b> · เกจ 100%<br>โจมตีทั้งหมด ${ultimate(i)}%</p>
<p><b>ติดตัว</b> · ${passive[i]}</p>
${u ? resources() + `<p>Lv. ${u.lv}/${cap(u)}　 เศษยูนิต ${u.parts} ชิ้น</p>${btn(u.lv >= cap(u) ? "เลเวลเต็ม" : "อัปเลเวล " + coin + num(100 * u.lv), `upgrade(${i},0)`, "gold")}${btn(u.star == 30 ? "ดาวเต็ม" : "เลื่อนขั้น • 10 ชิ้น", `upgrade(${i},1)`)}` : btn("อัญเชิญ", "summon()")}</div></section>`,
    back,
  );
  detail.back = back;
}
function ultimate(i) {
  return [230, 300, 210, 200, 310, 170, 180, 240][i];
}
function upgrade(i, r) {
  let u = S.units[i];
  if (r) {
    if (u.star >= 30) return toast("ดาวเต็มแล้ว");
    if (u.parts < 10) return toast("ต้องใช้เศษยูนิต 10 ชิ้น");
    u.parts -= 10;
    u.star++;
  } else {
    if (u.lv >= cap(u)) return toast("เลื่อนขั้นเพื่อเพิ่มเพดานเลเวล");
    if (S.gold < u.lv * 100) return toast("ทองไม่พอ");
    S.gold -= u.lv++ * 100;
  }
  save();
  renderCity();
  detail(i, detail.back);
}
function team(slot = 0, back = "") {
  panel(
    "จัดทีม • เลือกตำแหน่ง",
    `<div class="grid six">${S.team.map((id, n) => card(id, `team(${n},team.back)`, n == 5 ? "ผู้ช่วย" : "ตำแหน่ง " + (n + 1), slot == n ? "chosen" : "")).join("")}</div><h3>${slot === 5 ? "ผู้ช่วย" : "ตำแหน่ง " + (slot + 1)} • เลือกยูนิตด้านล่างเพื่อเปลี่ยนหรือสลับ</h3><p>ผู้ช่วยให้บัฟตั้งแต่เริ่ม และลงสนามแทนเพื่อนคนแรกที่ล้ม</p><div class="grid six">${owned()
      .map((i) =>
        card(
          i,
          `assign(${slot},${i})`,
          S.team.includes(i)
            ? S.team.indexOf(i) == 5
              ? "ผู้ช่วย"
              : "ช่อง " + (S.team.indexOf(i) + 1)
            : "สำรอง",
        ),
      )
      .join("")}</div>`,
    back,
  );
  team.back = back;
}
function assign(slot, i) {
  const old = S.team.indexOf(i);
  if (old >= 0) S.team[old] = S.team[slot];
  S.team[slot] = i;
  save();
  renderCity();
  team(slot, team.back);
}
function summon(result = []) {
  panel(
    "วิหารอัญเชิญ",
    resources() +
      (result.length
        ? `<div class="grid ${result.length === 1 ? "one" : "five"}">${result.map(([i, tag]) => card(i, `detail(${i},"summon()")`, tag)).join("")}</div>`
        : `<section class="banner">${art(1, 1)}<div><h1>UR • Eirlys</h1>วาลคีรีแห่งแสง</div></section>`) +
      `<p>R 50%　 SR 32%　 SSR 15%　 UR 3%<br>ยูนิตซ้ำเปลี่ยนเป็นเศษ 10 ชิ้น</p>${btn("อัญเชิญ 1 ครั้ง " + jewel + " 300", "pull(1)")}${btn("อัญเชิญ 10 ครั้ง " + jewel + " 2,700", "pull(10)", "gold")}`,
  );
}
function pull(n) {
  let cost = n === 1 ? 300 : 2700;
  if (S.gems < cost) return toast("เพชรไม่พอ รับเพิ่มจากภารกิจหรือผจญภัย");
  S.gems -= cost;
  S.pulls += n;
  let results = Array.from({ length: n }, () => {
    let r = Math.random(),
      tier = r < 0.03 ? "UR" : r < 0.18 ? "SSR" : r < 0.5 ? "SR" : "R",
      i = tiers.indexOf(tier);
    if (Math.random() < 0.5) i = tiers.lastIndexOf(tier);
    let duplicate = !!S.units[i];
    if (duplicate) S.units[i].parts += 10;
    else S.units[i] = { lv: 1, parts: 0, star: 1 };
    return [i, duplicate ? "เศษ +10" : "ใหม่!"];
  });
  save();
  renderCity();
  summon(results);
}
let B, timer;
const beastNames = ["หมาป่าเหมันต์", "อสูรเพลิง", "อัศวินรัตติกาล"];
function prepare(training) {
  panel(
    training ? "ลานประลอง • ฝึกซ้อม" : "ผจญภัย • ด่านที่ " + S.stage,
    `<p>${training ? "ทดสอบทีมโดยไม่เสียทรัพยากรและไม่ได้รับรางวัล" : "รางวัลชัยชนะ　" + coin + num(800 + S.stage * 100) + "　" + jewel + " 150"}</p><div class="grid six">${S.team.map((id, n) => card(id, `team(${n},"prepare(${training})")`, n === 5 ? "ผู้ช่วย" : "Lv. " + S.units[id].lv)).join("")}</div><p>ต่อสู้อัตโนมัติตามความเร็ว • เกจเต็มใช้ท่าไม้ตายก่อนสกิล</p>${btn("จัดทีม", `team(0,'prepare(${training})')`)}${btn("เริ่มต่อสู้", `start(${training})`, "gold")}`,
  );
}
function start(training = false) {
  clearTimeout(timer);
  let has = (i) => S.team.includes(i),
    stage = S.stage;
  let party = S.team.map((id, slot) => {
    let { hp, atk, spd } = stats(id);
    hp = Math.round(hp * (1 + has(1) * 0.15 + has(7) * 0.1));
    return {
      id,
      slot,
      hp,
      max: hp,
      atk: atk * (1 + has(0) * 0.08 + has(6) * 0.05),
      spd: spd + has(2) * 10,
      name: names[id],
      e: elements[id],
      enemy: false,
    };
  });
  let m = training ? 1.5 : 1 + 0.16 * (stage - 1),
    foes = Array.from({ length: 5 }, (_, slot) => {
      let id = (slot + stage) % 3,
        hp = Math.round((650 + id * 90) * m);
      return {
        id,
        slot,
        hp,
        max: hp,
        atk: (80 + id * 10) * m,
        spd: 80 + slot * 9,
        name: beastNames[id],
        e: [2, 0, 4][id],
        enemy: true,
      };
    });
  B = {
    training,
    round: 0,
    units: party
      .concat(foes)
      .map((u) => ({ ...u, rage: 0, ready: 1, pose: 2 })),
    queue: [],
    paused: false,
    has,
    msg: "เริ่มการต่อสู้",
  };
  paperMotion.fly(() => {
    modal.close();
    draw();
  }, () => schedule(600));
}
function schedule(t) {
  clearTimeout(timer);
  if (!B.paused) timer = setTimeout(turn, t / S.speed);
}
function alive(enemy) {
  return B.units
    .filter((u) => u.enemy === enemy && u.slot < 5 && u.hp > 0)
    .sort((a, b) => a.slot - b.slot);
}
function heal(u, n) {
  u.hp = Math.min(u.max, u.hp + Math.round(n));
}
function advantage(a, b) {
  return [1, 2, 0, 4, 3][a] === b ? 1.3 : 1;
}
function turn() {
  if (!B || B.paused) return;
  B.cut = null;
  for (let u of B.units) {
    u.damage = 0;
    u.pose = u.hp ? 2 : 6;
    if (!u.hp && !u.enemy && u.slot < 5 && B.units[5].slot === 5) {
      B.units[5].slot = u.slot;
      u.slot = 6;
      B.msg = "ผู้ช่วย " + B.units[5].name + " ลงสนาม";
      draw();
      schedule(950);
      return;
    }
  }
  if (!alive(true).length || !alive(false).length)
    return finish(!alive(true).length);
  if (!B.queue.length) {
    B.round++;
    B.queue = [...alive(false), ...alive(true)].sort((a, b) => b.spd - a.spd);
  }
  const a = B.queue.shift();
  if (!a.hp) return schedule(1);
  if (a.frozen) {
    a.frozen = false;
    B.msg = a.name + " ถูกแช่แข็ง";
    draw();
    return schedule(550);
  }
  const { id, enemy } = a,
    ult = a.rage >= 100,
    skill = !ult && B.round >= a.ready;
  let targets = alive(!enemy),
    power = 1;
  a.pose = ult || skill ? 4 : 3;
  B.msg =
    a.name +
    " • " +
    (ult
      ? enemy
        ? "พิโรธ"
        : ults[id]
      : skill
        ? enemy
          ? "จู่โจม"
          : skills[id]
        : "โจมตีปกติ");
  if (ult) {
    a.rage = 0;
    power = enemy ? 1.4 : ultimate(id) / 100;
    if (!enemy && S.cut) B.cut = a;
  } else {
    a.rage = Math.min(100, a.rage + (skill ? 35 : 40));
    if (skill) {
      a.ready = B.round + 3;
      power = enemy ? 1.45 : [1.25, 1.2, 2.2, 1.3, 2.5, 1.8, 0.8, 1.6][id];
      if (!enemy && id === 2) targets.sort((a, b) => a.hp - b.hp);
      if (!enemy && id === 3)
        alive(false).forEach((u) => heal(u, u.max * 0.12));
    }
    targets = targets.slice(
      0,
      skill && !enemy ? [2, 5, 1, 1, 1, 1, 5, 1][id] : 1,
    );
  }
  for (let t of targets) {
    let crit = Math.random() < 0.08 + (!enemy && B.has(4) ? 0.15 : 0);
    let damage = Math.round(
      a.atk *
        power *
        advantage(a.e, t.e) *
        (crit ? 1.5 : 1) *
        (enemy && B.has(5) ? 0.94 : 1),
    );
    t.damage = (crit ? "✦ " : "") + damage;
    t.hp = Math.max(0, t.hp - damage);
    t.pose = t.hp ? 5 : 6;
    t.rage = Math.min(100, t.rage + 15);
    if (skill && !enemy) {
      if (id === 4) heal(a, damage * 0.3);
      if (id === 5) t.atk *= 0.85;
      if (id === 7) t.frozen = true;
    }
    if (!t.hp && !t.enemy && B.has(3))
      alive(false).forEach((u) => heal(u, u.max * 0.08));
  }
  draw();
  schedule(B.cut ? 1550 : 780);
}
function draw() {
  main.innerHTML = `<section class="field">
<div class="battleTop">${btn(icon("chevron-left"), "retreat()")}<b>${B.training ? "ฝึกซ้อม" : "ด่าน " + S.stage}　•　รอบ ${B.round || 1}</b>${btn(S.speed + "×", "speed()")}${btn(icon(B.paused ? "play" : "pause"), "pauseBattle()")}</div>
${B.units
  .filter((u) => u.slot < 5)
  .map((u) => {
    let x = [34, 34, 14, 14, 14][u.slot],
      y = [43, 73, 29, 56, 83][u.slot];
    return `<div class="fighter pose${u.pose} ${u.enemy ? "enemy" : ""}" style="left:${u.enemy ? 100 - x : x}%;top:${y}%;z-index:${y}">
${u.enemy ? art("m", u.id) : art(u.id, u.pose)}
${u.hp ? `<div class="meter">${el(u.e)}<div style="width:${(100 * u.hp) / u.max}%"></div><div style="width:${u.rage}%"></div></div>` : ""}
${u.damage ? `<strong>−${u.damage}</strong>` : ""}</div>`;
  })
  .join("")}
<div class="log">${B.paused ? "หยุดชั่วคราว" : B.msg}</div>
${B.cut ? `<div class="cut" style="animation-duration:${1.5 / S.speed}s">${art(B.cut.id, 1)}<h1>${ults[B.cut.id]}</h1></div>` : ""}</section>`;
}
function pauseBattle() {
  B.paused = !B.paused;
  draw();
  schedule(300);
}
function speed() {
  S.speed = S.speed === 4 ? 1 : S.speed * 2;
  save();
  draw();
}
function retreat() {
  clearTimeout(timer);
  B = null;
  paperMotion.fly(lobby);
}
function finish(win) {
  let { training } = B,
    n = S.stage;
  B = null;
  let gold = win ? 800 + n * 100 : 250,
    gems = win ? 150 : 30;
  if (!training) {
    S.gold += gold;
    S.gems += gems;
    if (win) {
      S.stage++;
      S.won++;
    }
    save();
  }
  panel(
    win ? "ชัยชนะ" : "พ่ายแพ้",
    art(S.team[0], win ? 7 : 5) +
      `<h3>${training ? "จบการฝึกซ้อม" : "ด่าน " + n + "　" + coin + num(gold) + "　" + jewel + gems}</h3>` +
      btn("กลับเมือง", "dismissPanel()") +
      btn(
        training ? "ฝึกอีกครั้ง" : win ? "ด่านถัดไป" : "ลองอีกครั้ง",
        `prepare(${training})`,
        "gold",
      ),
    "",
    "compact",
  );
}
lobby();
