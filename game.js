import {icon} from './icons.js';
import {elements,heroes,heroMap,portrait,chibi,formations,materials,recipes,stageInfo,readState,storageKey,skillsByHero,skillLabels,skillDescription,resonancesByHero,summonRates,summonTier} from './data.js';

const state = readState();
const main = document.querySelector('#main');
const dock = document.querySelector('#dock');
const topbar = document.querySelector('#topbar');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const fmt = value => Math.floor(value).toLocaleString('en-US');
const nav = [
  ['campaign','swords','ตะลุยด่าน'],['team','users','จัดทีม'],['collection','cards','ตัวละคร'],
  ['summon','spark','อัญเชิญ'],['forge','hammer','โรงตีเหล็ก'],['inventory','bag','คลังเก็บของ']
];
const labels = Object.fromEntries(nav.map(([page,,label])=>[page,label]));
const limits = {energy:120,assist:50};
const tierColors = {C:'#c4c9d3',R:'#91c2ff',SR:'#c494ff',SSR:'#ffd489'};
const commonFarmDropRate = .10;
const commonFarmPool = heroes.filter(hero=>hero.tier==='C');
let page = 'campaign';
let raceFilter = 'all';
let chosenStage = state.stage;
let toastTimeout;
let battle;
let farmTimer;
let audioContext;
let summoning = false;

function save() { localStorage.setItem(storageKey,JSON.stringify(state)); }
function notify(message) {
  toast.innerHTML = icon('spark',18) + '<span>'+message+'</span>';
  if (!toast.matches(':popover-open')) toast.showPopover();
  toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(()=>{toast.classList.remove('visible');toast.hidePopover();},2850);
}
function playSound(kind) {
  if (!state.sound) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    audioContext ||= new Audio();
    if (audioContext.state === 'suspended') audioContext.resume().catch(()=>{});
    const sounds = {attack:[140,85],skill:[385,125],pull:[320,740],win:[440,880],click:[490,450]};
    const [start,end] = sounds[kind] || sounds.click;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    osc.connect(gain).connect(audioContext.destination);
    osc.type = kind === 'attack' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(start,now);
    osc.frequency.exponentialRampToValueAtTime(end,now+.25);
    gain.gain.setValueAtTime(.06,now);
    gain.gain.exponentialRampToValueAtTime(.001,now+.3);
    osc.start(now);
    osc.stop(now+.31);
  } catch {}
}
function action(name, label, glyph, classes='secondary', attrs='') {
  return `<button class="button ${classes}" data-action="${name}" ${attrs}>${glyph?icon(glyph,18):''}<span>${label}</span></button>`;
}
function goto(next) {
  if (!labels[next]) return;
  page = next;
  render();
  window.scrollTo(0,0);
}
function update() { save(); render(); }
function chrome() {
  const destinations = [
    ['campaign','swords','ผจญภัย','#f8c370'],['team','users','จัดทีม','#69d6bd'],['collection','cards','ตัวละคร','#9ebaff'],
    ['summon','spark','อัญเชิญ','#d0a6ff'],['forge','hammer','โรงตีเหล็ก','#ffae8e'],['inventory','bag','คลัง','#8ee2dc']
  ];
  dock.innerHTML = destinations.map(([key,glyph,label,color])=>`<button class="game-tile ${page===key?'active':''}" data-action="page" data-page="${key}" ${page===key?'aria-current="page"':''} style="--tile:${color}"><span class="tile-emblem">${icon(glyph,24)}</span><strong>${label}</strong></button>`).join('');
  topbar.innerHTML = `
    <button class="profile adventurer" data-action="profile">
      <span class="avatar"><img src="assets/hero-0.webp" alt=""></span><span class="profile-info"><strong>นักผจญภัย</strong><small>LV. ${state.level}</small><i><b style="width:${state.xp}%"></b></i></span>
    </button>
    <button class="game-logo" data-action="page" data-page="campaign" aria-label="Craft & Conflict"><span>${icon('swords',23)}</span><strong>Craft <b>&amp;</b> Conflict</strong></button>
    <div class="wallet">
      <button class="wallet-item energy" data-action="energy" title="พลังงาน">${icon('bolt',18)}<b>${state.energy}<em>/${limits.energy}</em></b><span class="wallet-plus">+</span></button>
      <button class="wallet-item gold" data-action="page" data-page="inventory" title="ทอง">${icon('coin',18)}<b>${fmt(state.gold)}</b></button>
      <button class="wallet-item gems" data-action="page" data-page="summon" title="เพชร">${icon('gem',18)}<b>${fmt(state.gems)}</b><span class="wallet-plus">+</span></button>
      <button class="hud-settings" data-action="settings" aria-label="ตั้งค่า">${icon('settings',19)}</button>
    </div>`;
}

function heading(eyebrow,title,description,extra='') {
  return `<div class="page-heading"><div><div class="eyebrow"><i></i>${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${extra}</div>`;
}
function sectionHeading(glyph,title,subtitle,extra='') {
  return `<div class="section-heading"><div class="section-title"><div class="section-symbol">${icon(glyph,21)}</div><div><h2>${title}</h2><p>${subtitle}</p></div></div>${extra}</div>`;
}
function stats(id) {
  const hero = heroMap[id];
  const unit = state.owned[id];
  const multiplier = 1 + .1*(unit.rank-1) + .09*(unit.stars-1);
  const result = {attack:Math.round((hero.attack+unit.level*9)*multiplier),hp:Math.round((hero.hp+unit.level*24)*multiplier),chance:0};
  for (const gearId of Object.values(unit.gear)) {
    const item = state.gear.find(gear=>gear.uid===gearId);
    const recipe = recipes.find(recipe=>recipe.id===item?.recipe);
    if (!recipe) continue;
    result.attack += recipe.attack;
    result.hp += recipe.hp;
    result.chance += recipe.chance;
  }
  return result;
}
function activeTeam() { return state.team.filter(Boolean); }
function teamPower() {
  const mainPower = activeTeam().reduce((power,id)=>{
    const unit = stats(id);
    return power + unit.attack*3 + unit.hp*.73;
  },0);
  return state.assist.filter(Boolean).reduce((power,id)=>{
    const unit = stats(id);
    return power + unit.attack*.20*3 + unit.hp*.18*.73;
  },mainPower);
}
function synergy() {
  const picks = activeTeam().map(id=>heroMap[id]);
  const elementCounts = {};
  const raceCounts = {};
  for (const hero of picks) {
    elementCounts[hero.element] = (elementCounts[hero.element] || 0)+1;
    raceCounts[hero.race] = (raceCounts[hero.race] || 0)+1;
  }
  const matched = Object.entries(elementCounts).filter(([,count])=>count>=2);
  return {matched,diverse:Object.keys(elementCounts).length===5,
    sharedRace:Object.entries(raceCounts).filter(([,count])=>count>=2).map(([race])=>race),
    fusion:elementCounts.fire && elementCounts.frost};
}
function heroCard(id, option={}) {
  const hero = heroMap[id], owned = state.owned[id], element = elements[hero.element];
  const locked = !owned;
  const attrs = option.action || 'hero';
  const values = owned?stats(id):hero;
  return `<button class="hero-card ${locked?'unowned':''} ${option.className||''}" data-action="${attrs}" data-id="${id}" ${option.attrs||''} style="--element:${element.color};--tier:${tierColors[hero.tier]}">
    <span class="portrait-frame">
      <img src="${portrait(hero)}" alt="" draggable="false">
      <span class="hero-shade"></span>
      <span class="tier">${hero.tier}</span><span class="element" title="${element.name}">${icon(element.icon,17)}</span>
      ${owned?`<span class="card-level">Lv. ${owned.level}</span>`:''}
    </span>
    <span class="hero-info"><span class="stars">${owned?'★'.repeat(owned.stars):'◇'}</span><strong>${hero.name}</strong><small>${hero.role}<b>${owned?`ขั้น ${owned.rank}`:'ยังไม่มี'}</b></small>
    <span class="card-stats"><span title="พลังโจมตี">${icon('sword',12)} ${fmt(values.attack)}</span><span title="ความเร็ว">${icon('bolt',12)} ${hero.speed}</span></span></span>
    </button>`;
}
function emptyCard(slot, assist=false) {
  const locked = assist && state.level < limits.assist;
  return `<button class="assist-card ${assist?'':'empty-card'}" data-action="${locked?'assist-lock':'slot'}" data-slot="${slot}" data-assist="${assist}" aria-label="${locked?'ผู้ช่วยปลดล็อกเลเวล 50':'เลือกตัวละคร'}">
    <span class="lock-diamond"><i>${icon(locked?'lock':'plus',21)}</i></span><strong>${assist?'ผู้ช่วย '+(slot+1):'ช่อง '+(slot+1)}</strong><small>${locked?'ปลดล็อก Lv. 50':'เลือกตัวละคร'}</small>
  </button>`;
}
function campaign() {
  const stage = stageInfo(state.stage);
  const chapterCleared = Math.max(0,Math.min(10,state.cleared-(stage.chapter-1)*10+1));
  const format = formations.find(item=>item.id===state.formation);
  const farmStage = farmTimer?.index ?? Math.max(0,state.cleared);
  return `
    <section class="adventure">
      <div class="quest">
        <div class="quest-kicker"><span>✦</span> บทที่ ${String(stage.chapter).padStart(2,'0')} <span>✦</span></div>
        <h1>${stage.chapterName}</h1>
        <p>${stage.bright?'เส้นทางใหม่เริ่มต้นที่นี่ ออกสำรวจอาณาจักรเอเธอร์':'ตามหาต้นตอของรอยแยกที่กลืนกินอาณาจักรเอเธอร์'}</p>
        <div class="quest-route"><span class="route-emblem">${icon('map',21)}</span><div><small>ด่าน ${stage.code}</small><strong>${stage.title}</strong></div><button class="route-map" data-action="map" aria-label="เปิดแผนที่ด่าน">${icon('chevron',19)}</button></div>
        <div class="quest-actions">${action('battle-start','ออกผจญภัย','swords','primary',`data-stage="${stage.index}"`)}${action('farm',farmTimer?'กำลังฟาร์ม '+stageInfo(farmStage).code:'ฟาร์ม','target','glass',`data-stage="${farmStage}"`)}</div>
        <button class="route-progress" data-action="map"><span>แผนที่ด่าน</span><span class="route-dots">${Array.from({length:10},(_,index)=>`<i class="${index<chapterCleared?'past':index===chapterCleared?'current':''}"></i>`).join('')}</span><b>${chapterCleared}/10</b></button>
      </div>
      <div class="region-stamp">${icon(stage.bright?'sun':'moon',16)} <span>${stage.bright?'ชายแดนแห่งเอเธอร์':'เขตรอยแยกแห่งเอเธอร์'}</span></div>
    </section>
    <section class="travel-party">
      <div class="travel-heading"><div class="travel-title"><span class="crest">${icon('users',22)}</span><div><h2>กองผจญภัย</h2><p>${icon('swords',13)} พลังทีม <b>${fmt(teamPower())}</b><i></i>${format.name}</p></div></div><button class="outline-button team-link" data-action="page" data-page="team">${icon('grid',17)} จัดทีม ${icon('chevron',15)}</button></div>
      <div class="team-board"><div class="main-squad">${state.team.map((id,index)=>id?heroCard(id):emptyCard(index)).join('')}</div><div class="assist-squad">${state.assist.map((id,index)=>id?heroCard(id):emptyCard(index,true)).join('')}</div></div>
    </section>`;
}

