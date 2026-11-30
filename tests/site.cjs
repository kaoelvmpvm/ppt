const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const menu=read("index.html");
const catalog=read("decks/catalog.js");
const old=read("decks/health-dodo.html");
const set=read("decks/menstrual-equity-set.html");
const setJs=read("decks/set.js");
const setCss=read("decks/set.css");

assert.ok(menu.includes("<h1>選擇投影片</h1>"),"首頁選擇投影片文字不存在");
assert.ok(menu.includes('src="./decks/catalog.js?v=3"'),"首頁尚未載入簡報清單");
const context={window:{}};vm.runInNewContext(catalog,context);
const entries=context.window.PPT_DECKS;
assert.ok(entries.length>=3,"首頁應保留SET、健多多及暑輔規劃三份簡報");
assert.equal(new Set(entries.map(x=>x.id)).size,entries.length,"簡報ID不可重複");
for(const entry of entries){
 assert.match(entry.path,/^\.\/decks\/[\w-]+\.html$/);
 assert.ok(fs.existsSync(path.join(__dirname,"..",entry.path)),"簡報不存在："+entry.path);
}
assert.ok(entries.some(x=>x.id==="set"),"缺SET簡報");
assert.ok(entries.some(x=>x.id==="dodo"),"缺健多多簡報");
assert.ok(entries.some(x=>x.id==="summer"),"缺暑期輔導簡報");

