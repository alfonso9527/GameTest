# 美術資源與串接規範

素材統一存放 assets/。角色立繪採中國水墨畫結合厚塗；戰鬥採俯視角像素風。角色立繪與戰場角色的服飾、武器、辨識特徵一致。美術助手只負責素材，不擅改戰鬥邏輯；串接由角色或敵人助手處理。

## 角色

現行悟空目錄 assets/characters/sun_wukong_great_sage/，含 portrait.webp、card.webp、walk.png、attack.png、dodge.png、skill.png、staff.png、attack_fx.webp、bind_ring.webp、sea_cast.webp、sea_staff.webp、sea_wave.webp。

設計規格：俯視八方向、每方向6幀、每幀64×64、整張384×512；單方向384×64。建議移動12 FPS、攻擊24 FPS、閃避18 FPS。這是原先美術規格，不代表所有現行檔案都符合；替換前必須檢查實際尺寸、幀序、朝向與程式取樣。不要將不同解析度素材當作固定64×64直接切割。

悟空三版美術方向：妖性齊天大聖、大師兄、鬥戰勝佛。妖性／鬥戰勝佛無金箍；妖性服裝鳳翅紫金冠、鎖子黃金甲、赭黃袍、藕絲步雲履；鬥戰勝佛坐蓮台合掌、金箍棒橫於拇指；大師兄樸素布衣。現行戰鬥僅有已串接的素材，不代表三版皆已實裝。

## 敵人（V7.43 已部署）

| 戰鬥 ID | 資料夾 | 動作 |
|---|---|---|
| normal | assets/enemies/wolf/ | move.webp、attack.webp、death.webp |
| fast | assets/enemies/crow/ | move.webp、attack.webp、death.webp |
| heavy | assets/enemies/boar/ | move.webp、attack.webp、death.webp |

九個 WebP 皆在 GitHub main。來源美術為橫向6幀，先前驗證尺寸2048×682；現行程式 move 12 FPS循環、attack 12 FPS單次、death 8 FPS單次。左右翻轉；定身／暈眩應停止對應動作；死亡視覺獨立於擊殺與碰撞。V7.49 Boss 改為暴君專屬素材（見下）。原圖格式與實際畫面須再次瀏覽器驗證。素材載入失敗時現有程式保留舊圖形 fallback。

### 新增貓妖（V7.46）

ID `wraith_beast`，素材目錄 `assets/enemies/wraith_beast/`；原始三張 WebP 均為 2048×682 RGBA，橫向六幀，move.webp 16 FPS 循環、attack.webp 12 FPS 單次、death.webp 8 FPS 單次。原始檔保留，不重新壓縮。V7.45 已納入三張原始 WebP；程式自動載入並報告三張載入狀態。V7.46 起素材載入不再阻止生成；第一波第一隻固定為貓妖。攻擊圖缺少時改用移動圖，移動圖缺少時保留舊圖形 fallback，死亡圖缺少則略過死亡動畫；完整載入時無須手動匯入。測試面板可匯入包含 `wraith_beast/move`、`wraith_beast/attack`、`wraith_beast/death` 三個 base64 欄位的 JSON，原九張素材包保持相容。實際裁切、比例與畫面效能尚未瀏覽器驗證。

### 蛇妖與熊妖（V7.48）

使用者提供的兩張 2048×682 RGB 三排六幀合圖，原棋盤格為實際像素。上排移動、中排攻擊、下排死亡；按各排實際間隙分割、近白背景去背、保留原比例並統一腳底 y=440，再無損存成三張各 2048×682 RGBA WebP。去背為估算，半透明煙霧邊緣需實際畫面檢查。

| ID | 目錄 | 移動 FPS | 攻擊 FPS | 死亡 FPS | 顯示寬 |
|---|---|---:|---:|---:|---:|
| snake | assets/enemies/snake/ | 10 | 12 | 8 | 120 |
| bear | assets/enemies/bear/ | 8 | 12 | 8 | 112 |

V7.48 依白底回報重新從原始 RGB 合圖計算 Alpha 並去除白色混色邊緣，改用 move.png、attack.png、death.png（2048×682 RGBA），舊 WebP 保留但不再自動載入；深綠底色離線合成無白色矩形，半透明煙霧為估算。JSON 匯入兼容 PNG/WebP。移動循環、其餘單次，預設朝右、依方向翻轉。顯示位置沿用腳底錨點，不擴大碰撞。JSON 匯入接受 snake/ 或 bear/ 三個動作欄位。攻擊傷害時機沿用既有敵人邏輯，尚未做逐幀攻擊命中同步；實際動畫及手機效能待測。