function team() {
  const current = formations.find(item=>item.id===state.formation);
  const combo = synergy();
  const dotGrid = formation => `<span class="formation-dots">${formation.points.map(([row,col],index)=>`<i style="--r:${row};--c:${col}">${index+1}</i>`).join('')}</span>`;
  return `
    ${heading('FORMATION','จัดทีม','วางตำแหน่งนักรบ เลือกฟอร์เมชัน และสร้างคอมโบธาตุ')}
    <section class="team-section panel">
      ${sectionHeading('users','ทีมลงสนาม',`<span>พลังต่อสู้ <b>${fmt(teamPower())}</b></span><i></i><span>${activeTeam().length}/5 ตัวละคร</span>`)}
      <div class="team-board"><div class="main-squad">${state.team.map((id,index)=>id?heroCard(id,{action:'slot',attrs:`data-slot="${index}"`}):emptyCard(index)).join('')}</div><div class="assist-squad">${state.assist.map((id,index)=>id?heroCard(id,{action:'slot',attrs:`data-slot="${index}" data-assist="true"`}):emptyCard(index,true)).join('')}</div></div>
    </section>
    <div class="tactics-grid">
      <section class="panel">
        ${sectionHeading('grid','ฟอร์เมชัน',`ตำแหน่งแถวบนสุดคือแนวหน้า · ${current.bonus}`)}
        <div class="formation-options">${formations.map(formation=>`<button class="formation-option ${formation.id===state.formation?'selected':''}" data-action="formation" data-id="${formation.id}">${dotGrid(formation)}<strong>${formation.name}</strong><small>${formation.bonus}</small></button>`).join('')}</div>
        <p class="panel-note">นักรบแนวหน้าช่วยเพิ่มพลังโจมตี ผู้พิทักษ์แนวหน้าช่วยลดความเสียหายที่ทีมได้รับ</p>
      </section>
      <section class="panel">
        ${sectionHeading('spark','คอมโบทีม','โบนัสมีผลในการต่อสู้')}
        <div class="combo-list">
          ${combo.diverse?`<div>${icon('spark',20)}<span><strong>พันธะห้าธาตุ</strong><small>ครบ 5 ธาตุ · เพิ่มโจมตี 18%</small></span></div>`:''}
          ${combo.matched.map(([element,count])=>`<div>${icon(elements[element].icon,20)}<span><strong>พลัง${elements[element].name} ×${count}</strong><small>ตัวละครธาตุนี้โจมตี +${count*9}%</small></span></div>`).join('')}
          ${combo.fusion?`<div>${icon('fire',20)}<span><strong>อัคคีเหมันต์</strong><small>ไฟ + น้ำแข็ง · สกิลหมู่โจมตีเพิ่ม 15%</small></span></div>`:''}
          ${combo.sharedRace.map(race=>`<div>${icon('shield',20)}<span><strong>พันธะ${race}</strong><small>ลดความเสียหายที่ทีมได้รับ 8%</small></span></div>`).join('')}
          ${!combo.diverse&&!combo.matched.length&&!combo.fusion&&!combo.sharedRace.length?'<p>ลองเลือกนักรบธาตุเดียวกันหรือจัดให้ครบทั้งห้าธาตุ</p>':''}
        </div>
      </section>
    </div>`;
}
function collection() {
  const races = [...new Set(heroes.map(hero=>hero.race))];
  return `
    ${heading('COLLECTION','สมุดตัวละคร','สะสมนักรบทั้ง 7 เผ่า แล้วพัฒนาพวกเขาด้วยการอัปเลเวล ขั้น และดาว',`<div class="outline-button readout">${icon('cards',18)} ${Object.keys(state.owned).length} / ${heroes.length} ตัวละคร</div>`)}
    <div class="filter-row">${[['all','ทั้งหมด'],...races.map(race=>[race,race])].map(([id,name])=>`<button data-action="race" data-id="${id}" class="${raceFilter===id?'selected':''}">${name}</button>`).join('')}</div>
    <div class="collection-grid">${heroes.filter(hero=>raceFilter==='all'||hero.race===raceFilter).map(hero=>heroCard(hero.id)).join('')}</div>`;
}
function summon() {
  return `
    ${heading('SUMMON','อัญเชิญ','เรียกนักรบจากรอยแยก ตัวละครที่ซ้ำจะกลายเป็นเศษสำหรับอัปดาว')}
    <div class="summon-banner">
      <div class="summon-art"><img src="assets/hero-0.webp" alt=""><img src="assets/hero-8.webp" alt=""><img src="assets/hero-10.webp" alt=""></div>
      <div class="summon-content"><div class="chapter-label"><span>◆</span> ตู้ถาวร</div><h2>พันธสัญญาแห่งดวงดาว</h2><p>อัญเชิญได้ทุกเผ่า · การันตีตัวละคร SSR ภายใน 20 ครั้ง</p>
      <div class="pity"><div><span>การันตี SSR</span><strong>${state.pity} / 20</strong></div><div class="progress-track"><i style="width:${state.pity*5}%"></i></div></div>
      <div class="hero-actions">${action('pull','อัญเชิญ 1 ครั้ง · 160','gem','glass','data-count="1"')}${action('pull','อัญเชิญ 10 ครั้ง · 1,440','spark','primary','data-count="10"')}</div><button class="text-button" data-action="rates">ดูอัตราการอัญเชิญ ${icon('chevron',14)}</button></div>
    </div>`;
}
function materialItems() {
  return Object.entries(materials).map(([key,material])=>`<div class="material"><span class="item-icon" style="--item:${material.color}">${icon(material.icon,25)}</span><span><strong>${material.name}</strong><small>${fmt(state.mats[key])} ชิ้น</small></span></div>`).join('');
}
function forge() {
  return `
    ${heading('FORGE','โรงตีเหล็ก','นำวัตถุดิบจากการลงด่านมาสร้างอุปกรณ์และสวมใส่ให้ตัวละคร')}
    <div class="material-row">${materialItems()}</div>
    <div class="recipe-grid">${recipes.map(recipe=>`<article class="panel recipe">
      <span class="item-icon">${icon(recipe.icon,34)}</span><span class="english-label">${recipe.slot}</span><h2>${recipe.name}</h2>
      <p>${[recipe.attack?'โจมตี +'+recipe.attack:'',recipe.hp?'พลังชีวิต +'+recipe.hp:'',recipe.chance?'คริติคอล +10%':''].filter(Boolean).join(' · ')}</p>
      <ul>${Object.entries(recipe.cost).map(([key,qty])=>`<li><span>${materials[key].name}</span><b class="${state.mats[key]<qty?'short':''}">${state.mats[key]} / ${qty}</b></li>`).join('')}</ul>
      ${action('craft','คราฟท์ · '+fmt(recipe.gold)+' ทอง','hammer','primary',`data-id="${recipe.id}"`)}
    </article>`).join('')}</div>`;
}
function gearOwner(uid) {
  return Object.keys(state.owned).find(id=>Object.values(state.owned[id].gear).includes(uid));
}
function inventory() {
  return `
    ${heading('INVENTORY','คลังเก็บของ','ตรวจสอบวัตถุดิบ อุปกรณ์ และเศษตัวละครของคุณ')}
    <div class="material-row">${materialItems()}</div>
    <div class="tactics-grid"><section class="panel">
    ${sectionHeading('bag','อุปกรณ์',state.gear.length+' ชิ้นที่คราฟท์แล้ว')}
    <div class="item-list">${state.gear.map(item=>{
      const recipe = recipes.find(recipe=>recipe.id===item.recipe), owner = gearOwner(item.uid);
      return `<div class="item-row"><span class="item-icon">${icon(recipe.icon,22)}</span><span><strong>${recipe.name}</strong><small>${owner?'สวมใส่โดย '+heroMap[owner].name:'พร้อมสวมใส่'}</small></span>${action('equip-picker','เลือกผู้สวม',null,'secondary',`data-id="${item.uid}"`)}</div>`;
    }).join('')||'<p>คราฟท์อุปกรณ์ที่โรงตีเหล็กเพื่อเพิ่มพลังให้ทีม</p>'}</div>
    </section><section class="panel">${sectionHeading('cards','เศษตัวละคร','ใช้เศษของตัวละครนั้นในการอัปดาว')}<div class="item-list">${Object.entries(state.owned).filter(([,unit])=>unit.shards).map(([id,unit])=>`<div class="item-row"><img class="mini-portrait" src="${portrait(heroMap[id])}" alt=""><span><strong>${heroMap[id].name}</strong><small>${unit.shards} เศษ</small></span></div>`).join('')||'<p>ได้รับเศษเมื่ออัญเชิญตัวละครซ้ำ</p>'}</div></section></div>`;
}
const views = {campaign,team,collection,summon,forge,inventory};
function render() {
  document.body.dataset.world = stageInfo(state.stage).bright?'day':'rift';
  document.body.dataset.screen = page;
  chrome();
  main.innerHTML = views[page]();
}