assert.equal((old.match(/class="slide /g)||[]).length,16,"原健多多16頁簡報不完整");
assert.ok(old.includes('href="../share/"'),"健多多分享工具路徑未更新");
assert.ok(old.includes('href="../"'),"原簡報未提供回選單入口");

const count=(set.match(/<section class="slide(?:\s|")/g)||[]).length;
assert.equal(count,14,"SET應有14頁");
assert.ok(!set.includes('data-title="四個值得追問的問題"'),"原第十四頁必須刪除");
assert.ok(set.includes('data-title="從知道走向理解"'),"原結語頁必須保留");
assert.ok(setCss.includes("grid-template-columns:repeat(2,minmax(0,1fr))"),"首頁四角色必須用2×2格位排列");
assert.ok(setCss.includes("grid-template-rows:repeat(2,minmax(0,1fr))"),"首頁四角色須分成兩列");
assert.ok(setCss.includes("position:static;"),"首頁角色不得使用絕對定位而重疊");
assert.ok(!setCss.includes(".cast-hero img:nth-child("),"首頁不得使用單獨角色的覆蓋定位");
assert.ok(set.includes('href="./set.css?v=2"'),"CSS 必須更新快取版本");
const notesMatch=set.match(/<script id="notesData" type="application\/json">([\s\S]*?)<\/script>/);
assert.ok(notesMatch,"SET講者備忘缺漏");
assert.equal(JSON.parse(notesMatch[1]).length,count,"每頁應有講者備忘");

const ids=[...set.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,"SET頁面出現重複ID");
for(const match of setJs.matchAll(/\$\("([^"]+)"\)/g)){
 assert.ok(ids.includes(match[1]),"SET JS未找到頁面元件："+match[1]);
}
new vm.Script(setJs);
const qrRows=setJs.match(/const qrRows="([0-9a-f|]+)"\.split\("\|"\)/);
assert.ok(qrRows,"必須有可離線生成的QR矩陣");
const matrix=qrRows[1].split("|");
assert.equal(matrix.length,49,"QR矩陣列數不正確");
assert.ok(matrix.every(x=>x.length===13),"QR矩陣行寬不正確");
assert.equal((set.match(/class="set-qr"/g)||[]).length,2,"應在進入遊戲和作答頁都有QR");
assert.ok(set.includes("https://kaoelvmpvm.github.io/menstrual-equity-set-jh/"),"遊戲連結有誤");
for(const name of ["prince","cinderella","rapunzel","matchgirl"])
 assert.ok(set.includes("/assets/characters/"+name+".png"),"缺角色："+name);
for(const id of ["Q05","Q06","Q08","Q09","Q10"])
 assert.ok(set.includes("/assets/scenes/"+id+".webp"),"缺情境圖："+id);
assert.ok(set.includes("想一想，再作答"),"缺作答前思考提醒");
assert.ok(set.includes("月經除了身體不適"),"缺遊戲後問題轉場");
assert.ok(set.includes("資源障礙"),"缺資源問題整合");
assert.ok(set.includes('id="draw"')&&set.includes('id="resetDraw"'),"應保留抽人與重設功能");
assert.ok(!set.includes("rosterDialog")&&!set.includes("rosterInput")&&!set.includes("設定名單"),"不得出現候選名單編輯區");
assert.ok(!set.includes("rosterMenu")&&!set.includes("設定抽選名單"),"更多選單不應顯示候選名單");
const seatsMatch=setJs.match(/const candidateSeats=Object\.freeze\(\[(.*?)\]\)/);
assert.ok(seatsMatch,"必須使用固定候選池");
const seats=JSON.parse("["+seatsMatch[1]+"]");
assert.deepEqual(seats,["5","13","9","27","20","1","24"],"候選池必須與指定名單完全一致");
assert.equal(new Set(seats).size,seats.length,"候選池不可有重複座號");
assert.ok(setJs.includes("candidateSeats.filter(v=>!picked.includes(v))"),"每輪抽過的座號不得再進入候選池");
assert.ok(!setJs.includes("available[Math.floor(Math.random()*available.length)]"),"動畫不可輪播尚未中選的座號");
assert.ok(!set.includes(seats.join("、")),"網頁畫面不可列出完整候選座號");
assert.ok(set.includes("id=\"rosterStatus\""),"保留不顯示名單內容的抽選狀態提示");
assert.ok(!setJs.includes("localStorage.setItem"),"學生名單不應寫入永久儲存");
assert.ok(setCss.includes(".set-qr svg"),"QR顯示尺寸樣式缺漏");
const summer=read("decks/summer-study-plan.html");
assert.equal((summer.match(/<section class="slide(?:\s|")/g)||[]).length,16,"暑輔規劃應有16頁");
for(const title of ["法規依據：上午實施為原則","原案時段與法定節數上限","依法實施：課程與留校自習的界線","半天制的教學設計","五週各科授課節數分配","進度透明：各科的規劃要具體","下午自主複習與學習支持","成效檢視：讓方案能持續改善","實施前的準備與共識"])
 assert.ok(summer.includes('data-title="'+title+'"'),"缺暑輔規劃頁："+title);
const subjectTable=summer.match(/<table class="subject-table"[\s\S]*?<\/table>/)[0];
const rows=[...subjectTable.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m=>[...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(v=>v[1].replace(/<[^>]+>/g,""))).filter(row=>row.length);
assert.equal(rows.length,11);
assert.equal(rows.slice(0,8).reduce((a,r)=>a+Number(r[1]),0),20);
assert.equal(rows.slice(0,8).reduce((a,r)=>a+Number(r[2]),0),100);
assert.ok(rows.every(r=>Number(r[2])===5*Number(r[1])));
assert.deepEqual(rows.at(-1),["原案預排總時段","25","125"]);
assert.ok(summer.includes('href="../"'),"暑輔簡報應可返回選單");
assert.ok(summer.includes("100 節 ＋ 20 個彈性時段")&&summer.includes("120"),"必須有120節保守備案");
assert.ok(summer.includes("C0050100")&&summer.includes("115 年 4 月 30 日修正"),"缺官方法規名稱版本連結");
assert.ok(summer.includes("不強迫參加、不上課、不考試"),"留校自習規則缺漏");
assert.ok(summer.includes("尚非已定案的服務"),"待評估的留校支持不可標成已定案");
const summerScript=summer.match(/<script id="presenterScript">([\s\S]*?)<\/script>/)[1];
new vm.Script(summerScript);
console.log("PASS: catalog, 3 decks, original 16 slides, SET 14 slides, summer 16 slides, QR, timer, picker, notes, 125-period arithmetic and presenter syntax");