### Boss 暴君（V7.49）

沿用戰鬥 ID `boss`，素材路徑 `assets/enemies/tyrant/`。原始 2048×682 RGBA 合圖上／中／下排拆分，去除原圖標籤、分隔線及少量相鄰幀碎片，保留原始造型與透明度，腳底基準 y=236；每格 320×256。圖上標示 8/12/12，但實際可辨識姿勢為 8/11/11，不補造額外幀。

| 動作 | 檔名 | 尺寸 | 幀數 | FPS |
|---|---|---|---:|---:|
| 移動 | move.png | 2560×256 | 8 | 8 |
| 攻擊 | attack.png | 3520×256 | 11 | 10 |
| 死亡 | death.png | 3520×256 | 11 | 8 |

移動循環，其餘單次；顯示寬 190 世界單位，左右翻轉，不改碰撞與傷害。每個動作皆有獨立幀數和素材尺寸驗證；其他敵人保留原規格。透明底合成預覽已驗證，實際戰鬥畫面待測。

## 卡牌框

assets/ui/card_frames/ 下五個獨立 PNG：card_frame_N.png、card_frame_R.png、card_frame_SR.png、card_frame_SSR.png、card_frame_MY.png。參照該目錄 README。

正式規則：一般藍、稀有紫、珍寶橘、傳說紅、神話黑金。原始美術稿 N 銀灰、R 藍、SR 紫、SSR 金、MY 黑金，色系有差異；現行只正式套用 N/MY 框，N 使用藍色階級標籤。其餘需重新整理色系及輪廓後再套用。保留原始立繪，外框取代舊矩形框；姓名在框內，稀有度／定位共用版型，只改配色。框體實際視覺高度對齊、等比縮放、不可左右壓縮、不得出現多餘黑邊。

V7.53 戰鬥部署／Tab 卡片及拖曳預覽沿用培養頁 N／MY PNG 原始框、opening 與 outer 裁切及 225×320 SVG 比例，不新增普通矩形邊框。V7.55 起恢復編隊／培養同款姓名牌（一般藍、悟空黑金），不顯示定位、等級或戰鬥數值；培養頁仍保留完整姓名與資訊牌。未來新增角色需同步角色 ID 稀有度及對應框參數。

## 新素材交付

以角色 ID 或敵人 ID 分資料夾，命名穩定，透明背景；明確提供原始尺寸、每格尺寸、幀數、排列、朝向、FPS、循環與攻擊命中時刻。上傳後驗證 GitHub 內容與素材路徑，確認 Pages 部署，再以桌機／手機測試裁切、比例、載入及效能。不得只上傳未串接就宣稱完成。

### 魚妖（fish，V7.66）

正式素材尚未提供。需要地下游動（地表波紋／土痕）、破土出現、攻擊、現身後移動、死亡等動畫；目前僅簡易 Canvas 波紋及輪廓供測試，沒有新增或替換其他敵人素材。幀數、尺寸、路徑和攻擊命中幀待美術及角色設計確認。

### 魚妖三組素材（V7.67）

使用者已提供移動／攻擊／死亡三張 2048×682 RGBA WebP，各橫向 6 幀，原圖朝左，維持原始幀序並在繪製時反轉 facing。預設朝右的遊戲座標維持一致。顯示寬 94 世界單位，底線參考 y=480/610/560，FPS 分別 12/12/8，移動循環、其他單次。現身後移動仍沿用地表魚鰭移動圖，無另造素材；隱匿規則獨立於動畫。正式路徑 assets/enemies/fish/move.webp、attack.webp、death.webp；原圖未上傳 GitHub，可先由 ADM 關卡編輯器匯入本機 JSON 素材包，或將原圖上傳該路徑。實際畫面未驗證。

### 敵人圖鑑立繪（V0.82）

八種原圖皆由使用者提供，保留 WebP 原始尺寸，不裁切重繪；各放在 `assets/enemies/{wolf,crow,boar,wraith_beast,snake,bear,fish,tyrant}/portrait.webp`，與戰鬥動畫獨立。程式支援同名資料夾與本機 IndexedDB `bd-enemy-portraits-v1` 素材包，未解鎖暗化，解鎖後可查看大圖。圖片二進位檔尚未提交 GitHub，另提供原圖 ZIP 及匯入 JSON。

### 齊天大聖厚塗試驗 V7.70

保留所有舊素材。候選路徑 `assets/characters/sun_wukong_great_sage/thick/`：walk、attack、dodge、skill、staff、seaCast、seaStaff、bind、clone、giant 各一張 WebP，4096×512，橫向八格，每格512×512。預設原版；可匯入 schema 1、frames 8、cell 512、images 十個 data URI 的 JSON，全部驗證成功才啟用，獨立 IndexedDB 保存。去背和分割為估算，實際畫面待測。原圖二進位尚未提交。

