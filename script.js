(() => {
  "use strict";

  const config = window.TAKOYAKI_GAME_CONFIG;
  if (!config) {
    throw new Error("找不到 TAKOYAKI_GAME_CONFIG，請確認 config.js 已正確載入。");
  }

  const STORAGE_KEY = "shinomiyaTakoyakiGame_v1";
  const NORMAL_IMAGE = "assets/images/takoyaki.png";
  const ABNORMAL_IMAGE = "assets/images/takoyaki-red.png";
  const MACHINE_CLOSED = "assets/images/takoyaki-machine-closed.png";
  const MACHINE_OPEN = "assets/images/takoyaki-machine-open.png";

  const elements = {
    stage: document.getElementById("machineStage"),
    machineImage: document.getElementById("machineImage"),
    board: document.getElementById("takoyakiBoard"),
    trayShade: document.getElementById("trayShade"),
    statusPanel: document.getElementById("statusPanel"),
    turnLabel: document.getElementById("turnLabel"),
    roundStatus: document.getElementById("roundStatus"),
    avatar: document.getElementById("avatar"),
    dialogue: document.getElementById("dialogue"),
    startButton: document.getElementById("startButton"),
    resultList: document.getElementById("resultList"),
    attemptCount: document.getElementById("attemptCount"),
    winCount: document.getElementById("winCount"),
    eatenCount: document.getElementById("eatenCount")
  };

  const state = {
    phase: "idle",
    roundToken: 0,
    items: [],
    resultCursor: 0,
    mood: 0,
    stats: {
      attempts: 0,
      wins: 0,
      playerEaten: 0
    }
  };

  function safeLoad() {
    if (!config.saveProgress) return;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;

      const saved = JSON.parse(raw);
      state.mood = Number.isFinite(saved.mood) ? Math.max(0, saved.mood) : 0;
      state.stats.attempts = Number.isFinite(saved.attempts) ? Math.max(0, saved.attempts) : 0;
      state.stats.wins = Number.isFinite(saved.wins) ? Math.max(0, saved.wins) : 0;
      state.stats.playerEaten = Number.isFinite(saved.playerEaten) ? Math.max(0, saved.playerEaten) : 0;
    } catch (error) {
      console.warn("無法讀取遊戲紀錄，將改用本次頁面內的暫存紀錄。", error);
    }
  }

  function safeSave() {
    if (!config.saveProgress) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        mood: state.mood,
        attempts: state.stats.attempts,
        wins: state.stats.wins,
        playerEaten: state.stats.playerEaten
      }));
    } catch (error) {
      console.warn("無法儲存遊戲紀錄。", error);
    }
  }

  function updateStats() {
    elements.attemptCount.textContent = String(state.stats.attempts);
    elements.winCount.textContent = String(state.stats.wins);
    elements.eatenCount.textContent = String(state.stats.playerEaten);
  }

  function randomItem(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function shuffled(list) {
    const copy = [...list];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
    }
    return copy;
  }

  function pickDialogue(key) {
    const lines = config.dialogue[key];
    if (!Array.isArray(lines) || lines.length === 0) return "";
    return randomItem(lines);
  }

  function setDialogue(key) {
    const text = pickDialogue(key);
    elements.dialogue.textContent = text;
  }

  function setAvatar(key) {
    const nextSource = config.avatars[key] || config.avatars.idle;
    elements.avatar.src = nextSource;
    elements.avatar.onerror = () => {
      elements.avatar.onerror = null;
      elements.avatar.src = config.avatars.idle;
    };
  }

  function setStatus(turnText, statusText, mode = "idle") {
    elements.turnLabel.textContent = turnText;
    elements.roundStatus.textContent = statusText;
    elements.statusPanel.className = `status-panel is-${mode}`;
  }

  function setMachineOpen(isOpen) {
    elements.machineImage.src = isOpen ? MACHINE_OPEN : MACHINE_CLOSED;
    elements.machineImage.alt = isOpen ? "打開的章魚燒機" : "蓋著蓋子的章魚燒機";
    elements.board.hidden = !isOpen;
    elements.trayShade.hidden = !isOpen;
  }

  function createResultRows() {
    elements.resultList.innerHTML = "";

    for (let index = 0; index < 10; index += 1) {
      const row = document.createElement("li");
      row.className = "result-row";
      row.innerHTML = `
        <span class="result-number">${index + 1}</span>
        <span class="result-text"></span>
      `;
      elements.resultList.appendChild(row);
    }
  }

  function writeResult(who, content, isAbnormal) {
    const row = elements.resultList.children[state.resultCursor];
    if (!row) return;

    row.querySelector(".result-text").textContent = `${who}／${content}`;
    row.classList.toggle("is-abnormal", isAbnormal);
    state.resultCursor += 1;
  }

  function buildRoundItems() {
    const normalPool = shuffled(config.normalFlavors);
    const flavors = [];

    for (let index = 0; index < 9; index += 1) {
      flavors.push(normalPool[index % normalPool.length]);
    }

    const abnormalPosition = Math.floor(Math.random() * 10);
    const abnormalContent = randomItem(config.abnormalContents);
    const items = [];
    let normalCursor = 0;

    for (let index = 0; index < 10; index += 1) {
      if (index === abnormalPosition) {
        items.push({
          index,
          type: "abnormal",
          content: abnormalContent,
          available: true
        });
      } else {
        items.push({
          index,
          type: "normal",
          content: flavors[normalCursor],
          available: true
        });
        normalCursor += 1;
      }
    }

    return items;
  }

  function renderBoard() {
    elements.board.innerHTML = "";

    state.items.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "takoyaki-slot";
      button.dataset.index = String(item.index);
      button.disabled = true;
      button.setAttribute("aria-label", `第 ${item.index + 1} 顆章魚燒`);
      button.innerHTML = `<img src="${NORMAL_IMAGE}" alt="" draggable="false" />`;
      button.addEventListener("click", () => handlePlayerChoice(item.index));
      elements.board.appendChild(button);
    });
  }

  function getSlot(index) {
    return elements.board.querySelector(`[data-index="${index}"]`);
  }

  function lockBoard() {
    elements.board.querySelectorAll(".takoyaki-slot").forEach((button) => {
      button.disabled = true;
      button.classList.remove("is-clickable");
    });
  }

  function unlockBoardForPlayer() {
    elements.board.querySelectorAll(".takoyaki-slot").forEach((button) => {
      const index = Number(button.dataset.index);
      const item = state.items[index];
      const canChoose = Boolean(item && item.available);
      button.disabled = !canChoose;
      button.classList.toggle("is-clickable", canChoose);
    });
  }

  function markTargeted(index, isTargeted) {
    const slot = getSlot(index);
    if (slot) slot.classList.toggle("is-targeted", isTargeted);
  }

  function removeNormalTakoyaki(index) {
    const slot = getSlot(index);
    if (!slot) return;
    slot.classList.remove("is-targeted", "is-clickable");
    slot.classList.add("is-eaten");
    slot.disabled = true;
  }

  function revealAbnormalTakoyaki(index) {
    const slot = getSlot(index);
    if (!slot) return;
    const image = slot.querySelector("img");
    image.src = ABNORMAL_IMAGE;
    slot.classList.remove("is-targeted", "is-clickable");
    slot.classList.add("is-abnormal");
    slot.disabled = true;
  }

  function wait(ms, token) {
    return new Promise((resolve) => {
      window.setTimeout(() => resolve(token === state.roundToken), ms);
    });
  }

  function availableItems(type = null) {
    return state.items.filter((item) => item.available && (type === null || item.type === type));
  }

  function chooseForShinomiya() {
    const abnormal = availableItems("abnormal")[0];
    const normals = availableItems("normal");

    if (!abnormal) return randomItem(normals);
    if (normals.length === 0) return abnormal;

    // 心情值會跨局累積。每 1 點增加 0.1% 主動選中異常章魚燒的機率。
    const chooseAbnormalChance = Math.min(1, state.mood * config.moodChancePerPoint);
    const willChooseAbnormal = Math.random() < chooseAbnormalChance;

    return willChooseAbnormal ? abnormal : randomItem(normals);
  }

  async function startRound() {
    const token = ++state.roundToken;
    state.phase = "cooking";
    state.items = buildRoundItems();
    state.resultCursor = 0;

    state.stats.attempts += 1;
    safeSave();
    updateStats();

    createResultRows();
    renderBoard();
    lockBoard();
    setMachineOpen(false);
    setAvatar("cooking");
    setDialogue("cooking");
    setStatus("※ 製作中 ※", "章魚燒製作中……", "cooking");
    elements.startButton.textContent = "重新開始這一局";
    elements.stage.classList.add("is-cooking");

    const stillCurrent = await wait(config.timing.cookingMs, token);
    if (!stillCurrent) return;

    elements.stage.classList.remove("is-cooking");
    setMachineOpen(true);
    setStatus("※ 篠宮的回合 ※", "！可以開始吃了！", "ready");

    await shinomiyaTurn(token);
  }

  async function shinomiyaTurn(token = state.roundToken) {
    if (token !== state.roundToken || state.phase === "ended") return;

    state.phase = "shinomiya";
    lockBoard();
    setAvatar("choosing");
    setDialogue("shinomiyaChoosing");
    setStatus("※ 篠宮的回合 ※", "！可以開始吃了！", "ready");

    const chosen = chooseForShinomiya();
    if (!chosen) return;

    markTargeted(chosen.index, true);
    const stillCurrent = await wait(config.timing.shinomiyaPickMs, token);
    if (!stillCurrent) return;

    markTargeted(chosen.index, false);
    resolveChoice("shinomiya", chosen);
  }

  async function resolveChoice(who, item) {
    if (!item || !item.available || state.phase === "ended") return;

    item.available = false;
    const isShinomiya = who === "shinomiya";
    const whoLabel = isShinomiya ? "篠宮" : "你";

    if (item.type === "abnormal") {
      revealAbnormalTakoyaki(item.index);
      writeResult(whoLabel, item.content, true);

      if (isShinomiya) {
        // 篠宮吃下異常章魚燒時，隱藏心情值歸零。
        state.mood = 0;
        state.stats.wins += 1;
        setAvatar("shinomiyaAbnormal");
        setDialogue("shinomiyaAbnormal");
      } else {
        state.stats.playerEaten += 1;
        setAvatar("playerAbnormal");
        setDialogue("playerAbnormal");
      }

      safeSave();
      updateStats();
      endRound();
      return;
    }

    removeNormalTakoyaki(item.index);
    writeResult(whoLabel, item.content, false);

    // 玩家或篠宮每吃一顆正常章魚燒，心情值都 +1。
    state.mood += 1;
    if (!isShinomiya) {
      state.stats.playerEaten += 1;
    }
    safeSave();
    updateStats();

    const token = state.roundToken;

    if (isShinomiya) {
      state.phase = "player";
      setAvatar("normal");
      setDialogue("shinomiyaNormal");
      setStatus("※ 你的回合 ※", "！請選一顆章魚燒！", "ready");
      unlockBoardForPlayer();
    } else {
      state.phase = "between";
      lockBoard();
      setAvatar("normal");
      setDialogue("playerNormal");
      setStatus("※ 篠宮的回合 ※", "正在挑選……", "cooking");

      const stillCurrent = await wait(config.timing.betweenTurnsMs, token);
      if (!stillCurrent) return;
      await shinomiyaTurn(token);
    }
  }

  async function handlePlayerChoice(index) {
    if (state.phase !== "player") return;

    const item = state.items[index];
    if (!item || !item.available) return;

    state.phase = "playerResolving";
    lockBoard();
    markTargeted(index, true);
    setDialogue("playerTurn");
    setStatus("※ 你的回合 ※", "正在品嚐……", "cooking");

    const token = state.roundToken;
    const stillCurrent = await wait(config.timing.playerPickMs, token);
    if (!stillCurrent) return;

    markTargeted(index, false);
    await resolveChoice("player", item);
  }

  function endRound() {
    state.phase = "ended";
    lockBoard();
    setStatus("※ 對決結束 ※", "吃光了……", "ended");
    elements.startButton.textContent = "開始新的一局";
  }

  function initialize() {
    safeLoad();
    updateStats();
    createResultRows();
    setMachineOpen(false);
    setAvatar("idle");
    setDialogue("beforeStart");
    setStatus("※ 對決準備 ※", "點擊左側按鈕開始", "idle");

    elements.startButton.addEventListener("click", startRound);
  }

  initialize();
})();