function openDialog(title,body,wide=false) {
  dialog.className = wide?'dialog-wide':'';
  dialog.innerHTML = `<div class="dialog-header"><h2 id="dialog-title">${title}</h2><button class="icon-button" data-action="close" aria-label="ปิด">${icon('x',21)}</button></div><div class="dialog-body">${body}</div>`;
  if (!dialog.open) dialog.showModal();
}
function closeDialog() {
  if (summoning) return;
  if (battle?.timer) clearTimeout(battle.timer);
  battle = undefined;
  dialog.close();
}
dialog.addEventListener('cancel', event=>{
  event.preventDefault();
  closeDialog();
});

function mapDialog() {
  const index = Math.min(state.cleared+1,Math.max(0,chosenStage));
  const selected = stageInfo(index);
  const chapterStart = (selected.chapter-1)*10;
  const canAdvance = chapterStart+10 <= state.cleared+1;
  openDialog('แผนที่ด่าน',`
    <div class="map-heading"><button class="icon-button" data-action="map-chapter" data-stage="${chapterStart-10}" ${chapterStart===0?'disabled':''} aria-label="บทก่อนหน้า">‹</button><div><div class="english-label">CHAPTER ${String(selected.chapter).padStart(2,'0')}</div><h3>${selected.chapterName}</h3></div><button class="icon-button" data-action="map-chapter" data-stage="${chapterStart+10}" ${!canAdvance?'disabled':''} aria-label="บทถัดไป">›</button></div>
    <div class="stage-grid">${Array.from({length:10},(_,offset)=>{
      const stage = stageInfo(chapterStart+offset);
      return `<button class="${stage.index===index?'selected':''}" data-action="map-stage" data-stage="${stage.index}" ${stage.index>state.cleared+1?'disabled':''}>${stage.index<=state.cleared?icon('shield',16):stage.index===state.cleared+1?icon('target',16):icon('lock',16)}<strong>${stage.code}</strong><small>${stage.title}</small></button>`;
    }).join('')}</div>
    <div class="selected-stage"><div><p>${selected.code} · ${selected.title}</p><small>วัตถุดิบหลัก ${materials[selected.preferred].name}</small></div><div class="dialog-actions">${action('farm','ฟาร์ม','target','secondary',`data-stage="${index}"`)}${action('battle-start','ต่อสู้','swords','primary',`data-stage="${index}"`)}</div></div>`,true);
}
function slotDialog(index,assist) {
  const ids = assist?state.assist:state.team;
  const other = assist?state.team:state.assist;
  openDialog((assist?'ผู้ช่วย ':'ตำแหน่ง ')+(index+1), `
    <p class="dialog-copy">${assist?'ผู้ช่วยเสริมพลังโจมตีและพลังชีวิตให้ทีม':'เลือกนักรบเพื่อสลับตำแหน่งในทีม'}</p>
    <div class="picker-grid">${Object.keys(state.owned).map(id=>heroCard(id,{action:'assign',className:ids[index]===id?'selected':'',attrs:`data-slot="${index}" data-assist="${assist}"`})).join('')}</div>
    ${other.some(Boolean)?'<p class="panel-note">หากเลือกตัวละครที่อยู่ในอีกกลุ่ม เกมจะย้ายหรือสลับตำแหน่งให้</p>':''}
    <div class="dialog-actions">${ids[index]?action('unassign','เว้นตำแหน่ง','x','secondary',`data-slot="${index}" data-assist="${assist}"`):''}</div>`,true);
}
function assign(id,index,assist) {
  if (assist && state.level<limits.assist) return;
  const group = assist?state.assist:state.team;
  const other = assist?state.team:state.assist;
  const old = group.indexOf(id), otherIndex = other.indexOf(id);
  if (old>=0) group[old]=group[index];
  if (otherIndex>=0) {
    if (assist && !group[index] && activeTeam().length===1) return notify('ต้องมีนักรบลงสนามอย่างน้อย 1 ตัว');
    other[otherIndex]=group[index];
  }
  group[index] = id;
  closeDialog();
  update();
  notify('อัปเดตตำแหน่งทีมแล้ว');
}
const equipmentSlots = [['มือ','sword'],['เกราะ','shield'],['เครื่องราง','gem']];
const skillGlyph = {basic:'sword',heal:'plus',guard:'shield',freeze:'snow',area:'spark',strike:'swords',siphon:'moon'};
let heroDemoRun = 0;

function skillIcon(skill,size) {
  return skill.icon
    ? `<img class="skill-art" src="${skill.icon}" width="${size}" height="${size}" alt="">`
    : icon(skillGlyph[skill.type],size);
}

