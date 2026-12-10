# 網頁簡報資料庫｜選擇投影片

主網址：https://kaoelvmpvm.github.io/ppt/

此儲存庫已改為多份 HTML 投影片的選擇入口。首頁「選擇投影片」可以開啟每一份簡報；各稿件分別存在 decks/ 資料夾，避免更新一份時覆蓋其他講稿。

## 現有簡報

2026-12-10 更新：首頁已下架《一片衛生棉的校園旅行》八節課及總覽（原始 HTML、分享網址與歷史資料保留）。新增 [BODY LAB｜營養與飲水](https://kaoelvmpvm.github.io/ppt/decks/body-lab-nutrition.html)，14頁。下方舊八節課清單為歷史紀錄。

| 分類 | 簡報 | 網頁 |
|---|---|---|
| 課程 | 八節課總覽 | [開啟](https://kaoelvmpvm.github.io/ppt/decks/course-overview.html) |
| 課程 | 第1節：繪本與月經基礎 | [開啟](https://kaoelvmpvm.github.io/ppt/decks/lesson01-wangzi-intro.html) |
| 課程 | 第2節：偏見與資源障礙 | [開啟](https://kaoelvmpvm.github.io/ppt/decks/lesson02-bias-resource.html) |
| 課程 | 第3節：王子脫魯記 SET（原有14頁，保留不覆蓋） | [開啟](https://kaoelvmpvm.github.io/ppt/decks/menstrual-equity-set.html) |
| 課程 | 第4節：YES 前段初始立場 | [開啟](https://kaoelvmpvm.github.io/ppt/decks/lesson04-yes-start.html) |
| 課程 | 第5節：《經彩人生》與制度 | [開啟](https://kaoelvmpvm.github.io/ppt/decks/lesson05-life-cost-policy.html) |
| 課程 | 第6節：DO 情境決策 | [開啟](https://kaoelvmpvm.github.io/ppt/decks/lesson06-do.html) |
| 課程 | 第7節：YES 倡議徽章 | [開啟](https://kaoelvmpvm.github.io/ppt/decks/lesson07-yes-badge.html) |
| 課程 | 第8節：YES 分享與反思 | [開啟](https://kaoelvmpvm.github.io/ppt/decks/lesson08-yes-reflection.html) |
| 其他 | 健促 AI 健多多（原有16頁） | [開啟](https://kaoelvmpvm.github.io/ppt/decks/health-dodo.html) |
| 其他 | 五週暑期輔導規劃（原有17頁） | [開啟](https://kaoelvmpvm.github.io/ppt/decks/summer-study-plan.html) |

本次新增8份網頁簡報，共47頁（總覽4頁；第1節7頁；第2、4、5、6、7、8節各6頁），並保留原有第三節 SET 14頁。首頁將九份課程簡報與兩份其他簡報分區呈現。

新增課程簡報使用 `decks/course-common.css` 和 `decks/course-common.js` 共用操作與16:9版型；每份都有投影片總覽、講者備忘、全螢幕、鍵盤翻頁及返回首頁功能。

**注意：** 新增課程簡報中的角色與情境圖，直接讀取公開的 SET 圖片素材網址，未在本 repo 重複上傳圖片。若 SET 圖片來源搬移，需要同步更新外部連結。

SET 學生遊戲本體仍維持在獨立儲存庫：https://kaoelvmpvm.github.io/menstrual-equity-set-jh/

## 操作方式

- **←／→**：上一頁／下一頁；也支援 PageUp/PageDown 和投影筆模擬的方向鍵。
- **F／全螢幕**：切換全螢幕。
- **N**：講者備忘；**O**：投影片總覽。
- 底部保留「上一頁、下一頁、全螢幕、更多」，其他控制移至「更多」。
- SET 的 QR Code 採內建SVG矩陣，無須依賴外部QR網站；投影前仍需確定學生遊戲網站可以連線。
- SET 答題倒數預設20分鐘，可增減5分鐘、暫停及重設。時間只是教師節奏工具，不可代替學生思考。
- SET 抽人討論：候選座號已固定於程式內，不在簡報畫面或抽選動畫中列出。直接按「開始抽人」即可隨機抽選；同一輪不重複，按「重新開始」可清除本輪紀錄。此為公開 GitHub Pages 靜態網站，程式原始碼仍可檢視，**僅隱藏畫面中的名單，不具備保密或防作弊機制**。

## 新增其他簡報

1. 新增獨立 HTML 到 decks/ ，例如 decks/my-lecture.html。
2. 在 decks/catalog.js 的 window.PPT_DECKS 陣列加入對應的標題、副標、路徑與色彩。
3. 提交到 main；GitHub Actions 將先執行 node tests/site.cjs，再發布整個靜態網站到 GitHub Pages。
4. 新投影片可沿用 decks/set.css、decks/set.js 的控制架構，或使用獨立 HTML/CSS/JS；首頁只需登記對應路徑。

## 備註

- 教學講演所呈現的學生問答或討論題僅為教學示例，不應視為班級真實學生的回答。
- 任何公開錄影應依校方對學生個人資訊與影像的規範進行告知及必要的授權。
- 原健多多簡報的策略分享連結已隨檔案移動修正為 ../share/。

## 八節課教材的實作狀態

- 第3節 SET 已有可用的10題情境互動、回饋修正、QR Code 與學習紀錄功能；本次未修改其答案或抽人規則。
- 第5節簡報提供既有《經彩人生》網站入口。上課前應再確認連線、數值設定及課堂條件。
- 第7節提供既有經彩青春 YES 徽章工具入口，但前段與後段的資料串接仍待完成；目前可搭配紙本前後立場紀錄。
- 第6節 Do 本案專用數位分支遊戲尚未上線；簡報提供紙本情境推演與相同評量準則，不宣稱已具備數位通關資料。
- 校內生理用品取用資訊、最新官方指引及學生實際課堂成果，須在授課前或授課後依真實情況查證與填入。
