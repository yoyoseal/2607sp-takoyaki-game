# 篠宮的章魚燒對決

固定介面尺寸：`840 × 480 px`，最外層無外框，頁面背景透明。

## 檔案結構

- `index.html`：畫面結構
- `style.css`：介面、章魚燒位置、震動動畫
- `config.js`：口味表、異常內容、各階段台詞、頭像路徑、機率設定
- `script.js`：遊戲流程與紀錄
- `assets/images/`：章魚燒機與章魚燒圖片
- `assets/avatar/`：篠宮各狀態頭像
- `fonts/`：自行放入 `NotoSansJP-Bold.ttf`

## 最常修改的地方

直接打開 `config.js`：

1. `normalFlavors`：正常章魚燒口味表
2. `abnormalContents`：異常章魚燒內容物表
3. `dialogue`：各階段的篠宮台詞
4. `avatars`：各狀態頭像路徑
5. `moodChancePerPoint`：每點心情值增加的機率，`0.001` 等於 `0.1%`

## 心情值規則

- 初始心情值為 0。
- 玩家或篠宮每吃一顆正常章魚燒，心情值 +1。
- 篠宮每次選擇時，以「心情值 × 0.1%」判定是否主動挑中異常章魚燒。
- 玩家吃到異常章魚燒後，心情值保留到下一局。
- 只有篠宮吃到異常章魚燒時，心情值才歸零。
- 心情值不顯示在畫面上。

## 挑戰紀錄

- `嘗試挑戰`：按下開始／重新開始的總局數
- `挑戰成功`：篠宮吃到異常章魚燒的次數
- `吃了幾顆`：玩家累積吃下的章魚燒數量

預設會用瀏覽器的 `localStorage` 保存紀錄與隱藏心情值。若不希望保存，將 `config.js` 內的 `saveProgress` 改為 `false`。

## 字體

將自己的 `NotoSansJP-Bold.ttf` 放入：

```text
fonts/NotoSansJP-Bold.ttf
```

沒有放入時會自動使用系統內的日文／中文字體替代。

## GitHub Pages

將整個資料夾內容上傳到 GitHub repository 根目錄，再到：

`Settings → Pages → Deploy from a branch → main / root`

等待發布完成後即可使用網址開啟。
