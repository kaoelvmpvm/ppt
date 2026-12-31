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
assert.match(menu,/src="\.\/decks\/catalog\.js\?v=(11|12|13|14|15|16|17|18|19|20|21|22)"/,"首頁尚未載入新版課程清單");
const context={window:{}};vm.runInNewContext(catalog,context);
const entries=context.window.PPT_DECKS;
assert.ok(entries.length>=3,"首頁應保留SET、健多多及暑輔規劃三份簡報");
assert.equal(new Set(entries.map(x=>x.id)).size,entries.length,"簡報ID不可重複");
for(const entry of entries){
 assert.match(entry.path,/^\.\/decks\/[\w-]+\.html$/);
 assert.ok(fs.existsSync(path.join(__dirname,"..",entry.path)),"簡報不存在："+entry.path);
}
assert.ok(!entries.some(x=>x.id==="set"),"SET 已自首頁下架");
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
assert.equal((summer.match(/<section class="slide(?:\s|")/g)||[]).length,12,"暑輔規劃應有12頁");
assert.ok(!summer.includes('data-title="五週複習與模擬考安排"'),"已刪除原第11頁，不得重新出現");
for(const title of ["進度透明：各科的規劃要具體","成效檢視：讓方案能持續改善","實施前的準備與共識","預期效益與建議"])
 assert.ok(!summer.includes('data-title="'+title+'"'),"已刪除的頁面不得重新出現："+title);
for(const title of ["法規依據：上午實施為原則","暑輔三大功能","最後一天：歷屆會考題本模擬考","依法實施：課程與留校自習的界線","半天制的教學設計","各科授課節數分配","下午自主複習與學習支持"])
 assert.ok(summer.includes('data-title="'+title+'"'),"缺暑輔規劃頁："+title);