V7.71：上述十張已處理的 4096×512 WebP 已提交至 thick/，原版檔案未覆蓋。啟動自動載入正式路徑，預設厚塗，既有原版選擇保留；載入錯誤可回退原版。原始未分幀圖片不另提交。視覺待測。


## 凱爾（V7.72）
預定原圖路徑 `assets/characters/kyle/portrait.webp`（1086×1448 RGB）、`walk.webp`、`attack.webp`（2048×682 RGBA，各橫向六幀）。保持原圖；逐幀裁切以 round(i×width/6)，朝右／水平鏡像；移動 12 FPS 循環，普攻 24 FPS 單次，待機暫用普攻首幀。顯示寬暫定 72 世界單位，足底錨點暫定 y=505，不改角色判定。JSON schema 1、character=kyle、images 包含三個 WebP data URI。本機頁面匯入不寫入玩家存檔，刷新需重匯；正式路徑到齊後自動載入。原圖二進位未提交，實際觀感待驗證。


V7.73：凱爾三張原始 WebP（立繪、移動、普攻）已納入 `assets/characters/kyle/`，Git blob SHA 與使用者原始附件一致，未重壓縮或改圖。獨立試玩 `game.html?v=7.73&kylePreview=1` 自動載入正式路徑，不需手動匯入；保留 JSON 備援。角色正式能力及其他技能仍待定，既有數值及存檔規則不變。Pages 部署及瀏覽器實測待驗證。


V7.74：凱爾獨立試玩於原始三張素材載入成功後，透過既有道路與部署驗證自動上場（優先路線中段），玩家按開始作戰即可移動／普攻；重開亦同。卡片備援使用新版 battleCardArt 尺寸樣式；載入失敗顯示具體原因。只影響 kylePreview=1，不改正常編隊、存檔或共用部署判定。實際 Pages 瀏覽器測試待驗證。


V7.75：凱爾 J 普攻改為水平面向（與角色左右鏡像一致）的正前方相鄰一格，以敵人中心所在格判定；自身格、側格、後格及更遠格均不命中，越界無命中。保留原攻擊力、冷卻、隱匿判定與其他角色邏輯。使用者提供替換攻擊原圖 2048×682 RGBA 六幀，待二進位正式提交；目前線上自動載入舊攻擊圖，JSON 備援可測新圖。


V7.76：將凱爾普攻正式路徑 `assets/characters/kyle/attack.webp` 替換為使用者第二版六幀原圖（307154 bytes，Git blob ff786346c8fced2ad5a3501f14f803bc390f38e3），不重壓縮，使用新素材快取鍵。保留正前方相鄰單格判定、立繪、移動、既有 FPS、能力與其他角色。試玩 `game.html?v=7.76&kylePreview=1` 無需匯入。實機動畫仍待驗證。


V7.77：凱爾獨立試玩加入 K 拔刀斬，原圖 `assets/characters/kyle/skill.webp`、`skill_fx.webp` 均為 2048×682 RGBA 六幀，原始二進位直接提交。角色動作 12 FPS，在第4幀開始播放獨立 12 FPS 斬擊波；以施放時所在格及水平面向鎖定前方兩格深、上下三格共六格，越界裁切、不含自身格，隱匿規則沿用。暫用 100% ATK 傷害以試玩驗證，不是正式倍率；僅 0.75 秒動畫防重疊，正式冷卻待定。其餘未定技能、閃避保持未開放。試玩不寫收藏及圖鑑，普通角色不受影響。實際瀏覽器視覺測試待驗證。


V7.78：修正凱爾拔刀斬角色與斬擊波原圖不等寬、跨幀污染。保留原始 skill.webp、skill_fx.webp，另存 skill_frames.webp、skill_fx_frames.webp 及 dodge_frames.webp（3072×512，6 格獨立透明幀；依原圖連通區分離、重新置中，衍生 WebP quality 94）。原始 dodge.webp（2048×341）同步提交。Shift／手機閃避沿用共用 0.18 秒位移與無敵、1.2 秒冷卻、地形限制及暫定閃避速度；18 FPS 單次動畫，閃避期間與拔刀斬不重疊，普攻與技能在閃避動畫完畢後可用。拔刀斬範圍及試玩倍率不變，特效等比縮放並裁切在六格內。試玩不修改帳號，其他角色規則不變。離線分幀已檢視，瀏覽器實機待驗證。