function gearSocket(hero,unit,slot,glyph) {
  const gear = state.gear.find(item=>item.uid===unit?.gear[slot]);
  const recipe = recipes.find(recipe=>recipe.id===gear?.recipe);
  return `<button class="gear-socket ${recipe?'slotted':''}" data-action="hero-gear" data-id="${hero.id}" data-type="${slot}" ${unit?'':'disabled'} aria-label="${slot} · ${recipe?.name||'ช่องว่าง'}">
    <span class="socket-icon">${icon(recipe?.icon||glyph,27)}${recipe?'':`<i>${icon(unit?'plus':'lock',11)}</i>`}</span><strong>${slot}</strong><small>${recipe?.name||'ช่องว่าง'}</small>
  </button>`;
}
function heroDialog(id) {
  const hero = heroMap[id], unit = state.owned[id], element = elements[hero.element];
  const values = unit?stats(id):hero;
  const skills = skillsByHero[id];
  const resonanceLinks = resonancesByHero[id];
  const inTeam = activeTeam();
  const scroll = dialog.querySelector('.showcase-arena')?.dataset.hero===id?dialog.scrollTop:0;
  const upgradeControl = (type,label,value,cost,glyph,locked)=>`<button class="hero-upgrade ${type==='level'?'major':''}" data-action="upgrade" data-id="${id}" data-type="${type}" ${locked?'disabled':''}>
    ${icon(glyph,20)}<span><strong>${label}</strong><small>${value} · ${cost}</small></span>${icon('chevron',14)}
  </button>`;
  openDialog(hero.name,`
    <article class="hero-showcase" style="--hero-tone:${element.color};--hero-rarity:${tierColors[hero.tier]};--sheet-art:url('${portrait(hero)}')">
      <div class="showcase-grid">
        <section class="showcase-art" aria-label="ภาพตัวละคร ${hero.name}">
          <img class="showcase-portrait" src="${portrait(hero)}" alt="">
          <div class="showcase-corner"></div>
          <div class="showcase-arena" data-hero="${id}">
            <strong>${icon('target',13)} ทดลองสกิล</strong>
            <div class="arena-ring"></div>
            <i class="unit-sprite demo-unit ${chibi(hero)?'individual-sprite':''}" style="${heroSpriteStyle(hero,true)}" aria-hidden="true"></i>
            <i class="unit-sprite demo-dummy" style="--sprite-x:5;--sprite-y:0" aria-hidden="true"></i>
            <div class="showcase-demo-effects"></div>
            <small class="demo-message" role="status">เลือกท่าด้านล่าง</small>
          </div>
        </section>
        <aside class="showcase-info">
          <div class="hero-insignia"><span>${icon(element.icon,19)} ${element.name}</span><b>${hero.tier}</b></div>
          <div class="showcase-name"><h3>${hero.name}</h3><p>${hero.title}</p><div class="showcase-race">${hero.race} <i></i> ${hero.role}</div>${unit?`<span class="showcase-stars" aria-label="${unit.stars} ดาว">${'★'.repeat(unit.stars)}${'☆'.repeat(6-unit.stars)}</span>`:''}</div>
          <div class="showcase-stats">
            <span>${icon('sword',18)}<b>${fmt(values.attack)}</b><small>โจมตี</small></span>
            <span>${icon('plus',18)}<b>${fmt(values.hp)}</b><small>พลังชีวิต</small></span>
            <span>${icon('bolt',18)}<b>${hero.speed}</b><small>ความเร็ว</small></span>
          </div>
          <section class="showcase-gear"><h4>${icon('bag',17)} อุปกรณ์</h4><div class="socket-grid">${equipmentSlots.map(([slot,glyph])=>gearSocket(hero,unit,slot,glyph)).join('')}</div></section>
          ${resonanceLinks.length?`<section class="showcase-resonance"><h4>${icon('spark',17)} Resonance</h4><p>ทำงานเมื่อทั้งคู่ลงสนามและคู่ยังมีชีวิต</p>
            ${resonanceLinks.map(link=>{
              const partner = heroMap[link.partner], active = inTeam.includes(id)&&inTeam.includes(partner.id);
              const summary = link.type==='damage'?'ดาเมจ +'+link.percent+'%':'ฟื้นคืนชีพ 1 ครั้ง · HP '+link.percent+'%';
              const detail = link.type==='damage'?'เมื่อทั้งคู่ลงสนามและยังมีชีวิต':'เมื่อถูกโค่นและคู่ยังมีชีวิต · 1 ครั้งต่อคนต่อการต่อสู้';
              return `<button class="resonance-partner ${active?'linked':''}" data-action="hero" data-id="${partner.id}" title="${detail}">
                <img src="${portrait(partner)}" alt=""><span><strong>${partner.name}</strong><small>${summary}</small></span><b>${active?'ทำงาน':'ยังไม่เข้าคู่'}</b>
              </button>`;
            }).join('')}
          </section>`:''}
        </aside>
      </div>
      <section class="showcase-skills" aria-label="สกิลตัวละคร">
        <div class="showcase-skill-list">${skills.map((skill,index)=>`<button class="showcase-skill" data-action="hero-demo" data-id="${id}" data-skill="${index}" aria-pressed="${index===0}" title="${skillDescription(skill)}">
          <span class="skill-emblem">${skillIcon(skill,21)}</span><span><small>${skillLabels[index]} · ${skill.cooldown?'CD '+skill.cooldown:'พร้อมทุกเทิร์น'}</small><strong>${skill.name}</strong></span><i>▶</i>
        </button>`).join('')}</div>
        <p class="showcase-description">${skillDescription(skills[0])}</p>
      </section>
      <footer class="showcase-footer">
        ${unit?`<div class="showcase-level"><span>เลเวลตัวละคร</span><strong>Lv. ${unit.level} <small>/ ${state.level}</small></strong></div><div class="showcase-upgrades">
          ${upgradeControl('level','อัปเลเวล','Lv. '+unit.level,fmt(140+unit.level*32)+' ทอง','plus',unit.level>=state.level)}
          ${upgradeControl('rank','อัปขั้น','ขั้น '+unit.rank,unit.rank*3+' ผลึก + '+fmt(unit.rank*660)+' ทอง','crown',unit.rank>=6)}
          ${upgradeControl('stars','อัปดาว',unit.stars+' ดาว',unit.shards+'/'+Math.max(2,unit.stars)+' เศษ','spark',unit.stars>=6)}
        </div><button class="showcase-deploy" data-action="hero-lineup" data-id="${id}">${icon('users',18)} <span>จัดลงทีม</span></button>`:`<span class="showcase-level">ยังไม่เข้าร่วมทีม</span>${action('summon-page','ไปอัญเชิญ','spark','primary')}`}
      </footer>
    </article>`,true);
  dialog.classList.add('hero-sheet');
  dialog.scrollTop = scroll;
}

async function heroDemo(id,index) {
  const field = dialog.querySelector('.showcase-arena');
  const skill = skillsByHero[id]?.[index];
  if (!field || field.dataset.hero!==id || !skill) return;
  const request = ++heroDemoRun;
  const hero = heroMap[id], color = elements[hero.element].color;
  const layer = field.querySelector('.showcase-demo-effects');
  const message = field.querySelector('.demo-message');
  const actor = {x:32,y:70}, dummy = {x:76,y:70};
  const support = skill.type==='guard'||skill.type==='heal';
  const target = support?actor:dummy;
  field.dataset.demoTarget = support?'ally':'enemy';
  const values = state.owned[id]?stats(id):hero;
  const previewSkill = {...skill,element:hero.element};
  for (const button of dialog.querySelectorAll('.showcase-skill')) button.setAttribute('aria-pressed',String(+button.dataset.skill===index));
  dialog.querySelector('.showcase-description').textContent = skillDescription(skill);
  field.classList.remove('demo-cast','demo-impact');
  layer.innerHTML = battleEffects({moves:[{actor,target,type:skill.type,color}],skill:previewSkill});
  void field.offsetWidth;
  field.classList.add('demo-cast');
  message.textContent = skill.name;
  playSound(index?'skill':'attack');
  await battlePause(300);
  if (request!==heroDemoRun || !field.isConnected) return;
  const amount = skill.type==='guard'?0:Math.round((skill.type==='heal'?values.hp:values.attack)*skill.power);
  layer.innerHTML = battleEffects({effects:[{unit:target,type:skill.type,color,amount}],skill:previewSkill});
  field.classList.remove('demo-cast');
  field.classList.add('demo-impact');
  await battlePause(640);
  if (request!==heroDemoRun || !field.isConnected) return;
  field.classList.remove('demo-impact');
  layer.innerHTML = '';
}

