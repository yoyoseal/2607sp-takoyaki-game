/*
  口味、異常內容與台詞
*/
window.TAKOYAKI_GAME_CONFIG = {
  // 正常章魚燒口味。
  normalFlavors: [
    "照燒",
    "蜂蜜芥末",
    "芥末",
    "海苔椒鹽",
    "蜂蜜芥末",
    "起司",
    "海苔",
    "番茄醬",
    "和牛",
    "明太子",
    "蔥鹽",
    "咖哩",
    "醬油"
  ],

  // 異常章魚燒內容物。
  abnormalContents: [
    "古錢",
    "指骨",
    "頭髮",
    "牙齒",
    "彈殼",
    "烏鴉羽毛",
    "濕透的護符",
    "死蟬"
  ],

  // 篠宮台詞。每次會從對應階段隨機抽一句。
  dialogue: {
    beforeStart: [
      "吃個章魚燒而已，\n不用那麼緊張。",
      "你之前應該沒看過這個機器吧？",
	  "……",
      "這台機器不需要食材，\n至於裡面放了什麼……我不知道。"
    ],

    cooking: [
      "我們就別思考食材是怎麼來的了。",
	  "……",
      "（篠宮盯著機器運作……）"
    ],

    shinomiyaChoosing: [
      "那麼先由我來……\n我看看……",
      "……吃這顆吧。",
	  "……",
      "真懷念。"
    ],

    shinomiyaNormal: [
      "嗯，普通的味道，\n輪到你了。",
      "我這顆沒問題，\n換你挑一顆。",
	  "……",
      "還算好吃，\n接下來是你的回合。"
    ],

    shinomiyaAbnormal: [
      "……似乎終於輪到我了。\n這個味道，真懷念。",
      "原來是這顆，\n我還以為它會更硬一點。",
      "我輸了，\n你看起來好像比我更意外？"
    ],

    playerAbnormal: [
      "你選中了啊？\n還以為你會避開那顆。",
      "不能吃的東西記得吐出來，\n……應該還沒吞下去吧？",
      "看來你運氣不太好，\n再一局嗎？"
    ],

    // 額外階段。
    playerTurn: [
      "輪到你了，\n挑一顆吧。",
	  "……",
      "請隨便選一顆順眼的吃。"
    ],

    playerNormal: [
      "真想把這台機器帶回自治會。",
	  "……",
      "話說……\n祭典還好玩嗎？"
    ]
  },

  // 頭像狀態。用同名檔案替換 assets/avatar 內圖片即可。
  avatars: {
    idle: "assets/avatar/avatar-idle.png",
    cooking: "assets/avatar/avatar-cooking.png",
    choosing: "assets/avatar/avatar-choosing.png",
    normal: "assets/avatar/avatar-normal.png",
    shinomiyaAbnormal: "assets/avatar/avatar-abnormal.png",
    playerAbnormal: "assets/avatar/avatar-player-abnormal.png"
  },

  timing: {
    cookingMs: 3000,
    shinomiyaPickMs: 1000,
    playerPickMs: 650,
    betweenTurnsMs: 650
  },

  // 1 點心情值 = 0.1% 機率，因此 0.1% 寫成 0.001。
  moodChancePerPoint: 0.001,

  // true：紀錄與隱藏心情值會保存在瀏覽器；false：重新整理後歸零。
  saveProgress: true
};
