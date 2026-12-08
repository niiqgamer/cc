export const elements = {
  void: {name:'ความมืด',icon:'moon',color:'#c49bff'},
  fire: {name:'ไฟ',icon:'fire',color:'#ff9b70'},
  frost: {name:'น้ำแข็ง',icon:'snow',color:'#8bcfff'},
  nature: {name:'พฤกษา',icon:'leaf',color:'#75e1b4'},
  light: {name:'แสง',icon:'sun',color:'#ffda85'}
};

export const heroes = [
  {id:'nyx',speed:101,cooldown:3,name:'นิกซ์',title:'จักรพรรดินีแห่งความว่างเปล่า',race:'เอลฟ์',element:'void',role:'จอมเวท',tier:'SSR',art:0,attack:455,hp:1090,skill:'จันทรากลืนแสง',type:'area'},
  {id:'kael',speed:90,cooldown:2,name:'เคล',title:'อัศวินเพลิงทมิฬ',race:'มนุษย์',element:'fire',role:'นักรบ',tier:'SSR',art:1,attack:416,hp:1420,skill:'ดาบอัคคีผลาญ',type:'strike'},
  {id:'lyra',speed:118,cooldown:2,name:'ไลรา',title:'ศรแห่งเหมันต์',race:'เอลฟ์',element:'frost',role:'นักธนู',tier:'SR',art:2,attack:378,hp:960,skill:'ลูกศรผลึกเยือกแข็ง',type:'freeze'},
  {id:'orion',speed:76,cooldown:3,name:'โอไรออน',title:'ผู้พิทักษ์ป่าสนธยา',race:'จักรกล',element:'nature',role:'ผู้สนับสนุน',tier:'SR',art:3,attack:265,hp:1090,skill:'ชีพจรแห่งพงไพร',type:'heal'},
  {id:'auren',speed:64,cooldown:1,name:'ออเรน',title:'สิงห์สุริยะ',race:'สัตว์',element:'light',role:'ผู้พิทักษ์',tier:'SR',art:4,attack:280,hp:1800,skill:'โล่แสงสุริยัน',type:'guard'},
  {id:'mord',speed:96,cooldown:3,name:'มอร์เดน',title:'เขาแห่งห้วงลึก',race:'ปีศาจ',element:'void',role:'นักรบ',tier:'SSR',art:5,attack:449,hp:1400,skill:'กรงเล็บรัตติกาล',type:'strike'},
  {id:'vela',speed:84,cooldown:2,name:'เวล่า',title:'ปีกไม้แห่งดวงจันทร์',race:'สัตว์',element:'nature',role:'ผู้สนับสนุน',tier:'R',art:6,attack:215,hp:870,skill:'ลมหายใจแห่งป่า',type:'heal'},
  {id:'ember',speed:112,cooldown:2,name:'เอมเบอร์',title:'นักล่าถ่านเพลิง',race:'มนุษย์',element:'fire',role:'นักธนู',tier:'R',art:7,attack:314,hp:850,skill:'ลูกธนูเถ้าร้อน',type:'area'},
  {id:'astra',speed:108,cooldown:4,name:'แอสตรา',title:'ผู้เดินทางระหว่างดาว',race:'เผ่านอกโลก',element:'frost',role:'จอมเวท',tier:'SSR',art:8,attack:461,hp:1030,skill:'อุกกาบาตเหมันต์',type:'freeze'},
  {id:'bolt',speed:61,cooldown:2,name:'โบลต์',title:'เตาหลอมมีชีวิต',race:'จักรกล',element:'nature',role:'ผู้พิทักษ์',tier:'R',art:9,attack:240,hp:1550,skill:'เกราะแกนหยก',type:'guard'},
  {id:'sola',speed:92,cooldown:4,name:'โซลาริส',title:'เทพีรุ่งอรุณ',race:'เทพ',element:'light',role:'จอมเวท',tier:'SSR',art:10,attack:437,hp:1190,skill:'รุ่งอรุณพิพากษา',type:'area'},
  {id:'riven',speed:98,cooldown:2,name:'ริเวน',title:'นักดาบพลัดถิ่น',race:'ปีศาจ',element:'fire',role:'นักรบ',tier:'SR',art:11,attack:371,hp:1330,skill:'แผลเพลิง',type:'strike'}
];
export const heroMap = Object.fromEntries(heroes.map(hero => [hero.id,hero]));
export function portrait(hero) { return 'assets/hero-' + hero.art + '.webp'; }