function heroLineup(id) {
  const slotButtons = (group,assist=false)=>group.map((occupant,slot)=>`<button class="lineup-slot ${occupant===id?'selected':''}" data-action="assign" data-id="${id}" data-slot="${slot}" data-assist="${assist}"><span>${assist?'ผู้ช่วย':'ตำแหน่ง'} ${slot+1}</span><strong>${heroMap[occupant]?.name||'ว่าง'}</strong></button>`).join('');
  openDialog('จัด '+heroMap[id].name+' ลงทีม',`<div class="lineup-grid">${slotButtons(state.team)}${state.level>=limits.assist?slotButtons(state.assist,true):''}</div>`);
}
function upgrade(id,type) {
  const unit = state.owned[id];
  if (type==='level') {
    const gold = 140+unit.level*32;
    if (unit.level>=state.level) return notify('เพิ่มเลเวลนักผจญภัยเพื่อปลดล็อกเพดาน');
    if (state.gold<gold) return notify('ทองไม่พอ');
    state.gold -= gold;
  } else if (type==='rank') {
    const crystal = unit.rank*3, gold = crystal*220;
    if (unit.rank>=6) return;
    if (state.mats.crystal<crystal || state.gold<gold) return notify('ทองหรือผลึกรอยแยกไม่พอ');
    state.mats.crystal -= crystal;
    state.gold -= gold;
  } else {
    const shards = Math.max(2,unit.stars);
    if (unit.stars>=6) return;
    if (unit.shards<shards) return notify('เศษตัวละครไม่พอ');
    unit.shards -= shards;
  }
  unit[type]++;
  update();
  heroDialog(id);
  playSound('win');
  notify('พัฒนาตัวละครสำเร็จ');
}
function craft(id) {
  const recipe = recipes.find(item=>item.id===id);
  if (state.gold<recipe.gold || Object.entries(recipe.cost).some(([key,qty])=>state.mats[key]<qty)) return notify('ทองหรือวัตถุดิบไม่พอสำหรับการคราฟท์');
  state.gold -= recipe.gold;
  for (const [key,qty] of Object.entries(recipe.cost)) state.mats[key] -= qty;
  const uid = 'gear-'+Date.now()+'-'+state.gear.length;
  state.gear.push({uid,recipe:id});
  update();
  playSound('win');
  openDialog('คราฟท์สำเร็จ',`<div class="reward-medal">${icon(recipe.icon,42)}</div><h3 class="center">${recipe.name}</h3><div class="dialog-actions center">${action('equip-picker','เลือกผู้สวมใส่','users','primary',`data-id="${uid}"`)}${action('close','เก็บเข้าคลัง',null)}</div>`);
}
function equipPicker(uid) {
  const gear = state.gear.find(item=>item.uid===uid);
  const recipe = recipes.find(recipe=>recipe.id===gear.recipe);
  openDialog(recipe.name,`<p class="dialog-copy">เลือกตัวละครที่จะสวมใส่ อุปกรณ์ในช่องเดิมจะถูกเก็บเข้าคลัง</p><div class="picker-grid">${Object.keys(state.owned).map(id=>heroCard(id,{action:'equip',attrs:`data-gear="${uid}"`})).join('')}</div>`,true);
}
function heroGear(id,slot) {
  const current = state.owned[id].gear[slot];
  const items = state.gear.filter(item=>recipes.find(recipe=>recipe.id===item.recipe).slot===slot);
  openDialog('ช่อง'+slot,`
    ${items.length?`<div class="gear-selection">${items.map(item=>{
      const recipe = recipes.find(recipe=>recipe.id===item.recipe), owner = gearOwner(item.uid);
      const values = [recipe.attack?'โจมตี +'+recipe.attack:'',recipe.hp?'HP +'+recipe.hp:'',recipe.chance?'คริติคอล +'+Math.round(recipe.chance*100)+'%':''].filter(Boolean).join(' · ');
      return `<article class="gear-selection-item ${item.uid===current?'current':''}"><span class="item-icon">${icon(recipe.icon,29)}</span>
        <strong>${recipe.name}</strong><small>${values}</small><small>${owner?'สวมโดย '+heroMap[owner].name:'อยู่ในคลัง'}</small>
        ${item.uid===current?action('unequip','ถอด',null,'secondary',`data-id="${id}" data-type="${slot}"`):action('equip','สวมใส่',null,'primary',`data-id="${id}" data-gear="${item.uid}"`)}</article>`;
    }).join('')}</div>`:'<p class="dialog-copy">ช่องนี้ยังไม่มีอุปกรณ์ คราฟท์ได้ที่โรงตีเหล็ก</p>'}
    <div class="dialog-actions">${action('hero','กลับตัวละคร','chevron','secondary',`data-id="${id}"`)}${!items.length?action('forge-page','ไปโรงตีเหล็ก','hammer','primary'):''}</div>`);
}
function equip(id,uid) {
  const gear = state.gear.find(item=>item.uid===uid);
  const recipe = recipes.find(recipe=>recipe.id===gear.recipe);
  const owner = gearOwner(uid);
  if (owner) delete state.owned[owner].gear[recipe.slot];
  state.owned[id].gear[recipe.slot] = uid;
  update();
  heroDialog(id);
  notify('สวมใส่ '+recipe.name+' ให้ '+heroMap[id].name);
}
function awardHero(hero) {
  const owned = state.owned[hero.id];
  if (owned) {
    owned.shards += 2;
  } else {
    const stars = hero.tier==='SSR'?4:hero.tier==='SR'?3:2;
    state.owned[hero.id] = {level:Math.min(20,state.level),rank:1,stars,shards:0,gear:{}};
  }
  return {hero,duplicate:!!owned};
}

function pull(count) {
  if (summoning) return;
  const price = count===10?1440:160;
  if (state.gems<price) return notify('เพชรไม่พอ รับเพิ่มได้จากการผ่านด่าน');
  state.gems -= price;
  const results = [];
  for (let index=0;index<count;index++) {
    const tier = summonTier(Math.random(),state.pity);
    const pool = heroes.filter(hero=>hero.tier===tier);
    const hero = pool[Math.floor(Math.random()*pool.length)];
    state.pity = tier==='SSR'?0:state.pity+1;
    state.pulls++;
    results.push(awardHero(hero));
  }
  update();
  summoning = true;
  const rarity = Object.keys(summonRates).find(tier=>results.some(result=>result.hero.tier===tier));
  openDialog('ประตูอัญเชิญ',`<div class="summon-animation" style="--reveal:${tierColors[rarity]}"><div class="summon-orbit orbit-one"></div><div class="summon-orbit orbit-two"></div><div class="summon-orbit orbit-three"></div><div class="summon-core">${icon('spark',58)}</div></div><p class="center summon-wait">กำลังเปิดรอยแยก...</p><div class="dialog-actions center">${action('reveal','ข้ามแอนิเมชัน',null,'secondary')}</div>`,true);
  playSound('pull');
  const reveal = () => {
    if (!summoning) return;
    clearTimeout(revealTimer);
    summoning = false;
    playSound(rarity==='SSR'?'win':'skill');
    openDialog('ผลการอัญเชิญ',`<div class="pull-results ${count===1?'single-result':''}">${results.map(({hero,duplicate},index)=>`<div style="--delay:${index*65}ms">${heroCard(hero.id)}<small>${duplicate?'เศษตัวละคร ×2':'ตัวละครใหม่'}</small></div>`).join('')}</div><div class="dialog-actions center">${action('pull','อัญเชิญอีกครั้ง','spark','primary',`data-count="${count}"`)}${action('close','เรียบร้อย',null)}</div>`,true);
  };
  dialog.querySelector('[data-action="reveal"]').addEventListener('click',reveal,{once:true});
  const revealTimer = setTimeout(reveal,1700);
}

function addExperience(amount) {
  state.xp += amount;
  while (state.xp>=100) {
    state.level++;
    state.xp -= 100;
    state.energy = Math.min(limits.energy,state.energy+14);
    if (state.level===limits.assist) notify('ปลดล็อกตำแหน่งผู้ช่วยทั้งสองช่องแล้ว!');
  }
}
function rewards(index,firstClear) {
  const stage = stageInfo(index);
  const quantity = 3+Math.floor(index/13)+(firstClear?3:0);
  const gold = 190+index*23+(firstClear?850:0);
  const gems = firstClear?(stage.number===10?200:65):4;
  state.mats[stage.preferred] += quantity;
  const secondary = Object.keys(materials).find(key=>key!==stage.preferred);
  state.mats[secondary]++;
  state.gold += gold;
  state.gems += gems;
  addExperience(firstClear?65:22);
  return {stage,quantity,gold,gems};
}
function rewardPills(reward) {
  const material = materials[reward.stage.preferred];
  return `<div class="reward-pills"><span>${icon(material.icon,19)} ${material.name} +${reward.quantity}</span><span>${icon('coin',19)} ${fmt(reward.gold)}</span><span>${icon('gem',19)} ${reward.gems}</span>${reward.recruit?`<span>${icon('cards',19)} ${recruitMessage(reward.recruit)}</span>`:''}</div>`;
}
function recruitMessage({hero,duplicate}) {
  return duplicate?`${hero.name} · เศษตัวละคร +2`:`${hero.name} (Common) เข้าร่วมทีม`;
}
function farmDialog(index) {
  if (!activeTeam().length) return notify('จัดทีมก่อนเริ่มฟาร์ม');
  const stage = stageInfo(index);
  const qualified = index<=state.cleared;
  const active = farmTimer?.index===index;
  openDialog('ฟาร์มวัตถุดิบ',`
    <div class="farm-banner" data-farm-index="${index}"><span class="chapter-label"><span>◆</span> ด่าน ${stage.code}</span><h3>${stage.title}</h3><p>วัตถุดิบหลัก · ${materials[stage.preferred].name}</p></div>
    <p class="dialog-copy">${qualified?'ใช้พลังงาน 4 ต่อรอบ · ฟาร์มต่อเนื่องจะหยุดเมื่อพลังงานหมด':'ผ่านด่านนี้หนึ่งครั้งเพื่อเปิดฟาร์ม'} </p>
    ${stage.number!==10?`<p class="dialog-copy">โอกาสได้ตัวละคร Common ${commonFarmDropRate*100}% ต่อรอบ · ตัวซ้ำรับเศษตัวละคร 2 ชิ้น</p>`:''}
    ${farmTimer?.result && active?rewardPills(farmTimer.result):''}
    <div class="dialog-actions">
      ${qualified?action('farm-once','ฟาร์ม 1 รอบ · 4','bolt','secondary',`data-stage="${index}" ${active?'disabled':''}`):action('battle-start','เข้าสู่การต่อสู้','swords','primary',`data-stage="${index}"`)}
      ${qualified?(active?action('farm-stop','หยุดฟาร์ม','x','primary'):action('farm-auto','ฟาร์มต่อเนื่อง','target','primary',`data-stage="${index}"`)):''}
    </div>`);
}
function stopFarm(showMessage=true) {
  if (!farmTimer) return;
  const index = farmTimer.index;
  clearInterval(farmTimer.timer);
  farmTimer = undefined;
  render();
  if (dialog.open && dialog.querySelector(`[data-farm-index="${index}"]`)) farmDialog(index);
  if (showMessage) notify('หยุดฟาร์มแล้ว');
}
function farmTick(index,continuous) {
  if (index>state.cleared) return;
  if (state.energy<4) {
    if (continuous) stopFarm(false);
    notify('พลังงานไม่พอ');
    return;
  }
  state.energy -= 4;
  const reward = rewards(index,false);
  if (reward.stage.number!==10 && Math.random()<commonFarmDropRate) {
    reward.recruit = awardHero(commonFarmPool[Math.floor(Math.random()*commonFarmPool.length)]);
  }
  if (continuous) farmTimer.result = reward;
  update();
  if (continuous && dialog.open && dialog.querySelector(`[data-farm-index="${index}"]`)) farmDialog(index);
  else if (!continuous) {
    openDialog('ฟาร์มสำเร็จ',`<div class="reward-medal">${icon('bag',40)}</div>${rewardPills(reward)}<div class="dialog-actions center">${action('farm-once','ฟาร์มอีกครั้ง','bolt','primary',`data-stage="${index}"`)}${action('farm','ตั้งค่าการฟาร์ม',null,'secondary',`data-stage="${index}"`)}</div>`);
  }
  notify(reward.recruit?recruitMessage(reward.recruit):'ได้รับ '+materials[reward.stage.preferred].name+' ×'+reward.quantity);
}
function startFarm(index) {
  if (state.energy<4) return notify('พลังงานไม่พอ');
  stopFarm(false);
  farmTimer={index,timer:setInterval(()=>farmTick(index,true),3000)};
  farmTick(index,true);
}