const subjectTable=summer.match(/<table class="subject-table"[\s\S]*?<\/table>/)[0];
const rows=[...subjectTable.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m=>[...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(v=>v[1].replace(/<[^>]+>/g,""))).filter(row=>row.length);
assert.equal(rows.length,11);
assert.equal(rows.slice(0,8).reduce((a,r)=>a+Number(r[1]),0),20);
for(const [col,total] of [[2,80],[3,16],[4,96]])
 assert.equal(rows.slice(0,8).reduce((a,r)=>a+Number(r[col]),0),total);
assert.ok(rows.every(r=>Number(r[2])===4*Number(r[1]) && Number(r[4])===Number(r[2])+Number(r[3])));
assert.deepEqual(rows.at(-2),["導師時間","5","20","4","24"]);
assert.deepEqual(rows.at(-1),["課程日總節數","25","100","20","120"]);
assert.ok(summer.includes('href="../"'),"暑輔簡報應可返回選單");

const summerSlides=[...summer.matchAll(/<section class="slide[\s"][\s\S]*?<\/section>/g)].map(m=>m[0]);
// 第6頁新增：三大功能、節數分工與最後一天檢核均須完整。
assert.ok(summerSlides[4].includes("導師時間（20%）"),"第五頁比例標籤須與表格一致");
assert.ok(!summerSlides[4].includes("第一節彈性時段"),"第五頁不得殘留舊名稱");
const functionsSlide=summerSlides[5];
assert.ok(functionsSlide.includes('data-title="暑輔三大功能"'),"第六頁須呈現三大功能");
assert.deepEqual([...functionsSlide.matchAll(/<h3 data-edit="[^"]+">([^<]+)<\/h3>/g)].map(m=>m[1]),["正式課程","導師時間","學習檢核"],"第六頁三大功能標題及順序須完整");
assert.deepEqual([...functionsSlide.matchAll(/<div class="audit-num">(\d+)<small>([^<]+)<\/small><\/div>/g)].map(m=>[Number(m[1]),m[2]]),[[96,"節"],[24,"節"],[1,"日"]],"第六頁節數及檢核天數須正確");
assert.ok(functionsSlide.includes("第 25 天｜到校模擬考")&&functionsSlide.includes("歷屆會考國文、數學、英語閱讀完整題本"),"最後一天仍須安排三科到校模擬考");
const mockRows=[...summerSlides[6].matchAll(/<tr class="[^"]*">([\s\S]*?)<\/tr>/g)].map(m=>[...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map(v=>v[1].replace(/<[^>]+>/g,"")));
assert.deepEqual(mockRows,[
 ["07:45–07:50","考試說明","5 分鐘"],
 ["07:50–09:00","國文","70 分鐘"],
 ["09:00–09:10","休息","10 分鐘"],
 ["09:10–10:30","數學","80 分鐘"],
 ["10:30–10:45","休息","15 分鐘"],
 ["10:45–11:45","英語閱讀","60 分鐘"],
 ["11:45–12:00","收卷、班級事務","15 分鐘"]
]);
assert.equal(mockRows.reduce((a,r)=>a+parseInt(r[2]),0),255);
assert.equal([1,3,5].reduce((a,i)=>a+parseInt(mockRows[i][2]),0),210);
summerSlides.forEach((slide,i)=>{
 const n=String(i+1).padStart(2,"0");
 assert.ok(slide.includes("SUMMER STUDY / "+n) && slide.includes(n+" / 12</span></footer>"),"頁碼不一致");
});
assert.ok(summerSlides[10].includes("可研議開放九年級留（到）校自習。"));
assert.ok(summerSlides[10].includes("暑假平日至15:20為止。") && summerSlides[10].includes("選填式參加"));
assert.ok(!summerSlides[11].includes("下午五時"));
assert.ok(summerSlides[3].includes("正式課程節數（法規上限）") && summerSlides[3].includes('data-edit="t12">120</strong>'),"須保留120節法規上限的說明");
assert.ok(!summer.includes("高勳頊") && !summer.includes("125 節") && !summer.includes("17:00"));
assert.ok(summer.includes("C0050100")&&summer.includes("115 年 4 月 30 日修正"),"缺官方法規名稱版本連結");
assert.ok(summer.includes("不強迫參加、不上課、不考試"),"留校自習規則缺漏");
assert.ok(summer.includes("尚非已定案的服務"),"待評估的留校支持不可標成已定案");
const summerScript=summer.match(/<script id="presenterScript">([\s\S]*?)<\/script>/)[1];
new vm.Script(summerScript);
/* 八節課增補：保留第三節 SET、健多多及暑期輔導，檢核八節總覽與七份新簡報 */
const expectedCourse=[
 ["overview","decks/course-overview.html",4],
 ["lesson01","decks/lesson01-wangzi-intro.html",7],
 ["lesson02","decks/lesson02-bias-resource.html",6],
 ["set","decks/menstrual-equity-set.html",14],
 ["lesson04","decks/lesson04-yes-start.html",6],
 ["lesson05","decks/lesson05-life-cost-policy.html",6],
 ["lesson06","decks/lesson06-do.html",6],
 ["lesson07","decks/lesson07-yes-badge.html",6],
 ["lesson08","decks/lesson08-yes-reflection.html",6]
];
assert.equal(entries.length,11,"首頁保留十份既有簡報並新增食安責任課程");
assert.equal(entries.filter(x=>x.group==="course").length,0,"八節課與總覽已自首頁移除");
assert.equal(entries.filter(x=>x.group==="other").length,entries.length);
assert.ok(!menu.includes("《一片衛生棉的校園旅行》八節課"),"首頁不得顯示已下架分類");
const commonCss=read("decks/course-common.css");
const commonJs=read("decks/course-common.js");
new vm.Script(commonJs);
assert.ok(commonCss.includes("width:1600px;height:900px"),"共用投影片須採16:9投影畫布");
assert.ok(commonCss.includes("grid-template-columns:repeat(2,1fr)"),"角色需在2×2獨立格位排列");
assert.ok(commonJs.includes("overviewBtn")&&commonJs.includes("notesBtn"),"簡報須有總覽及講者備忘");
for(const [id,p,count] of expectedCourse){
 const registered=entries.find(e=>e.id===id);
 assert.ok(!registered,"已下架課程不得出現在首頁："+id);
 const page=read(p);
 assert.equal((page.match(/<section class="slide(?:\s|")/g)||[]).length,count,"投影片數量錯誤："+p);
 if(id==="set")continue; // 已由上方 SET 專門測試涵蓋
 assert.ok(page.includes('href="../"'),"缺返回簡報選單入口："+p);
 assert.ok(page.includes("course-common.css")&&page.includes("course-common.js"),"缺共用操作程式："+p);
 const noteStr=page.match(/<script type="application\/json" data-notes>([\s\S]*?)<\/script>/);
 assert.ok(noteStr,"缺講者備忘資料："+p);
 assert.equal(JSON.parse(noteStr[1]).length,count,"講者備忘與頁數不符："+p);
 const ids2=[...page.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids2).size,ids2.length,"出現重複 HTML ID："+p);
 for(const required of ["prev","next","fullscreen","moreBtn","moreMenu","overviewBtn","overviewClose","notesBtn","notesText","printBtn","counter","progress"]){
   assert.ok(ids2.includes(required),"缺簡報操作元件："+p+" / "+required);
 }
 assert.ok(!page.includes("assets/prince.png"),"不得引用尚未上傳的新本地素材："+p);
 for(const im of page.matchAll(/<img[^>]+src="([^"]+)"/g)){
   assert.ok(im[1].startsWith("https://kaoelvmpvm.github.io/menstrual-equity-set-jh/assets/"),
     "新簡報圖片須使用已存在的 SET 圖檔："+p+" / "+im[1]);
 }
}
assert.ok(read("decks/lesson05-life-cost-policy.html").includes("Life-Cost-Calculator-ex/"),"第五節必須包含經彩人生網址");
assert.ok(read("decks/lesson07-yes-badge.html").includes("yiqi-health-yes/"),"第七節必須包含既有YES徽章入口");
assert.ok(read("decks/lesson06-do.html").includes("紙本"),"Do未上線時須有紙本備援");
console.log("PASS: catalog, archived eight lessons + overview retained off-menu, preserved deck regression checks");