const basicNames = {
  nyx:'ประกายจันทร์',kael:'ฟันสะเก็ดไฟ',lyra:'ศรน้ำแข็ง',orion:'ละอองใบไม้',
  auren:'คมสุริยะ',mord:'กรงเล็บเงา',vela:'ขนนกจันทร์',ember:'ลูกศรถ่านแดง',
  astra:'สะเก็ดดาว',bolt:'หมัดแกนกล',sola:'ลำแสงแรก',riven:'คมดาบสีชาด'
};
const primaryPower = {area:1.28,strike:2.55,freeze:1.65,heal:.24,guard:2};
const secondSkills = {
  nyx:{name:'ราตรีดูดกลืน',type:'siphon',power:2.75,cooldown:4},
  kael:{name:'ระเบิดอัคคี',type:'area',power:1.55,cooldown:4},
  lyra:{name:'พายุศรเยือกแข็ง',type:'area',power:1.58,cooldown:4},
  orion:{name:'กำแพงเถาวัลย์',type:'guard',power:3,cooldown:4},
  auren:{name:'เขี้ยวแห่งตะวัน',type:'strike',power:2.55,cooldown:3},
  mord:{name:'พันธสัญญาโลหิต',type:'siphon',power:2.8,cooldown:4},
  vela:{name:'ม่านขนนกเงิน',type:'guard',power:2,cooldown:3},
  ember:{name:'ศรทะลวงเถ้าถ่าน',type:'strike',power:2.55,cooldown:3},
  astra:{name:'ดาราจักรแตกสลาย',type:'area',power:1.76,cooldown:5},
  bolt:{name:'ทุบพื้นแรงสะท้อน',type:'area',power:1.45,cooldown:3},
  sola:{name:'พรแห่งทอแสง',type:'heal',power:.34,cooldown:5},
  riven:{name:'วงดาบสีชาด',type:'area',power:1.48,cooldown:4}
};
export const skillLabels = ['โจมตีปกติ','สกิล 1','สกิล 2'];
export const skillsByHero = Object.fromEntries(heroes.map(hero=>[hero.id,[
  {name:basicNames[hero.id],type:'basic',power:1.15,cooldown:0},
  {name:hero.skill,type:hero.type,power:primaryPower[hero.type],cooldown:hero.cooldown},
  secondSkills[hero.id]
]]));
export function skillDescription(skill) {
  if (skill.type==='heal') return 'ฟื้นพลังชีวิตทีม '+Math.round(skill.power*100)+'% ของพลังชีวิตสูงสุด';
  if (skill.type==='guard') return 'ลดความเสียหายที่ทีมได้รับ 55% เป็นเวลา '+skill.power+' ครั้ง';
  if (skill.type==='freeze') return 'โจมตีเป้าหมายและลดพลังโจมตีครั้งถัดไปของเป้าหมาย 57%';
  if (skill.type==='siphon') return 'โจมตีเป้าหมายและฟื้นพลังชีวิตตนเอง 30% ของดาเมจที่ทำได้';
  return 'สร้างความเสียหายต่อ'+(skill.type==='area'?'ศัตรูทุกตัว':'ศัตรูหนึ่งตัว')+' '+Math.round(skill.power*100)+'% ของพลังโจมตี';
}

const resonancePairs = [
  ['nyx','lyra','damage',18], ['kael','auren','damage',15],
  ['orion','bolt','damage',18], ['mord','riven','damage',20],
  ['vela','ember','damage',14], ['astra','sola','damage',18],
  ['nyx','orion','revive',35], ['kael','lyra','revive',30],
  ['auren','sola','revive',40], ['mord','astra','revive',30],
  ['vela','bolt','revive',35], ['ember','riven','revive',30]
];
export const resonancesByHero = Object.fromEntries(heroes.map(hero=>[hero.id,
  resonancePairs.flatMap(([a,b,type,percent])=>a===hero.id||b===hero.id?[{partner:a===hero.id?b:a,type,percent}]:[])
]));

export const formations = [
  {id:'vanguard', name:'แนวหน้า', english:'VANGUARD', bonus:'เกราะทีม +15%', effect:'guard', points:[[0,1],[1,0],[1,2],[2,0],[2,2]]},
  {id:'wedge', name:'หัวหอก', english:'SPEARHEAD', bonus:'โจมตี +14%', effect:'attack', points:[[0,1],[1,0],[1,2],[2,1],[3,1]]},
  {id:'bastion', name:'ปราการ', english:'BASTION', bonus:'พลังชีวิต +22%', effect:'health', points:[[0,0],[0,2],[1,1],[2,0],[2,2]]},
  {id:'arcane', name:'วงเวท', english:'ARCANE CIRCLE', bonus:'พลังสกิล +25%', effect:'skill', points:[[1,1],[0,1],[1,0],[1,2],[2,1]]}
];