const battlePause = milliseconds => new Promise(resolve=>setTimeout(resolve,milliseconds));
const living = units => units.filter(unit=>unit.hp>0);
const totalHp = units => units.reduce((sum,unit)=>sum+unit.hp,0);
const skillWait = (unit,index=1) => Math.max(0,unit.readyAt[index]-unit.turns);
const enemyRoster = [
  {id:'beast',name:'อสูรรอยแยก',day:'สไลม์มงกุฎ',sprite:5,speed:70,x:81,y:62,power:1},
  {id:'gargoyle',name:'การ์กอยล์',day:'นกปุยฟ้า',sprite:6,speed:105,x:66,y:39,power:.72},
  {id:'wolf',name:'หมาป่าผลึก',day:'เห็ดเด้งดึ๋ง',sprite:7,speed:84,x:66,y:83,power:.82}
];

function startBattle(index) {
  if (index>state.cleared+1) return;
  if (!activeTeam().length) return notify('จัดทีมก่อนเข้าสู่การต่อสู้');
  if (state.energy<6) return notify('พลังงานไม่พอ');
  const stage = stageInfo(index);
  const formation = formations.find(item=>item.id===state.formation);
  const assists = state.level>=limits.assist?state.assist.filter(Boolean):[];
  const team = state.team.flatMap((id,slot)=>{
    if (!id) return [];
    const [row,lane] = formation.points[slot];
    const values = stats(id);
    return [{id,name:heroMap[id].name,speed:heroMap[id].speed,slot,row,x:43-row*10,y:61+(lane-1)*22+row*1.5,hp:values.hp,max:values.hp,values,turns:0,readyAt:[0,0,0]}];
  });
  const supportHp = assists.reduce((total,id)=>total+stats(id).hp*.18,0);
  const baseHp = totalHp(team);
  const healthBonus = formation.effect==='health'?1.22:1;
  for (const unit of team) {
    unit.hp = unit.max = Math.round((unit.max + supportHp*unit.max/baseHp)*healthBonus);
  }
  const enemyMax = Math.ceil(stage.hp);
  const minionHp = Math.round(enemyMax*(stage.number===10?.19:.25));
  const enemies = enemyRoster.map((enemy,index)=>{
    const hp = index===0 ? enemyMax-minionHp*2 : minionHp;
    return {...enemy,name:stage.bright?enemy.day:enemy.name,hp,max:hp,enemy:true};
  });
  const order = [...team,...enemies].sort((left,right)=>right.speed-left.speed);
  battle = {
    stage,formation,combo:synergy(),assists,team,enemies,maxHp:totalHp(team),enemyMax,
    supportAttack:assists.reduce((total,id)=>total+stats(id).attack*.2,0)/team.length,
    order,cursor:0,actor:order[0],round:1,running:false,phase:'ready',started:false,shield:0
  };
  showBattleTurn(battle);
}

function chooseTarget(actor, units) {
  return units.reduce((nearest,unit)=>Math.abs(unit.y-actor.y)<Math.abs(nearest.y-actor.y)?unit:nearest);
}

function showBattleTurn(current) {
  current.phase = 'ready';
  current.skill = null;
  current.moves = [];
  current.effects = [];
  current.log = 'ตาของ '+current.actor.name;
  battleDialog();
  scheduleBattleTurn(current);
}
function scheduleBattleTurn(current) {
  clearTimeout(current.timer);
  if (current.phase!=='ready' || current.done || (!current.actor.enemy&&!current.running)) return;
  current.timer = setTimeout(()=>{
    if (battle!==current) return;
    const actor = current.actor;
    const index = actor.enemy?0:[2,1,0].find(index=>{
      const skill = skillsByHero[actor.id][index];
      if (skillWait(actor,index)) return false;
      if (skill.type==='heal') return living(current.team).some(unit=>unit.hp<unit.max*.76);
      if (skill.type==='guard') return current.shield===0;
      return true;
    });
    takeTurn(index,actor.id);
  },current.actor.enemy?340:240);
}

function activeResonances(id,team) {
  return (resonancesByHero[id]||[]).filter(link=>team.some(unit=>unit.id===link.partner&&unit.hp>0));
}

async function takeTurn(index=0,expectedId) {
  const current = battle;
  if (!current || current.done || current.phase!=='ready') return;
  const actor = current.actor;
  if ((expectedId&&expectedId!==actor.id) || (actor.enemy&&expectedId!==actor.id)) return;
  const hero = actor.enemy?null:heroMap[actor.id];
  const skill = hero?skillsByHero[actor.id][index]:null;
  if (hero && (!skill || skillWait(actor,index))) return;
  clearTimeout(current.timer);
  if (!current.started) {
    if (state.energy<6) {
      current.running = false;
      battleDialog();
      return notify('พลังงานไม่พอ');
    }
    current.started = true;
    state.energy -= 6;
    update();
  }

  const team = living(current.team);
  const foes = living(current.enemies);
  const firstRow = Math.min(...team.map(unit=>unit.row));
  const frontline = team.filter(unit=>unit.row===firstRow);
  const frontHeroes = frontline.map(unit=>heroMap[unit.id]);
  const type = actor.enemy?'counter':skill.type;
  const color = hero?elements[hero.element].color:'#ff78a2';
  const target = actor.enemy?chooseTarget(actor,frontline):chooseTarget(actor,foes);
  const supporting = type==='heal'||type==='guard';
  current.skill = hero?{...skill,element:hero.element}:null;
  current.phase = 'cast';
  current.effects = [];
  current.moves = [{actor,target:supporting?actor:target,type,color}];
  current.log = actor.name+' · '+(skill?.name||'โจมตี');
  playSound(hero&&index?'skill':'attack');
  battleDialog();
  await battlePause(280);
  if (battle!==current) return;

  if (actor.enemy) {
    let defense = current.formation.effect==='guard'?.85:1;
    defense *= .92 ** current.combo.sharedRace.length;
    if (frontHeroes.some(unit=>unit.type==='guard')) defense *= .84;
    if (actor.frozen) defense *= .43;
    if (current.shield>0) {
      defense *= .45;
      current.shield--;
    }
    const amount = Math.min(target.hp,Math.max(1,Math.round((335+current.stage.index*23)*actor.power*defense)));
    target.hp -= amount;
    current.log = actor.frozen?actor.name+' · ถูกเยือกแข็ง โจมตีเบาลง':current.log;
    actor.frozen = false;
    const revive = target.hp===0&&!target.revived&&activeResonances(target.id,current.team).find(link=>link.type==='revive');
    if (revive) {
      target.revived = true;
      target.hp = Math.max(1,Math.round(target.max*revive.percent/100));
      current.effects = [{unit:target,type:'revive',color:'#adffd3',amount:target.hp}];
      current.log = target.name+' · ฟื้นคืนชีพด้วย Resonance กับ '+heroMap[revive.partner].name;
      playSound('win');
    } else {
      current.effects = [{unit:target,type,color,amount}];
    }
  } else if (supporting) {
    if (type==='guard') current.shield = Math.max(current.shield,skill.power);
    current.effects = team.map(unit=>{
      const amount = type==='heal'?Math.min(unit.max-unit.hp,Math.round(unit.max*skill.power)):0;
      unit.hp += amount;
      return {unit,type,color,amount};
    });
  } else {
    const shared = Object.fromEntries(current.combo.matched);
    let attack = actor.values.attack*(1+(shared[hero.element]||0)*.09)+current.supportAttack;
    if (current.combo.diverse) attack *= 1.18;
    if (current.formation.effect==='attack') attack *= 1.14;
    if (index && current.formation.effect==='skill') attack *= 1.25;
    if (frontHeroes.some(unit=>unit.role==='นักรบ')) attack *= 1.07;
    if (current.combo.fusion && type==='area') attack *= 1.15;
    const resonance = activeResonances(actor.id,team).find(link=>link.type==='damage');
    if (resonance) {
      attack *= 1+resonance.percent/100;
      current.log += ' · Resonance +'+resonance.percent+'%';
    }
    const critical = Math.random()<.16+actor.values.chance;
    const damage = Math.round(attack*skill.power*(.95+Math.random()*.1)*(critical?1.65:1));
    current.effects = (type==='area'?foes:[target]).map(unit=>{
      const amount = Math.min(unit.hp,damage);
      unit.hp -= amount;
      if (type==='freeze'&&unit.hp) unit.frozen = true;
      return {unit,type,color,amount,critical};
    });
    if (type==='siphon') {
      const amount = Math.min(actor.max-actor.hp,Math.round(current.effects[0].amount*.30));
      actor.hp += amount;
      if (amount) current.effects.push({unit:actor,type:'heal',color:'#a3ffd1',amount});
    }
  }
  if (hero) {
    actor.turns++;
    if (skill.cooldown) actor.readyAt[index] = actor.turns+skill.cooldown;
  }
  current.phase = 'impact';
  current.moves = [];
  battleDialog();
  await battlePause(420);
  if (battle!==current) return;

  const won = !living(current.enemies).length;
  if (won || !living(current.team).length) {
    current.done = true;
    current.running = false;
    if (won) {
      const firstClear = current.stage.index>state.cleared;
      if (firstClear) {
        state.cleared = current.stage.index;
        state.stage = current.stage.index+1;
        chosenStage = state.stage;
      }
      current.reward = rewards(current.stage.index,firstClear);
      update();
    }
    battleResult(current);
    return;
  }

  do {
    current.cursor++;
    if (current.cursor===current.order.length) {
      current.cursor = 0;
      current.round++;
    }
    current.actor = current.order[current.cursor];
  } while (!current.actor.hp);
  showBattleTurn(current);
}