console.log("PASS: catalog, 3 decks, original 16 slides, SET 14 slides, summer 12 slides, QR, timer, picker, notes, 120-period arithmetic and presenter syntax");

const advocacy=read("decks/health-advocacy-lab.html");
assert.ok(entries.some(x=>x.id==="healthAdvocacy"&&x.path==="./decks/health-advocacy-lab.html"));
assert.equal((advocacy.match(/<section class="slide(?:\s|")/g)||[]).length,21);
assert.equal(JSON.parse(advocacy.match(/<script type="application\/json" id="notesData">([\s\S]*?)<\/script>/)[1]).length,21);
new vm.Script(advocacy.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert.ok(advocacy.includes("https://kaoelvmpvm.github.io/health-advocacy-lab/"));
console.log("PASS: health advocacy deck, 21 slides, notes, JavaScript and lab link");

const caf=read("decks/health-advocacy-caf.html");
assert.ok(entries.some(x=>x.id==="healthAdvocacyCAF"&&x.path==="./decks/health-advocacy-caf.html"));
assert.equal((caf.match(/<section class="slide(?:\s|")/g)||[]).length,21);
assert.equal(JSON.parse(caf.match(/<script type="application\/json" id="notesData">([\s\S]*?)<\/script>/)[1]).length,21);
new vm.Script(caf.match(/<script>([\s\S]*?)<\/script>/)[1]);
for(const title of ["人員｜參與與分工","時間｜準備與進行","資源｜材料與設備","場地｜空間與安排","效果｜學習與改變","風險｜困難與後果"])assert.ok(caf.includes('data-title="'+title+'"'));
assert.ok(caf.includes("選擇 816 班")&&!caf.includes("六頂帽子"));
console.log("PASS: CAF deck, 21 slides, six factors, independent edits and class 816");