export const materials = {
  ore:{name:'แร่เหล็กดำ',icon:'gem',color:'#9ba9d1'},
  crystal:{name:'ผลึกรอยแยก',icon:'spark',color:'#c695ff'},
  ember:{name:'สะเก็ดอัคคี',icon:'fire',color:'#ff9d74'}
};
export const recipes = [
  {id:'blade',name:'ดาบรอยแยก',slot:'มือ',icon:'sword',attack:240,hp:0,chance:0,cost:{ore:12,crystal:6},gold:1600},
  {id:'plate',name:'เกราะเหล็กดำ',slot:'เกราะ',icon:'shield',attack:0,hp:880,chance:0,cost:{ore:18,ember:5},gold:1900},
  {id:'relic',name:'หัวใจแห่งสุริยัน',slot:'เครื่องราง',icon:'sun',attack:125,hp:420,chance:0.1,cost:{ore:7,crystal:12,ember:9},gold:2800}
];

export const chapterNames = ['ทุ่งลมอุ่น','ป่าละอองดาว','ป้อมเมฆสีคราม','รอยแยกแห่งเงามืด','มหาวิหารสุริยัน','ทะเลดวงดาว'];
const stages = [
  ['ประตูหมู่บ้าน','เนินกังหัน','ทุ่งดอกแก้ว','สะพานสายรุ้ง','ตลาดชายแดน','อุโมงค์กระต่าย','ธารอุ่น','สวนรวงทอง','ค่ายบนเนิน','ประตูทุ่งตะวัน'],
  ['ทางเข้าป่า','ลำธารมรกต','พงหนาม','หนองแสงจันทร์','ป่าหมอก','ดงเห็ดเรืองแสง','รากไม้โบราณ','หุบผาเอลฟ์','บึงสนธยา','ต้นไม้โลก'],
  ['ท่าลอยฟ้า','ช่องเขาสายลม','ป้อมเฝ้าเมฆ','สะพานฟ้าคราม','ปราการเมฆขาว','ลานธงสี','หอคอยนภา','บ่อผลึก','เส้นขอบฟ้า','ประตูเหนือเมฆ'],
  ['ทางเข้ารอยแยก','ช่องเขาเถ้าถ่าน','ป้อมเฝ้าราตรี','สะพานรัตติกาล','ปราการรัตติกาล','บัลลังก์เงา','หอคอยอเวจี','บ่อผลึกทมิฬ','เส้นขอบสุญญะ','ประตูแห่งรอยแยก'],
  ['บันไดแสง','ลานอธิษฐาน','ระเบียงเทพ','ห้องกระจก','ม่านอรุณ','แท่นบูชา','โคมแห่งรุ่งเช้า','บัลลังก์ทอง','วิหารชั้นใน','แกนสุริยัน'],
  ['ชายฝั่งดวงดาว','ท่าเรืออวกาศ','สะพานดาวหาง','อ่าวเนบิวลา','ป่าคริสตัล','ซากยานสำรวจ','ดวงจันทร์หลงทาง','ท้องทะเลแรงโน้มถ่วง','ขอบจักรวาล','บัลลังก์ดวงดาว']
];
export function stageInfo(index) {
  const chapter = Math.floor(index/10) + 1;
  const number = index%10 + 1;
  const region = (chapter-1)%chapterNames.length;
  return {index,chapter,number,bright:chapter<=3,code:chapter+'–'+number,title:stages[region][number-1],chapterName:chapterNames[region], hp:Math.round(9600+index*350+Math.max(0,index-25)**1.45*110)*(number===10?1.23:1),preferred:Object.keys(materials)[index%3]};
}

const initialState = {
  level:24,xp:40,energy:86,gems:2450,gold:18600,stage:0,cleared:-1,pulls:0,pity:0,
  mats:{ore:28,crystal:16,ember:12},gear:[],formation:'vanguard',sound:true,
  team:['nyx','kael','lyra','orion','auren'],assist:[null,null],
  owned:{
    nyx:{level:24,rank:3,stars:5,shards:0,gear:{}},
    kael:{level:24,rank:3,stars:4,shards:0,gear:{}},
    lyra:{level:22,rank:2,stars:4,shards:2,gear:{}},
    orion:{level:22,rank:2,stars:4,shards:0,gear:{}},
    auren:{level:21,rank:2,stars:3,shards:1,gear:{}}
  }
};
export const storageKey = 'craft-conflict-v1';
export function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && saved.owned && saved.team) return {...structuredClone(initialState),...saved};
  } catch {}
  return structuredClone(initialState);
}