function heroSpriteStyle(hero,bright) {
  const spritePath = chibi(hero);
  if (spritePath) return `--chibi:url('${spritePath}')`;
  const sprite = hero.art<5?hero.art:hero.art+3;
  const row = Math.floor(sprite/8)+(bright && sprite<8?0:1);
  return `--sprite-x:${sprite%8};--sprite-y:${row}`;
}

function battleUnit(unit, kind, current) {
  const enemy = kind==='enemy';
  const support = kind==='support';
  const hero = enemy?null:heroMap[unit.id];
  const element = enemy?{color:'#ff8ca7',icon:'eye'}:elements[hero.element];
  const name = enemy?unit.name:hero.name;
  const spriteStyle = enemy?`--sprite-x:${unit.sprite};--sprite-y:${current.stage.bright?0:1}`:heroSpriteStyle(hero,current.stage.bright);
  const knockedOut = !support && unit.hp===0;
  const move = current.moves?.find(item=>item.actor.id===unit.id);
  const active = current.actor.id===unit.id;
  const effect = current.effects?.find(item=>item.unit.id===unit.id);
  const actorClass = move ? (unit.enemy?'lunging retaliation':'lunging') : '';
  const attributes = `class="field-unit ${kind} ${knockedOut?'fallen':''} ${actorClass} ${active?'on-turn':''} ${unit.frozen?'frozen':''} ${effect?'affected '+effect.type:''}"
    data-unit="${unit.id}" style="--x:${unit.x}%;--y:${unit.y}%;--element:${element.color};${spriteStyle};--depth:${Math.round(unit.y)}"
    aria-label="${name}${support?' ผู้ช่วย':' พลังชีวิต '+fmt(unit.hp)+' จาก '+fmt(unit.max)}"`;
  const content = `<span class="unit-figure"><span class="unit-shadow"></span><span class="unit-sprite ${hero&&chibi(hero)?'individual-sprite':''}"></span></span>
    <span class="unit-caption">${support?`<small>${icon('spark',10)} ผู้ช่วย</small>`:`<span class="unit-hp"><i style="width:${unit.hp/unit.max*100}%"></i></span>`}<strong>${name}</strong></span>`;
  if (kind==='ally') {
    const cooldown = skillWait(unit);
    return `<button ${attributes} data-slot="${unit.slot}" data-action="battle-turn" data-id="${unit.id}" ${knockedOut||!active||cooldown||current.phase!=='ready'||current.done?'disabled':''}>${content}</button>`;
  }
  return `<div ${attributes}>${content}</div>`;
}

function battleEffects(current) {
  const trails = (current.moves||[]).map(({actor,target,type,color})=>`<i class="battle-trail trail-${type}" style="--from-x:${actor.x}%;--from-y:${actor.y-7}%;--to-x:${target.x}%;--to-y:${target.y-8}%;--fx:${color}"></i>`).join('');
  const impacts = (current.effects||[]).map(({unit,type,color,amount,critical})=>`
    <div class="battle-impact impact-${type}" style="--x:${unit.x}%;--y:${unit.y-11}%;--fx:${color}">
      <i></i><i></i><i></i>${!['basic','counter'].includes(type)&&current.skill?`<span class="impact-sigil">${icon(elements[current.skill.element].icon,36)}</span>`:''}${amount?`<strong class="${critical?'critical':''}">${critical?'<small>CRITICAL</small>':''}${['heal','revive'].includes(type)?'+':type==='counter'?'−':''}${fmt(amount)}</strong>`:''}
    </div>`).join('');
  return `<div class="battle-effects" aria-hidden="true">${trails}${impacts}</div>`;
}

function battleDialog() {
  const current = battle;
  const allyHp = totalHp(current.team);
  const enemyHp = totalHp(current.enemies);
  const busy = current.phase!=='ready';
  const canAct = !busy && !current.actor.enemy;
  const upcoming = [...current.order.slice(current.cursor),...current.order.slice(0,current.cursor)].filter(unit=>unit.hp);
  const scroll = dialog.classList.contains('battle-dialog')?dialog.scrollTop:0;
  openDialog('ด่าน '+current.stage.code+' · '+current.stage.title,`
    <div class="combat-header">
      <div class="combat-meter party-meter"><span>${icon('shield',17)} <strong>ทีมของคุณ</strong></span><b>${fmt(allyHp)} <em>/ ${fmt(current.maxHp)}</em></b><div class="progress-track"><i style="width:${allyHp/current.maxHp*100}%"></i></div></div>
      <div class="combat-round"><small>ROUND</small><b>${String(current.round).padStart(2,'0')}</b></div>
      <div class="combat-meter foe-meter"><span>${icon('eye',17)} <strong>${current.stage.bright?'ทีมเจ้าถิ่น':'กองทัพรอยแยก'}</strong></span><b>${fmt(enemyHp)} <em>/ ${fmt(current.enemyMax)}</em></b><div class="progress-track"><i style="width:${enemyHp/current.enemyMax*100}%"></i></div></div>
    </div>
    <div class="initiative" aria-label="ลำดับออกเทิร์น"><strong>${icon('bolt',14)} <span>ลำดับเทิร์น</span></strong>${upcoming.map((unit,index)=>`<span class="turn-token ${index===0?'acting':''} ${unit.enemy?'foe':''}" title="${unit.name} · ความเร็ว ${unit.speed}" data-actor="${unit.id}">${unit.enemy?`<i class="turn-enemy" style="--sprite-x:${unit.sprite};--sprite-y:${current.stage.bright?0:1}" aria-hidden="true"></i>`:`<img src="${portrait(heroMap[unit.id])}" alt="">`}<small>${unit.name}</small></span>`).join('')}</div>
    <div class="battlefield ${current.stage.bright?'sunny':''}" data-formation="${current.formation.id}" data-phase="${current.phase}">
      <div class="battle-scenery"></div><div class="battle-grid"></div>
      <div class="field-details"><span>${icon('grid',13)} ${current.formation.name}</span><span><i></i> ${current.stage.chapterName}</span></div>
      ${current.team.map(unit=>battleUnit(unit,'ally',current)).join('')}
      ${current.assists.map((id,index)=>battleUnit({id,x:6.5,y:index?86:39},'support',current)).join('')}
      ${current.enemies.map(unit=>battleUnit(unit,'enemy',current)).join('')}
      ${battleEffects(current)}
      <div class="combat-log ${current.skill&&current.phase!=='counter'?'cast-log':''}" role="status" style="--cast:${current.skill?elements[current.skill.element].color:'#c9a7fb'}">${icon(current.skill&&current.phase!=='counter'?elements[current.skill.element].icon:'swords',16)} <span>${current.log}</span></div>
    </div>
    <div class="deck-heading"><strong>${icon('spark',15)} สกิลของทีม</strong><small>${current.started?'ตาของ '+current.actor.name:'เริ่มสู้ · 6 พลังงาน'}</small></div>
    <div class="battle-skills">${current.team.map(unit=>{
      const hero = heroMap[unit.id], cd = skillWait(unit);
      const active = current.actor.id===unit.id;
      const next = skillWait(unit,2);
      const status = !unit.hp?'หมดสภาพ':`I ${cd||'พร้อม'} · II ${next||'พร้อม'}`;
      const casting = active && busy;
      return `<button class="skill-button ${casting?'casting':''} ${active?'active-turn':''}" data-action="battle-turn" data-id="${hero.id}" ${!unit.hp||!active||cd||busy||current.done?'disabled':''} style="--element:${elements[hero.element].color}"><img src="${portrait(hero)}" alt=""><span><strong>${hero.name}</strong><small>${status}</small><i><b style="width:${unit.hp/unit.max*100}%"></b></i></span></button>`;
    }).join('')}</div>
    <div class="battle-command-bar">
      ${current.actor.enemy?'<span class="enemy-turn-message">ศัตรูกำลังออกท่า</span>':`<div class="battle-commands">${skillsByHero[current.actor.id].map((skill,index)=>{
        const cooldown = skillWait(current.actor,index);
        return `<button class="battle-command" data-action="battle-turn" data-id="${current.actor.id}" data-skill="${index}" ${!canAct||cooldown?'disabled':''} title="${skillDescription(skill)}">
          ${skillIcon(skill,18)}<span><strong>${skill.name}</strong><small>${skillLabels[index]}${cooldown?' · รอ '+cooldown+' เทิร์น':skill.cooldown?' · CD '+skill.cooldown:''}</small></span>
        </button>`;
      }).join('')}</div>`}
      ${action('battle-auto',current.running?'หยุดออโต้':'ต่อสู้อัตโนมัติ','bolt','secondary',`aria-pressed="${current.running}"`)}
    </div>`,true);
  dialog.classList.add('battle-dialog');
  dialog.classList.toggle('day-battle',current.stage.bright);
  dialog.scrollTop = scroll;
}