const dream=read("decks/i-dreamed-a-dream.html");
assert.ok(entries.some(x=>x.id==="dream"&&x.path==="./decks/i-dreamed-a-dream.html"));
assert.equal((dream.match(/<section class="slide(?:\s|")/g)||[]).length,47);
assert.equal(JSON.parse(dream.match(/<script type="application\/json" id="notesData">([\s\S]*?)<\/script>/)[1]).length,47);
new vm.Script(dream.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert.equal((dream.match(/data-title="選擇 /g)||[]).length,4);
assert.equal((dream.match(/class="dream-cell core /g)||[]).length,2);
assert.equal((dream.match(/class="stamp"/g)||[]).length,8);
assert.ok(!dream.includes("<video")&&!dream.includes('data-title="五異風險辨識"'));
for(const t of ["我曾有夢","我仍然有夢","毒品的包裝變化","意圖販賣而持有","販賣毒品","施用毒品","持有毒品","引誘他人施用","轉讓毒品"])assert.ok(dream.includes('data-title="'+t+'"'));
assert.ok(dream.includes('href="../"')&&dream.includes('id="overviewBtn"')&&dream.includes('id="fullscreen"'));
console.log("PASS: I Dreamed a Dream, 47 slides, four choices, retained core dream, eight exchange stamps, notes, legal scenarios, navigation");

const nutrition=read("decks/body-lab-nutrition.html");
assert.ok(entries.some(e=>e.id==="nutrition"&&e.path==="./decks/body-lab-nutrition.html"));
assert.equal((nutrition.match(/<section class="slide /g)||[]).length,15);
assert.equal(JSON.parse(nutrition.match(/<script id="notesData" type="application\/json">([\s\S]*?)<\/script>/)[1]).length,15);
new vm.Script(nutrition.match(/<script>([\s\S]*?)<\/script>/)[1]);
for(const title of ["營養素是身體的材料與工具","六大類食物，分工合作","水不是可有可無","五杯飲料，差別在哪裡？","一杯茶，藏了多少糖？","代糖是什麼？"])assert.ok(nutrition.includes('data-title="'+title+'"'));
for(const word of ["白開水","含糖茶","無糖茶","代糖飲料","原味乳品","sugarButton","@keyframes level","https://kaoelvmpvm.github.io/tdee-calculator/"])assert.ok(nutrition.includes(word));
console.log("PASS: nutrition 15 slides, notes, animation, beverage comparison and BODY LAB link");

assert.match(nutrition,/<main id="frame"><section class="slide cover qr-start" data-title="掃碼進入身體變化實驗室">/);
assert.ok(nutrition.includes('viewBox="0 0 41 41" role="img" aria-label="BODY LAB 身體變化實驗室 QR Code"'));

// Teacher-led drug prevention deck: standalone questions, no student controls in slides, sourced pictures, and independent self-assessment.
const drug=read("decks/drug-prevention-action.html");
assert.equal((drug.match(/<section class="slide /g)||[]).length,25);
assert.equal(JSON.parse(drug.match(/<script id="notesData" type="application\/json">([\s\S]*?)<\/script>/)[1]).length,25);
new vm.Script(drug.match(/<script>([\s\S]*?)<\/script>/)[1]);
for(const id of ["studentMount","overviewBtn","fullscreen","notesBtn"])assert.ok(drug.includes('id="'+id+'"'));
const teacher=drug.match(/<main id="frame">([\s\S]*?)<\/main>/)[1];
assert.equal((teacher.match(/<button\b/g)||[]).length,0,"教師簡報不應含作答或情境選擇按鈕");
assert.equal((teacher.match(/<svg\b/g)||[]).length,0,"危險訊號圖解使用實際圖片素材");
assert.equal((teacher.match(/<img\b/g)||[]).length,3);
const questionSlides=[...teacher.matchAll(/<section class="slide question"[^>]*>([\s\S]*?)<\/section>/g)].map(m=>m[1]);
assert.equal(questionSlides.length,6);
assert.ok(questionSlides.every(s=>/^<div class="question-center"><h1>[^]*?<\/h1><\/div><footer class="foot">[^]*?<\/footer>$/.test(s)),"提問頁只呈現大字問題與固定頁尾");
assert.equal((teacher.match(/class="slide scene-slide dark"/g)||[]).length,5);
assert.ok(drug.includes("score>=19")&&drug.includes("score>=14")&&drug.includes("?assessment=1"));
assert.ok(entries.some(x=>x.id==="drugPrevention"&&x.path==="./decks/drug-prevention-action.html"));
console.log("PASS: teacher-led drug prevention, 25 slides, 6 question pages, 5 staged scenes, 3 sourced images, self-assessment and syntax");

const geometry=read("decks/square-root-geometry.html");
assert.ok(entries.some(e=>e.id==="squareRootGeometry"&&e.path==="./decks/square-root-geometry.html"));
assert.equal((geometry.match(/<section class="slide /g)||[]).length,17);
assert.equal(JSON.parse(geometry.match(/<script id="notesData" type="application\/json">([\s\S]*?)<\/script>/)[1]).length,17);
new vm.Script(geometry.match(/<script id="presenterScript">([\s\S]*?)<\/script>/)[1]);
assert.equal((geometry.match(/<figure>/g)||[]).length,5);
assert.ok(geometry.includes('2d ＜ 新增量 ＜ 4d')&&geometry.includes('a ＞ 49.95'));
assert.ok(geometry.includes('href="../"')&&geometry.includes('id="allNotes"'));
console.log("PASS: square-root geometry, 17 slides, 17 notes, 5 figures, proof and navigation");

assert.ok(!geometry.includes("{eq("),"幾何簡報不得出現未展開的公式模板");

/* 十四項生活技能：課程選單、24頁、三類14項技能、45分鐘備忘及個人評量。 */
const life=read("decks/life-skills-overview.html");
assert.ok(entries.some(e=>e.id==="lifeSkillsOverview"&&e.path==="./decks/life-skills-overview.html"));
assert.equal((life.match(/<section class="slide(?:\s|")/g)||[]).length,24);
const lifeNotes=JSON.parse(life.match(/<script id="notesData" type="application\/json">([\s\S]*?)<\/script>/)[1]);
assert.equal(lifeNotes.length,24);
for(const name of ["自我覺察","情緒調適","抗壓能力","自我管理與監控","自我肯定","同理心","人際溝通","協商技能","有效拒絕","批判性思考","解決問題","做決定","目標設定","倡議宣導"])
 assert.equal(life.split('data-title="'+name+'"').length,2,"技能頁應完整且不重複："+name);
const lifeIds=[...life.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(lifeIds).size,lifeIds.length);
for(const id of ["prev","next","fullscreen","moreBtn","noteBtn","editBtn","exportBtn"])assert.ok(lifeIds.includes(id));
assert.ok(life.includes('href="../"')&&life.includes("width: 1920px")&&life.includes("height: 1080px"));
assert.ok(life.includes("45 分鐘")&&life.includes("尚無信心"));
assert.ok(!life.includes('data-title="分組挑戰：把技能用進生活"')&&!life.includes('id="timerStart"'));
assert.ok(life.includes('data-title="下一次，你會怎麼做？"')&&life.includes('data-title="我的生活技能行動信心"'));
assert.deepEqual([...life.matchAll(/<footer class="footer">.*?<b>(\d{2}) \/ 24<\/b><\/footer>/g)].map(m=>Number(m[1])),Array.from({length:24},(_,i)=>i+1));
new vm.Script(life.match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log("PASS: life skills overview, all 14 skills, 24 slides, notes, navigation and JavaScript");

/* 健多多中央推動研習：八大原則逐頁說明、五向度角色整合、講者提示 */
const workshop=read("decks/health-dodo-central-workshop.html");
assert.ok(entries.some(e=>e.id==="dodoCentralWorkshop"&&e.path==="./decks/health-dodo-central-workshop.html"));
assert.equal((workshop.match(/<section class="slide /g)||[]).length,47);
assert.equal((workshop.match(/<template class="speaker-notes">/g)||[]).length,47);
for(let i=1;i<=8;i++){
 assert.ok(workshop.includes('id="principle-'+i+'"')&&workshop.includes('data-go="principle-'+i+'"'));
}
for(const key of ["A","B","C","D","E"]){
 assert.ok(workshop.includes('id="ai-'+key+'"')&&workshop.includes('id="solve-'+key+'"'));
 const page=workshop.split('id="dimension-'+key+'"')[1].split('</section>')[0];
 assert.ok(workshop.includes('data-go="dimension-'+key+'"'));
 const members=[...page.matchAll(/data-role="([A-E]{2})"/g)].map(m=>m[1]);
 assert.equal(members.length,4);
 assert.ok(members.every(role=>role.includes(key)));
 assert.equal((page.match(/class="support-row"/g)||[]).length,3);
}
assert.ok(!workshop.includes('id="role-AB"'));
for (const slideId of ["manual-cover","p1-1","p1-2","p1-3","p1-4","p1-5","p2-1a","p2-1b","p2-2","p2-3","s3-input","s3-a","s3-b","manual-close"]) assert.ok(workshop.includes('id="'+slideId+'"'));
assert.ok(workshop.includes("data:image/webp;base64,"));
const workshopIds=[...workshop.matchAll(/<section class="slide[^"]*" id="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(workshopIds.slice(0,3),["cover","opening-kingfisher","direction"]);
assert.equal(new Set(workshopIds).size,47);
const coverPage=workshop.split('id="cover"')[1].split('</section>')[0];
assert.ok(coverPage.includes('href="https://kaoelvmpvm.github.io/hps-animal-personality/"')&&coverPage.includes('data:image/png;base64,'));
assert.equal(workshopIds[14],"principle-evidence");
assert.equal(workshopIds[27],"plugin-download");
assert.equal(workshopIds[28],"manual-cover");
const evidencePage=workshop.split('id="principle-evidence"')[1].split('</section>')[0];
assert.ok(evidencePage.includes("健康素養")&&evidencePage.includes("10.1016/j.puhe.2025.106031")&&evidencePage.includes("10.1186/s12889-017-4147-5"));
const pluginPage=workshop.split('id="plugin-download"')[1].split('</section>')[0];
assert.ok(pluginPage.includes('href="https://drive.google.com/file/d/1k7ilw_rdBmUba9M9aVFqYyfYT49A1zUS/view?usp=drivesdk"')&&pluginPage.includes('data:image/png;base64,')&&pluginPage.includes("Add ZIP file"));
assert.ok(workshop.split('id="close"')[1].split('</section>')[0].includes('data-go="plugin-download"'));
const aspirationPage=workshop.split('id="opening-kingfisher"')[1].split('</section>')[0];
assert.ok(aspirationPage.includes('從容不迫的')&&aspirationPage.includes('自在翠鳥')&&aspirationPage.includes('kingfisher.png'));
assert.equal((workshop.match(/<footer><span>板橋國中 高勳頊老師<\/span><span>\d+ ／ 47<\/span><\/footer>/g)||[]).length,47);
for(const name of ["博學貓頭鷹","百變狐狸","築壩海狸","獨行企鵝","偵察獵鷹","囤寶松鼠","領航灰狼","勤勞工蜂","織夢蜘蛛","負重駱駝","自在翠鳥","光譜變色龍","堅毅大象","專業知識","校情洞察","策略創造","行政效能","組織協作","聚焦結果","秉持公平原則","在地智慧導向","診斷在地需求","共同設計方法","反應能力","跨系統應用","永續性"])
 assert.ok(workshop.includes(name));
new vm.Script(workshop.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert.ok(workshop.includes('href="../index.html"'));
console.log("PASS: Health Dodo central workshop: 47 slides, opening QR + kingfisher, evidence + plugin download, 8 principle cases, 5 dimension pages, 13 animals, speaker notes");

/* 食安責任與健康行動意願：課程目錄、20頁、課末四題與3×3回饋矩陣。 */
const foodSafety=read("decks/food-safety-responsibility.html");
assert.ok(entries.some(e=>e.id==="foodSafetyResponsibility"&&e.path==="./decks/food-safety-responsibility.html"&&e.desc.includes("20頁")));
assert.equal((foodSafety.match(/<section class="slide /g)||[]).length,20);
assert.equal((foodSafety.match(/ data-note="/g)||[]).length,20);
for(const title of ["第一次責任分配","第二次責任分配","現實挑戰卡","事件的後續結果","我願意","A｜關注自己","B｜關注自己","C｜關注他人","D｜關注他人","計算我的兩個等第","我的食安守護角色"])assert.ok(foodSafety.includes('data-title="'+title+'"'));
for(const id of ["initialRows","afterRows","roleTabs","revealChallenge","fullscreen","teacherNote"])assert.ok(foodSafety.includes('id="'+id+'"'));
assert.ok(foodSafety.includes('data:image/webp;base64,')&&foodSafety.includes('非事件現場照片'));
const roleMatrix=[...foodSafety.matchAll(/data-self="([012])" data-other="([012])"><h3 data-edit>([^<]+)<\/h3><p data-edit>([^<]+<br>[^<]+)<\/p>/g)];
assert.equal(roleMatrix.length,9);
assert.equal(new Set(roleMatrix.map(m=>m[1]+m[2])).size,9,"每種自我與他人等第組合對應唯一角色");
assert.equal(new Set(roleMatrix.map(m=>m[3])).size,9,"九個角色名稱互異");
assert.ok(roleMatrix.every(m=>m[4].split("<br>").every(line=>line.length>=5)),"每個角色皆有兩行完整正向回饋");
for(const removed of ["以上為教學探問，並非指認其他角色造成該事件。","挑戰卡為通用教學情境，並非本次事件已確認的肇因。","先讓該組說出自己的猜測。","若全班未填寫第一次示範，請依各自紙本紀錄比較。"])assert.ok(!foodSafety.includes(removed),"學生投影片不再顯示教師提示");
new vm.Script(foodSafety.match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log("PASS: food-safety responsibility deck, 20 slides, 4 willingness items, 9 distinct roles and feedback");