function battleResult(current) {
  if (current.reward) {
    playSound('win');
    openDialog('ชนะการต่อสู้',`<div class="reward-medal">${icon('crown',45)}</div><h3 class="center">พิชิตด่าน ${current.stage.code} แล้ว!</h3>${rewardPills(current.reward)}<div class="dialog-actions center">${action('battle-start','ด่านถัดไป','arrow','primary',`data-stage="${Math.min(current.stage.index+1,state.cleared+1)}"`)}${action('farm','ฟาร์มด่านนี้','target','secondary',`data-stage="${current.stage.index}"`)}${action('close','กลับ',null)}</div>`);
  } else {
    openDialog('ทีมพ่ายแพ้',`<p class="dialog-copy">ลองเปลี่ยนฟอร์เมชัน ใช้สกิลป้องกัน หรือพัฒนาอุปกรณ์เพื่อรับมือกับด่านนี้</p><div class="dialog-actions">${action('battle-start','ลองอีกครั้ง','swords','primary',`data-stage="${current.stage.index}"`)}${action('team-page','จัดทีม','users')}</div>`);
  }
}
function toggleAuto() {
  const current = battle;
  if (!current || current.done) return;
  current.running = !current.running;
  clearTimeout(current.timer);
  const button = dialog.querySelector('[data-action="battle-auto"]');
  button.setAttribute('aria-pressed',String(current.running));
  button.querySelector('span').textContent = current.running?'หยุดออโต้':'ต่อสู้อัตโนมัติ';
  scheduleBattleTurn(current);
}

const handlers = {
  page:({page})=>goto(page),
  close:closeDialog,
  settings:()=>openDialog('ตั้งค่า',`<div class="item-row"><span class="item-icon">${icon('settings',20)}</span><span><strong>เสียงเอฟเฟกต์</strong><small>ใช้กับการอัญเชิญและการต่อสู้</small></span>${action('sound',state.sound?'เปิดอยู่':'ปิดอยู่',null,state.sound?'primary':'secondary')}</div>`),
  sound:()=>{state.sound=!state.sound;update();handlers.settings();if(state.sound)playSound('click');},
  profile:()=>openDialog('นักผจญภัย',`<div class="profile-detail"><img src="assets/hero-0.webp" alt=""><div><h3>เลเวล ${state.level}</h3><p>ประสบการณ์ ${state.xp} / 100</p><div class="progress-track"><i style="width:${state.xp}%"></i></div></div></div><p class="dialog-copy">ผ่านด่านและฟาร์มเพื่อเก็บประสบการณ์ ผู้ช่วยทั้ง 2 ช่องเปิดเมื่อถึงเลเวล 50</p>`),
  energy:()=>openDialog('พลังงาน',`<p class="dialog-copy">พลังงานปัจจุบัน ${state.energy} / ${limits.energy} · การต่อสู้ใช้ 6 และการฟาร์มใช้ 4 ต่อรอบ</p><div class="dialog-actions">${action('refill','เติม 40 พลังงาน · 40 เพชร','bolt','primary',state.energy>=limits.energy?'disabled':'')}${action('rest','พักแรม +12 พลังงาน',null,'secondary',state.energy>=12?'disabled':'')}</div><p class="panel-note">พักแรมได้เมื่อพลังงานต่ำกว่า 12</p>`),
  refill:()=>{if(state.gems<40)return notify('เพชรไม่พอ');if(state.energy>=limits.energy)return;state.gems-=40;state.energy=Math.min(limits.energy,state.energy+40);update();handlers.energy();},
  rest:()=>{if(state.energy>=12)return;state.energy+=12;update();handlers.energy();},
  map:()=>{chosenStage=state.stage;mapDialog();},
  'map-stage':({stage})=>{chosenStage=+stage;mapDialog();},
  'map-chapter':({stage})=>{chosenStage=+stage;mapDialog();},
  'battle-start':({stage})=>startBattle(+stage),
  'battle-turn':({id,skill})=>takeTurn(skill===undefined?(id?1:0):+skill,id),
  'battle-auto':toggleAuto,
  farm:({stage})=>{if(battle?.timer)clearTimeout(battle.timer);battle=undefined;farmDialog(+stage);},
  'farm-once':({stage})=>farmTick(+stage,false),
  'farm-auto':({stage})=>startFarm(+stage),
  'farm-stop':()=>stopFarm(),
  formation:({id})=>{state.formation=id;update();notify('ใช้ฟอร์เมชัน '+formations.find(f=>f.id===id).name);},
  'assist-lock':()=>openDialog('ตำแหน่งผู้ช่วย',`<div class="reward-medal">${icon('lock',36)}</div><p class="center">ปลดล็อกผู้ช่วยทั้ง 2 ช่องเมื่อถึงเลเวล 50</p><p class="panel-note center">ตอนนี้คุณเลเวล ${state.level}</p>`),
  slot:({slot,assist})=>slotDialog(+slot,assist==='true'),
  assign:({id,slot,assist})=>assign(id,+slot,assist==='true'),
  unassign:({slot,assist})=>{
    if (assist!=='true' && activeTeam().length===1) return notify('ต้องมีนักรบลงสนามอย่างน้อย 1 ตัว');
    (assist==='true'?state.assist:state.team)[+slot]=null;
    closeDialog();
    update();
  },
  race:({id})=>{raceFilter=id;render();},
  hero:({id})=>heroDialog(id),
  'hero-demo':({id,skill})=>heroDemo(id,+skill),
  'hero-lineup':({id})=>heroLineup(id),
  upgrade:({id,type})=>upgrade(id,type),
  craft:({id})=>craft(id),
  'equip-picker':({id})=>equipPicker(id),
  'hero-gear':({id,type})=>heroGear(id,type),
  equip:({id,gear})=>equip(id,gear),
  unequip:({id,type})=>{delete state.owned[id].gear[type];update();heroGear(id,type);},
  pull:({count})=>pull(+count),
  rates:()=>openDialog('อัตราการอัญเชิญ',`<div class="upgrade-list">${Object.entries(summonRates).map(([tier,rate])=>`<div><strong style="color:${tierColors[tier]}">${tier==='C'?'C (Common)':tier}</strong><b>${rate}%</b></div>`).join('')}</div><p class="dialog-copy">หากไม่ออก SSR 19 ครั้งติดต่อกัน ครั้งที่ 20 จะได้ SSR แน่นอน ตัวละครระดับเดียวกันมีโอกาสออกเท่ากัน</p>`),
  'summon-page':()=>{closeDialog();goto('summon');},
  'team-page':()=>{closeDialog();goto('team');},
  'forge-page':()=>{closeDialog();goto('forge');}
};
document.addEventListener('click',event=>{
  const target = event.target.closest('[data-action]');
  if (!target || target.disabled) return;
  handlers[target.dataset.action]?.(target.dataset);
});
render();
