(() => {
  "use strict";

  const canvas = document.querySelector("#quest-canvas");
  const context = canvas.getContext("2d");
  const overlay = document.querySelector("#game-overlay");
  const overlayKicker = document.querySelector("#overlay-kicker");
  const overlayTitle = document.querySelector("#overlay-title");
  const overlayText = document.querySelector("#overlay-text");
  const startButton = document.querySelector("#start-button");
  const chapterSelectButton = document.querySelector("#chapter-select-button");
  const storyTitle = document.querySelector("#story-title");
  const storyMilestone = document.querySelector("#story-milestone");
  const storyText = document.querySelector("#story-text");
  const skipTextButton = document.querySelector("#skip-text-button");
  const achievementText = document.querySelector("#achievement-text");
  const chapterTitle = document.querySelector("#chapter-title");
  const chapterKicker = document.querySelector("#chapter-kicker");
  const storyProgressBar = document.querySelector("#story-progress-bar");
  const journeyProgressBar = document.querySelector("#journey-progress-bar");
  const xpValue = document.querySelector("#xp-value");
  const easyToggle = document.querySelector("#easy-toggle");
  const muteToggle = document.querySelector("#mute-toggle");
  const resetButton = document.querySelector("#reset-button");
  const chapterLogButton = document.querySelector("#chapter-log-button");
  const chapterDialog = document.querySelector("#chapter-dialog");
  const chapterLog = document.querySelector("#chapter-log");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const WIDTH = 960;
  const HEIGHT = 540;
  const GROUND = 426;
  const SAVE_KEY = "ada-quest-save-v2";
  const FIXED_STEP = 1000 / 60;

  const chapters = [
    {
      title: "The Beginning",
      shortTitle: "Getting into ADA",
      milestone: "ADA University admission",
      boss: "The Admission Guardian",
      signature: "Letter-shield bash",
      accent: "#22d3ee",
      bossHp: 60,
      achievement: "Admission Guardian cleared",
      story: [
        "I was admitted through the SAT route.",
        "I prepared for only a year, and before that I was preparing with SCE.",
        "I entered ADA University ready to begin my university journey."
      ],
      background: "gate"
    },
    {
      title: "Campus Life",
      shortTitle: "The first semester",
      milestone: "First semester and student life",
      boss: "The Academic Beast",
      signature: "Book slam",
      accent: "#60a5fa",
      bossHp: 80,
      achievement: "Campus Life completed",
      story: [
        "My first semester was challenging, but I did socialize.",
        "The Information Systems class was extremely challenging from my perspective.",
        "I also took part in the university sports club security team, helping manage crowds during football games.",
        "I participate in MUN and have been developing public speaking, research, diplomacy, critical thinking, and understanding international affairs."
      ],
      background: "campus"
    },
    {
      title: "Projects and Teamwork",
      shortTitle: "Building through projects",
      milestone: "Logic Gates, Hour of Code, and Robotics",
      boss: "The Project Master",
      signature: "Laptop laser",
      accent: "#67e8f9",
      bossHp: 100,
      achievement: "Project Master cleared",
      story: [
        "Project 1 was my logic gates project on a breadboard.",
        "Project 2 was Hour of Code, a non-profit education project.",
        "Project 3 was a Robotics project using MakeCode and programming.",
        "I took part in Code Fest 2024 and finished in 4th place."
      ],
      background: "lab"
    },
    {
      title: "Exams and Challenges",
      shortTitle: "The examination trial",
      milestone: "Exams and deadlines",
      boss: "The Exam Guardian",
      signature: "Clock slow-time",
      accent: "#a5b4fc",
      bossHp: 120,
      achievement: "Exam Guardian cleared",
      story: [
        "This chapter represents the challenges of exams and deadlines.",
        "I continue working through difficult study periods by learning and improving.",
        "My progress comes one step at a time."
      ],
      background: "library"
    },
    {
      title: "Discovering My Direction",
      shortTitle: "Finding a direction",
      milestone: "Mathematics and my interests",
      boss: "The Uncertainty",
      signature: "Fog teleport",
      accent: "#60a5fa",
      bossHp: 140,
      achievement: "Direction found",
      story: [
        "I am a Mathematics student at ADA University.",
        "My interests include game development, cybersecurity, chess, and reading.",
        "I am continuing to explore how these interests can support my future."
      ],
      background: "future"
    },
    {
      title: "Skills and Technology",
      shortTitle: "Learning by building",
      milestone: "Programming and cybersecurity",
      boss: "The Code Titan",
      signature: "Glitch projectiles",
      accent: "#22d3ee",
      bossHp: 160,
      achievement: "Code Titan cleared",
      story: [
        "I am learning programming and introductory cybersecurity.",
        "In 2020, I earned certificates in web design, web development, and Python / Python Turtle.",
        "I use Git and GitHub and built this website for SITE 1101."
      ],
      background: "tech"
    },
    {
      title: "Graduation",
      shortTitle: "The Final Goal",
      milestone: "A goal for the future",
      boss: "The Final Boss",
      signature: "Exam-paper storm",
      accent: "#67e8f9",
      bossHp: 180,
      achievement: "Journey complete",
      story: [
        "Graduation is a goal for the journey ahead.",
        "I want to continue developing my technical knowledge and professional abilities.",
        "The journey continues through Mathematics, technology, cybersecurity, projects, and learning."
      ],
      background: "graduation"
    }
  ];

  let save = {
    version: 2,
    unlocked: 0,
    completed: [],
    xp: 0,
    easy: false,
    muted: false
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.version !== 2 || !Array.isArray(parsed.completed)) return;
      save = {
        version: 2,
        unlocked: Math.max(0, Math.min(6, Number(parsed.unlocked) || 0)),
        completed: parsed.completed.filter((value) => Number.isInteger(value) && value >= 0 && value < 7),
        xp: Math.max(0, Number(parsed.xp) || 0),
        easy: Boolean(parsed.easy),
        muted: Boolean(parsed.muted)
      };
    } catch (error) {
      console.error("Could not restore ADA Quest progress.", error);
    }
  }

  function saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (error) {
      console.error("Could not save ADA Quest progress.", error);
    }
  }

  loadSave();

  const keys = new Set();
  const touch = {
    left: false,
    right: false,
    run: false,
    block: false
  };

  const state = {
    chapter: 0,
    phase: "menu",
    lastTime: 0,
    accumulator: 0,
    introTimer: 0,
    fightIntro: "",
    hitStop: 0,
    shake: 0,
    losses: 0,
    paused: false,
    slowTimer: 0,
    projectiles: [],
    damageNumbers: [],
    particles: [],
    combo: 0,
    comboTimer: 0,
    attackChain: 0,
    attackWindow: 0,
    storyIndex: 0,
    storyDone: false,
    typingTimer: null,
    chapterCompleteTimer: 0
  };

  const player = {
    x: 150,
    y: GROUND - 88,
    width: 46,
    height: 88,
    vx: 0,
    direction: 1,
    hp: 100,
    energy: 0,
    state: "idle",
    stateTimer: 0,
    attackTimer: 0,
    attackType: "",
    invulnerable: 0,
    dodgeTimer: 0,
    blockTimer: 0,
    hurtTimer: 0,
    victoryTimer: 0,
    lastLeftTap: 0,
    lastRightTap: 0
  };

  const boss = {
    x: 760,
    y: GROUND - 104,
    width: 62,
    height: 104,
    vx: 0,
    direction: -1,
    hp: 60,
    maxHp: 60,
    state: "idle",
    stateTimer: 0,
    aiState: "approach",
    aiTimer: 45,
    windup: 0,
    signatureTimer: 0,
    hurtTimer: 0,
    phase2: false,
    defeatTimer: 0,
    invulnerable: 0
  };

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(WIDTH * pixelRatio);
    canvas.height = Math.round(HEIGHT * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function resetFighters() {
    player.x = 150;
    player.y = GROUND - player.height;
    player.vx = 0;
    player.direction = 1;
    player.hp = 100;
    player.energy = 0;
    player.state = "idle";
    player.stateTimer = 0;
    player.attackTimer = 0;
    player.attackType = "";
    player.invulnerable = 0;
    player.dodgeTimer = 0;
    player.blockTimer = 0;
    player.hurtTimer = 0;
    player.victoryTimer = 0;

    const chapter = chapters[state.chapter];
    const baseHp = chapter.bossHp;
    boss.x = 760;
    boss.y = GROUND - 104;
    boss.vx = 0;
    boss.direction = -1;
    boss.hp = save.easy ? Math.round(baseHp * 0.7) : baseHp;
    boss.maxHp = boss.hp;
    boss.state = "idle";
    boss.stateTimer = 0;
    boss.aiState = "approach";
    boss.aiTimer = 45;
    boss.windup = 0;
    boss.signatureTimer = 0;
    boss.hurtTimer = 0;
    boss.phase2 = false;
    boss.defeatTimer = 0;
    boss.invulnerable = 0;

    state.projectiles = [];
    state.damageNumbers = [];
    state.particles = [];
    state.hitStop = 0;
    state.shake = 0;
    state.slowTimer = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.attackChain = 0;
    state.attackWindow = 0;
  }

  function currentBossDamage() {
    const level = state.chapter + 1;
    const damage = Math.min(12, 6 + (level - 1));
    return save.easy ? damage * 0.5 : damage;
  }

  function setStoryChapter(index) {
    state.chapter = Math.max(0, Math.min(chapters.length - 1, index));
    const chapter = chapters[state.chapter];
    chapterTitle.textContent = chapter.shortTitle;
    chapterKicker.textContent = `CHAPTER ${state.chapter + 1} OF 7`;
    storyTitle.textContent = chapter.title;
    storyMilestone.textContent = chapter.milestone;
    achievementText.textContent = save.completed.includes(state.chapter)
      ? `Achievement: ${chapter.achievement}`
      : "Achievement locked";
    storyProgressBar.style.width = "0%";
    journeyProgressBar.style.width = `${((save.completed.length) / 7) * 100}%`;
    xpValue.textContent = String(save.xp);
    showStoryTyping(chapter.story);
  }

  function showStoryTyping(lines) {
    clearTimeout(state.typingTimer);
    storyText.innerHTML = "";
    state.storyDone = false;
    if (reducedMotion) {
      storyText.innerHTML = lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
      state.storyDone = true;
      storyProgressBar.style.width = "100%";
      return;
    }

    let lineIndex = 0;
    let charIndex = 0;
    let currentParagraph = null;

    const typeNext = () => {
      if (lineIndex >= lines.length) {
        state.storyDone = true;
        storyProgressBar.style.width = "100%";
        return;
      }
      if (charIndex === 0) {
        currentParagraph = document.createElement("p");
        storyText.appendChild(currentParagraph);
      }
      const line = lines[lineIndex];
      charIndex += 1;
      currentParagraph.textContent = line.slice(0, charIndex);
      const progress = ((lineIndex + charIndex / line.length) / lines.length) * 100;
      storyProgressBar.style.width = `${progress}%`;
      if (charIndex >= line.length) {
        lineIndex += 1;
        charIndex = 0;
      }
      state.typingTimer = window.setTimeout(typeNext, charIndex === 0 ? 220 : 16);
    };
    typeNext();
  }

  function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
  }

  function skipStoryText() {
    clearTimeout(state.typingTimer);
    storyText.innerHTML = chapters[state.chapter].story
      .map((line) => `<p>${escapeHtml(line)}</p>`)
      .join("");
    state.storyDone = true;
    storyProgressBar.style.width = "100%";
  }

  function startChapter(index) {
    if (index > save.unlocked) return;
    state.chapter = index;
    setStoryChapter(index);
    resetFighters();
    state.phase = "intro";
    state.introTimer = 180;
    state.fightIntro = "3";
    overlay.classList.add("is-hidden");
    canvas.focus();
  }

  function showMenu() {
    state.phase = "menu";
    overlayKicker.textContent = "ADA QUEST";
    overlayTitle.textContent = "Your University Journey";
    overlayText.textContent = "Fight through seven chapters and learn the story behind the journey.";
    startButton.textContent = `Start Chapter ${Math.min(save.unlocked + 1, 7)}`;
    chapterSelectButton.hidden = false;
    overlay.classList.remove("is-hidden");
  }

  function showChapterSelect() {
    state.phase = "select";
    overlayKicker.textContent = "CHAPTER SELECT";
    overlayTitle.textContent = "Choose an unlocked chapter";
    overlayText.textContent = "Completed and unlocked chapters are available in the menu.";
    startButton.textContent = "Back";
    chapterSelectButton.hidden = true;
    overlay.classList.remove("is-hidden");
  }

  function showChapterComplete() {
    state.phase = "complete";
    const chapter = chapters[state.chapter];
    if (!save.completed.includes(state.chapter)) {
      save.completed.push(state.chapter);
      save.xp += 100;
      save.unlocked = Math.max(save.unlocked, Math.min(6, state.chapter + 1));
      saveGame();
    }
    achievementText.textContent = `Achievement: ${chapter.achievement}`;
    xpValue.textContent = String(save.xp);
    journeyProgressBar.style.width = `${(save.completed.length / 7) * 100}%`;
    overlayKicker.textContent = `CHAPTER ${state.chapter + 1} COMPLETE`;
    overlayTitle.textContent = chapter.title;
    overlayText.textContent = state.chapter === 6
      ? `Journey complete. XP earned: ${save.xp}. Graduation is a goal for the journey ahead.`
      : `${chapter.achievement}. XP earned: ${save.xp}.`;
    startButton.textContent = state.chapter === 6 ? "View Journey" : "Continue";
    chapterSelectButton.hidden = true;
    overlay.classList.remove("is-hidden");
  }

  function showLoss() {
    state.losses += 1;
    state.phase = "loss";
    overlayKicker.textContent = "BOSS VICTORY";
    overlayTitle.textContent = "The challenge stands";
    overlayText.textContent = state.losses >= 2
      ? "You have tried twice. You can retry or skip this fight and continue the story."
      : "Try again, adjust your timing, or turn on Easy mode.";
    startButton.textContent = "Try Again";
    chapterSelectButton.hidden = false;
    chapterSelectButton.textContent = state.losses >= 2 ? "Skip Fight" : "Easy Mode";
    overlay.classList.remove("is-hidden");
  }

  function startEasyMode() {
    save.easy = true;
    easyToggle.textContent = "Easy: On";
    easyToggle.setAttribute("aria-pressed", "true");
    saveGame();
  }

  function toggleEasy() {
    save.easy = !save.easy;
    easyToggle.textContent = `Easy: ${save.easy ? "On" : "Off"}`;
    easyToggle.setAttribute("aria-pressed", String(save.easy));
    saveGame();
  }

  function toggleMute() {
    save.muted = !save.muted;
    muteToggle.textContent = `Sound: ${save.muted ? "Off" : "On"}`;
    muteToggle.setAttribute("aria-pressed", String(save.muted));
    saveGame();
  }

  function resetAllProgress() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (error) {
      console.error("Could not reset ADA Quest progress.", error);
    }
    save = { version: 2, unlocked: 0, completed: [], xp: 0, easy: save.easy, muted: save.muted };
    state.losses = 0;
    setStoryChapter(0);
    resetFighters();
    showMenu();
  }

  function renderChapterLog() {
    chapterLog.innerHTML = "";
    chapters.forEach((chapter, index) => {
      const unlocked = index <= save.unlocked;
      const completed = save.completed.includes(index);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `chapter-log-entry${completed ? " is-complete" : ""}`;
      button.disabled = !unlocked;
      button.innerHTML = `<strong>${index + 1}. ${chapter.title}</strong><span>${completed ? "Completed" : unlocked ? "Unlocked" : "Locked"} · ${chapter.milestone}</span>`;
      button.addEventListener("click", () => {
        chapterDialog.close();
        startChapter(index);
      });
      chapterLog.appendChild(button);
    });
  }

  let audioContext = null;

  function ensureAudio() {
    if (save.muted) return null;
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioContext = new AudioContextClass();
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }

  function playSound(type) {
    const audio = ensureAudio();
    if (!audio) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const frequencies = {
      hit: 110,
      block: 180,
      special: 260,
      victory: 420,
      defeat: 72,
      ui: 330
    };
    oscillator.type = type === "special" ? "sawtooth" : "square";
    oscillator.frequency.setValueAtTime(frequencies[type] || 220, audio.currentTime);
    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audio.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.12);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.13);
  }

  function setAttack(type) {
    if (state.phase !== "fight" || player.hurtTimer > 0 || player.dodgeTimer > 0) return;
    if (player.attackTimer > 0) {
      if (state.attackWindow > 0 && state.attackChain < 3) {
        state.attackChain += 1;
      }
      return;
    }
    if (type === "special") {
      if (player.energy < 100) return;
      player.energy = 0;
      player.attackType = "special";
      player.attackTimer = 28;
      player.state = "special";
      player.stateTimer = 28;
      playSound("special");
      return;
    }
    const chain = state.attackChain % 3;
    const attackName = chain === 1 ? "kick" : "punch";
    player.attackType = attackName;
    player.attackTimer = attackName === "kick" ? 22 : 18;
    player.state = attackName;
    player.stateTimer = player.attackTimer;
    state.attackChain = (chain + 1) % 3;
    state.attackWindow = 24;
  }

  function startBlock(active) {
    if (state.phase !== "fight") return;
    player.blockTimer = active ? 1 : 0;
    if (active && player.state !== "hurt" && player.attackTimer <= 0) player.state = "block";
  }

  function dodge() {
    if (state.phase !== "fight" || player.dodgeTimer > 0 || player.hurtTimer > 0) return;
    player.dodgeTimer = 24;
    player.invulnerable = 28;
    player.state = "dodge";
    player.stateTimer = 24;
    player.vx = player.direction * 12;
  }

  function playerTakeDamage(amount) {
    if (player.invulnerable > 0 || player.hurtTimer > 0) return;
    let damage = amount;
    if (player.blockTimer > 0) {
      damage = Math.max(1, Math.round(amount * 0.3));
      playSound("block");
    } else {
      playSound("hit");
      player.hurtTimer = 18;
      player.state = "hurt";
      player.stateTimer = 18;
      player.invulnerable = 24;
    }
    player.hp = Math.max(0, player.hp - damage);
    player.energy = Math.min(100, player.energy + 5);
    state.damageNumbers.push({ x: player.x + 20, y: player.y - 12, text: `-${Math.round(damage)}`, life: 45 });
    state.shake = 8;
    state.hitStop = 4;
    spawnParticles(player.x + 20, player.y + 35, "#67e8f9", 7);
  }

  function bossTakeDamage(amount) {
    if (boss.invulnerable > 0) return;
    boss.hp = Math.max(0, boss.hp - amount);
    boss.hurtTimer = 12;
    boss.state = "hurt";
    boss.stateTimer = 12;
    boss.invulnerable = 8;
    player.energy = Math.min(100, player.energy + 10);
    state.damageNumbers.push({ x: boss.x + boss.width / 2, y: boss.y - 12, text: `-${amount}`, life: 45 });
    state.combo += 1;
    state.comboTimer = 90;
    state.hitStop = player.attackType === "special" ? 6 : 4;
    state.shake = player.attackType === "special" ? 12 : 7;
    playSound("hit");
    spawnParticles(boss.x + boss.width / 2, boss.y + 45, chapters[state.chapter].accent, 8);

    if (!boss.phase2 && boss.hp <= boss.maxHp * 0.5) {
      boss.phase2 = true;
      boss.state = "phase";
      boss.stateTimer = 45;
      boss.aiTimer = 10;
      state.shake = 16;
    }
  }

  function spawnParticles(x, y, color, count) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 2 + Math.random() * 4;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 25 + Math.random() * 18,
        color
      });
    }
  }

  function rectangleOverlap(a, b) {
    return a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y;
  }

  function playerAttackHit() {
    const reach = player.attackType === "kick" ? 84 : player.attackType === "special" ? 150 : 72;
    const hitBox = {
      x: player.direction > 0 ? player.x + player.width - 5 : player.x - reach,
      y: player.y + 18,
      width: reach,
      height: 58
    };
    const bossBox = { x: boss.x, y: boss.y, width: boss.width, height: boss.height };
    if (rectangleOverlap(hitBox, bossBox) && boss.invulnerable <= 0) {
      const damage = player.attackType === "special"
        ? 30
        : player.attackType === "kick"
          ? 10
          : state.attackChain === 2
            ? 12
            : 8;
      bossTakeDamage(damage);
    }
  }

  function bossSignatureAttack() {
    const chapter = state.chapter;
    if (chapter === 2 || chapter === 5) {
      state.projectiles.push({
        x: boss.direction > 0 ? boss.x : boss.x - 12,
        y: boss.y + 45,
        vx: boss.direction * (chapter === 5 ? 8 : 6),
        life: 90,
        type: chapter === 5 ? "glitch" : "laser"
      });
    } else if (chapter === 4) {
      boss.x = player.x + (player.direction > 0 ? -150 : 150);
      boss.x = Math.max(90, Math.min(WIDTH - 150, boss.x));
      state.damageNumbers.push({ x: boss.x, y: boss.y - 20, text: "TELEPORT", life: 38 });
    } else if (chapter === 6) {
      for (let i = 0; i < 5; i += 1) {
        state.projectiles.push({
          x: 760 - i * 32,
          y: 200 + i * 28,
          vx: -5,
          life: 110,
          type: "paper"
        });
      }
    }

    if (chapter === 3) state.slowTimer = 180;

    if (Math.abs(player.x - boss.x) < 100) {
      playerTakeDamage(currentBossDamage());
    }
  }

  function updatePlayer() {
    if (player.hurtTimer > 0) {
      player.hurtTimer -= 1;
      if (player.hurtTimer === 0 && player.state === "hurt") player.state = "idle";
    }
    if (player.invulnerable > 0) player.invulnerable -= 1;
    if (player.dodgeTimer > 0) {
      player.dodgeTimer -= 1;
      player.x += player.vx;
      player.vx *= 0.82;
      if (player.dodgeTimer === 0) player.state = "idle";
    }

    if (player.attackTimer > 0) {
      player.attackTimer -= 1;
      if (player.attackTimer === Math.floor((player.attackType === "kick" ? 22 : 18) * 0.55)
        || (player.attackType === "special" && player.attackTimer === 14)) {
        playerAttackHit();
      }
      if (player.attackTimer === 0) {
        player.state = "idle";
        state.attackWindow = state.attackWindow > 0 ? state.attackWindow : 0;
      }
    }

    if (state.attackWindow > 0) state.attackWindow -= 1;
    if (state.comboTimer > 0) {
      state.comboTimer -= 1;
    } else {
      state.combo = 0;
    }

    if (player.dodgeTimer <= 0 && player.attackTimer <= 0 && player.hurtTimer <= 0) {
      const left = keys.has("ArrowLeft") || keys.has("KeyA") || touch.left;
      const right = keys.has("ArrowRight") || keys.has("KeyD") || touch.right;
      const running = keys.has("ShiftLeft") || keys.has("ShiftRight") || touch.run;
      const direction = (right ? 1 : 0) - (left ? 1 : 0);
      if (direction !== 0) {
        player.direction = direction;
        player.vx = direction * (running ? 5.4 : 3.2);
        player.state = running ? "run" : "walk";
      } else if (player.blockTimer > 0) {
        player.vx = 0;
        player.state = "block";
      } else {
        player.vx = 0;
        player.state = "idle";
      }
    }

    if (player.blockTimer > 0) player.blockTimer -= 1;
    if (player.blockTimer <= 0 && player.state === "block" && player.hurtTimer <= 0) player.state = "idle";

    player.x += player.vx;
    player.x = Math.max(55, Math.min(WIDTH - 115, player.x));
    player.y = GROUND - player.height;
  }

  function updateBoss() {
    if (boss.hurtTimer > 0) {
      boss.hurtTimer -= 1;
      if (boss.hurtTimer === 0 && boss.state === "hurt") boss.state = "idle";
    }
    if (boss.invulnerable > 0) boss.invulnerable -= 1;
    if (boss.stateTimer > 0) boss.stateTimer -= 1;
    if (boss.defeatTimer > 0) boss.defeatTimer -= 1;
    boss.direction = player.x < boss.x ? -1 : 1;

    if (boss.state === "phase" || boss.state === "hurt") return;

    const distance = Math.abs(player.x - boss.x);
    const phaseSpeed = boss.phase2 ? 1.35 : 1;
    boss.aiTimer -= 1;

    if (boss.windup > 0) {
      boss.windup -= 1;
      boss.state = "windup";
      if (boss.windup === 0) {
        boss.state = "signature";
        boss.stateTimer = 28;
        bossSignatureAttack();
      }
      return;
    }

    if (boss.aiTimer <= 0) {
      if (distance > 110) {
        boss.aiState = "approach";
        boss.aiTimer = 40 / phaseSpeed;
      } else if (Math.random() < 0.55) {
        boss.aiState = "attack";
        boss.aiTimer = 20;
      } else {
        boss.aiState = "retreat";
        boss.aiTimer = 28;
      }
    }

    if (boss.aiState === "approach") {
      boss.vx = boss.direction * (2.1 * phaseSpeed);
      boss.state = "walk";
      boss.x += boss.vx;
    } else if (boss.aiState === "retreat") {
      boss.vx = -boss.direction * (1.8 * phaseSpeed);
      boss.state = "walk";
      boss.x += boss.vx;
    } else if (boss.aiState === "attack") {
      boss.state = "windup";
      boss.windup = boss.phase2 ? 24 : 34;
      boss.aiState = "recover";
      boss.aiTimer = boss.phase2 ? 42 : 58;
    } else if (boss.aiState === "recover") {
      boss.vx *= 0.7;
      boss.state = "idle";
      if (boss.aiTimer <= 0) boss.aiState = "approach";
    }

    boss.x = Math.max(300, Math.min(WIDTH - 100, boss.x));
  }

  function updateProjectiles() {
    state.projectiles.forEach((projectile) => {
      projectile.x += projectile.vx;
      projectile.life -= 1;
      if (Math.abs(projectile.x - (player.x + player.width / 2)) < 34 &&
        Math.abs(projectile.y - (player.y + player.height / 2)) < 55) {
        playerTakeDamage(currentBossDamage());
        projectile.life = 0;
      }
    });
    state.projectiles = state.projectiles.filter((projectile) => projectile.life > 0 && projectile.x > -50 && projectile.x < WIDTH + 50);
  }

  function updateEffects() {
    state.damageNumbers.forEach((number) => {
      number.y -= 1;
      number.life -= 1;
    });
    state.damageNumbers = state.damageNumbers.filter((number) => number.life > 0);

    state.particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.18;
      particle.life -= 1;
    });
    state.particles = state.particles.filter((particle) => particle.life > 0);
  }

  function updateFight() {
    if (state.hitStop > 0) {
      state.hitStop -= 1;
      updateEffects();
      return;
    }
    if (state.slowTimer > 0) state.slowTimer -= 1;
    updatePlayer();
    updateBoss();
    updateProjectiles();
    updateEffects();
    if (state.shake > 0) state.shake -= 1;

    if (boss.hp <= 0) {
      boss.state = "defeat";
      player.state = "victory";
      player.victoryTimer += 1;
      if (boss.defeatTimer === 0) {
        boss.defeatTimer = 90;
        playSound("victory");
      }
      boss.defeatTimer -= 1;
      if (boss.defeatTimer <= 0) showChapterComplete();
    }

    if (player.hp <= 0) {
      player.state = "defeat";
      boss.state = "victory";
      if (state.chapterCompleteTimer === 0) {
        state.chapterCompleteTimer = 70;
        playSound("defeat");
      }
      state.chapterCompleteTimer -= 1;
      if (state.chapterCompleteTimer <= 0) showLoss();
    }
  }

  function updateIntro() {
    state.introTimer -= 1;
    if (state.introTimer > 150) state.fightIntro = "3";
    else if (state.introTimer > 120) state.fightIntro = "2";
    else if (state.introTimer > 90) state.fightIntro = "1";
    else if (state.introTimer > 0) state.fightIntro = "FIGHT";
    else {
      state.fightIntro = "";
      state.phase = "fight";
    }
  }

  function updateFixed() {
    if (state.phase === "intro") updateIntro();
    else if (state.phase === "fight") updateFight();
  }

  function roundedRect(x, y, width, height, radius) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
  }

  function drawBackground() {
    const chapter = chapters[state.chapter];
    const camera = ((player.x - 150) / (WIDTH - 300)) * 35;
    const gradient = context.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, chapter.accent === "#60a5fa" ? "#17243a" : "#14252a");
    gradient.addColorStop(0.62, "#1b2a30");
    gradient.addColorStop(1, "#090b0d");
    context.fillStyle = gradient;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.save();
    context.translate(-camera * 0.3, 0);
    context.fillStyle = "rgba(209, 213, 219, 0.16)";
    for (let i = -1; i < 8; i += 1) {
      const x = i * 180 + 50;
      context.fillRect(x, 120, 150, 230);
      context.fillStyle = "rgba(34, 211, 238, 0.12)";
      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          context.fillRect(x + 18 + col * 42, 145 + row * 48, 24, 28);
        }
      }
      context.fillStyle = "rgba(209, 213, 219, 0.16)";
    }
    context.restore();

    context.save();
    context.translate(-camera * 0.55, 0);
    context.fillStyle = "rgba(15, 23, 42, 0.72)";
    for (let i = -1; i < 12; i += 1) {
      const x = i * 120;
      context.fillRect(x, 300, 82, 126);
    }
    context.restore();

    context.fillStyle = "#11161a";
    context.fillRect(0, GROUND, WIDTH, HEIGHT - GROUND);
    context.fillStyle = "rgba(34, 211, 238, 0.12)";
    for (let x = 0; x < WIDTH; x += 48) {
      context.fillRect(x, GROUND + 18, 32, 3);
    }

    if (chapter.background === "gate") drawGate();
    if (chapter.background === "campus") drawCampus();
    if (chapter.background === "lab") drawLab();
    if (chapter.background === "library") drawLibrary();
    if (chapter.background === "future") drawFuture();
    if (chapter.background === "tech") drawTechLab();
    if (chapter.background === "graduation") drawGraduation();
  }

  function drawGate() {
    context.fillStyle = "#d1d5db";
    context.fillRect(430, 176, 100, 250);
    context.fillStyle = "#15181d";
    context.fillRect(446, 194, 68, 232);
    context.fillStyle = "#22d3ee";
    context.fillRect(416, 160, 128, 18);
  }

  function drawCampus() {
    context.fillStyle = "#52616a";
    context.fillRect(90, 260, 220, 166);
    context.fillStyle = "#d1d5db";
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        context.fillRect(112 + col * 48, 282 + row * 44, 26, 22);
      }
    }
  }

  function drawLab() {
    context.fillStyle = "#26343a";
    context.fillRect(610, 270, 250, 156);
    context.fillStyle = "#22d3ee";
    context.fillRect(630, 290, 210, 12);
    for (let i = 0; i < 3; i += 1) {
      context.fillStyle = "#d1d5db";
      context.fillRect(650 + i * 70, 330, 48, 34);
      context.fillStyle = "#60a5fa";
      context.fillRect(658 + i * 70, 338, 32, 18);
    }
  }

  function drawLibrary() {
    context.fillStyle = "#3a4247";
    context.fillRect(70, 210, 820, 216);
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 10; col += 1) {
        context.fillStyle = ["#60a5fa", "#22d3ee", "#d1d5db", "#a5b4fc"][col % 4];
        context.fillRect(86 + col * 78, 238 + row * 58, 42, 34);
      }
    }
  }

  function drawFuture() {
    context.save();
    context.globalAlpha = 0.5;
    for (let i = 0; i < 5; i += 1) {
      context.strokeStyle = i % 2 ? "#60a5fa" : "#22d3ee";
      context.lineWidth = 2;
      context.beginPath();
      context.arc(480, 300, 70 + i * 34, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  }

  function drawTechLab() {
    context.fillStyle = "#26343a";
    context.fillRect(0, 240, WIDTH, 186);
    context.fillStyle = "#22d3ee";
    for (let i = 0; i < 8; i += 1) {
      context.fillRect(40 + i * 118, 270, 82, 54);
      context.fillStyle = i % 2 ? "#67e8f9" : "#60a5fa";
      context.fillRect(48 + i * 118, 278, 66, 5);
      context.fillStyle = "#22d3ee";
    }
  }

  function drawGraduation() {
    context.fillStyle = "#d1d5db";
    context.fillRect(420, 190, 120, 236);
    context.fillStyle = "#22d3ee";
    context.beginPath();
    context.moveTo(480, 155);
    context.lineTo(560, 188);
    context.lineTo(480, 220);
    context.lineTo(400, 188);
    context.closePath();
    context.fill();
  }

  function drawPlayer() {
    context.save();
    const centerX = player.x + player.width / 2;
    context.translate(centerX, player.y + player.height);
    context.scale(player.direction, 1);

    const shakeOffset = player.state === "hurt" && !reducedMotion ? Math.sin(player.hurtTimer * 2) * 3 : 0;
    context.translate(shakeOffset, 0);

    context.fillStyle = "rgba(0, 0, 0, 0.38)";
    context.beginPath();
    context.ellipse(0, 3, 28, 7, 0, 0, Math.PI * 2);
    context.fill();

    const moving = player.state === "walk" || player.state === "run";
    const step = moving && !reducedMotion ? Math.sin(performance.now() / 85) * 5 : 0;
    context.strokeStyle = "#334155";
    context.lineWidth = 8;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(-10, -22);
    context.lineTo(-11 - step, -4);
    context.moveTo(10, -22);
    context.lineTo(11 + step, -4);
    context.stroke();

    context.strokeStyle = "#d1d5db";
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(-11 - step, -3);
    context.lineTo(-18 - step, -3);
    context.moveTo(11 + step, -3);
    context.lineTo(18 + step, -3);
    context.stroke();

    context.fillStyle = "#34495b";
    roundedRect(-18, -64, 36, 44, 8);
    context.fill();

    let armOffset = 0;
    if (player.state === "punch") armOffset = 24;
    if (player.state === "kick") armOffset = 18;
    if (player.state === "special") armOffset = 30;
    if (player.state === "block") armOffset = 12;
    if (player.state === "dodge") armOffset = 8;

    context.strokeStyle = "#d7ad8e";
    context.lineWidth = 8;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(14, -53);
    context.lineTo(24 + armOffset, -42);
    context.stroke();

    context.fillStyle = "#d7ad8e";
    context.beginPath();
    context.arc(0, -72, 16, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#d9b552";
    context.beginPath();
    context.arc(-2, -76, 17, Math.PI, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(-17, -75);
    context.quadraticCurveTo(-13, -92, 3, -91);
    context.quadraticCurveTo(16, -89, 17, -74);
    context.lineTo(8, -80);
    context.quadraticCurveTo(-2, -75, -13, -82);
    context.closePath();
    context.fill();

    context.fillStyle = "#263746";
    context.beginPath();
    context.arc(7, -73, 1.5, 0, Math.PI * 2);
    context.fill();

    if (player.state === "special") {
      context.strokeStyle = chapters[state.chapter].accent;
      context.lineWidth = 4;
      context.beginPath();
      context.arc(20 + armOffset, -42, 18, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  }

  function drawBoss() {
    context.save();
    context.translate(boss.x + boss.width / 2, boss.y + boss.height);
    context.scale(boss.direction, 1);

    const pulse = boss.phase2 && !reducedMotion ? Math.sin(performance.now() / 80) * 3 : 0;
    context.fillStyle = "rgba(0, 0, 0, 0.38)";
    context.beginPath();
    context.ellipse(0, 3, 32, 8, 0, 0, Math.PI * 2);
    context.fill();

    let bodyColor = boss.phase2 ? "#67e8f9" : chapters[state.chapter].accent;
    context.fillStyle = bodyColor;
    roundedRect(-30, -82 - pulse / 2, 60, 62, 10);
    context.fill();

    context.fillStyle = "#26343a";
    roundedRect(-24, -116 - pulse, 48, 42, 8);
    context.fill();

    context.fillStyle = "#d1d5db";
    context.beginPath();
    context.arc(-9, -99 - pulse, 4, 0, Math.PI * 2);
    context.arc(9, -99 - pulse, 4, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "#334155";
    context.lineWidth = 9;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(-12, -22);
    context.lineTo(-16, -3);
    context.moveTo(12, -22);
    context.lineTo(16, -3);
    context.stroke();

    context.strokeStyle = bodyColor;
    context.lineWidth = 9;
    context.beginPath();
    context.moveTo(-25, -68);
    context.lineTo(-42, -45);
    context.moveTo(25, -68);
    context.lineTo(42, -45);
    context.stroke();

    if (boss.state === "windup") {
      context.strokeStyle = "#f5f7fa";
      context.lineWidth = 5;
      context.beginPath();
      context.arc(0, -68, 52 + pulse, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = "#f5f7fa";
      context.font = "800 11px Inter, Segoe UI, sans-serif";
      context.textAlign = "center";
      context.fillText(chapters[state.chapter].signature.toUpperCase(), 0, -126);
    }

    context.restore();
  }

  function drawProjectiles() {
    state.projectiles.forEach((projectile) => {
      context.save();
      context.fillStyle = projectile.type === "paper" ? "#d1d5db" : chapters[state.chapter].accent;
      context.shadowBlur = 12;
      context.shadowColor = chapters[state.chapter].accent;
      if (projectile.type === "paper") {
        roundedRect(projectile.x - 14, projectile.y - 10, 28, 20, 3);
      } else {
        context.beginPath();
        context.arc(projectile.x, projectile.y, projectile.type === "glitch" ? 9 : 6, 0, Math.PI * 2);
      }
      context.fill();
      context.restore();
    });
  }

  function drawHud() {
    const chapter = chapters[state.chapter];
    context.fillStyle = "rgba(10, 11, 13, 0.82)";
    roundedRect(24, 20, 322, 58, 10);
    context.fill();
    roundedRect(WIDTH - 346, 20, 322, 58, 10);
    context.fill();

    context.fillStyle = "#f5f7fa";
    context.font = "800 13px Inter, Segoe UI, sans-serif";
    context.textAlign = "left";
    context.fillText("ATILLA", 42, 42);
    context.fillText(chapter.boss.toUpperCase(), WIDTH - 328, 42);

    drawHealthBar(42, 50, 286, 16, player.hp, 100, "#22d3ee");
    drawHealthBar(WIDTH - 328, 50, 286, 16, boss.hp, boss.maxHp, chapter.accent);

    context.fillStyle = "#9ca3af";
    context.font = "700 11px Inter, Segoe UI, sans-serif";
    context.fillText(`ENERGY ${player.energy}`, 42, 68);

    if (state.combo > 1) {
      context.fillStyle = "#f5f7fa";
      context.font = "900 24px Inter, Segoe UI, sans-serif";
      context.textAlign = "right";
      context.fillText(`${state.combo} COMBO`, WIDTH - 24, 112);
      context.textAlign = "left";
    }

    if (state.fightIntro) {
      context.fillStyle = "rgba(10, 11, 13, 0.58)";
      roundedRect(WIDTH / 2 - 105, 150, 210, 92, 16);
      context.fill();
      context.fillStyle = "#f5f7fa";
      context.font = "900 54px Inter, Segoe UI, sans-serif";
      context.textAlign = "center";
      context.fillText(state.fightIntro, WIDTH / 2, 214);
      context.textAlign = "left";
    }

    context.fillStyle = "#f5f7fa";
    context.font = "700 12px Inter, Segoe UI, sans-serif";
    context.textAlign = "center";
    context.fillText(chapter.signature.toUpperCase(), WIDTH / 2, 102);
    context.textAlign = "left";
  }

  function drawHealthBar(x, y, width, height, value, max, color) {
    context.fillStyle = "#262b33";
    roundedRect(x, y, width, height, height / 2);
    context.fill();
    const ratio = Math.max(0, value / max);
    context.fillStyle = color;
    roundedRect(x, y, width * ratio, height, height / 2);
    context.fill();
  }

  function drawEffects() {
    state.damageNumbers.forEach((number) => {
      context.globalAlpha = Math.min(1, number.life / 20);
      context.fillStyle = "#f5f7fa";
      context.font = "900 18px Inter, Segoe UI, sans-serif";
      context.textAlign = "center";
      context.fillText(number.text, number.x, number.y);
      context.textAlign = "left";
    });
    context.globalAlpha = 1;

    state.particles.forEach((particle) => {
      context.globalAlpha = Math.min(1, particle.life / 20);
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  }

  function draw() {
    context.save();
    if (state.shake > 0 && !reducedMotion) {
      context.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }
    drawBackground();
    drawPlayer();
    drawBoss();
    drawProjectiles();
    drawEffects();
    drawHud();
    context.restore();
  }

  function render(time) {
    if (!state.lastTime) state.lastTime = time;
    let frameTime = Math.min(100, time - state.lastTime);
    state.lastTime = time;
    if (!state.paused) {
      state.accumulator += frameTime;
      while (state.accumulator >= FIXED_STEP) {
        updateFixed();
        state.accumulator -= FIXED_STEP;
      }
    }
    draw();
    requestAnimationFrame(render);
  }

  function keyDown(event) {
    if (["ArrowLeft", "ArrowRight", "ArrowDown", "Space"].includes(event.code)) event.preventDefault();
    keys.add(event.code);
    ensureAudio();

    if (event.code === "Space" && !event.repeat) setAttack("chain");
    if (event.code === "KeyE" && !event.repeat) setAttack("special");
    if (event.code === "KeyS" || event.code === "ArrowDown") startBlock(true);
    if (event.code === "KeyK" && !event.repeat) dodge();

    if (event.code === "ArrowLeft" || event.code === "KeyA") {
      const now = performance.now();
      if (now - player.lastLeftTap < 280) dodge();
      player.lastLeftTap = now;
    }
    if (event.code === "ArrowRight" || event.code === "KeyD") {
      const now = performance.now();
      if (now - player.lastRightTap < 280) dodge();
      player.lastRightTap = now;
    }
  }

  function keyUp(event) {
    keys.delete(event.code);
    if (event.code === "KeyS" || event.code === "ArrowDown") startBlock(false);
  }

  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;
    const press = (event) => {
      event.preventDefault();
      ensureAudio();
      button.classList.add("is-active");
      if (control === "left") touch.left = true;
      if (control === "right") touch.right = true;
      if (control === "run") touch.run = true;
      if (control === "block") {
        touch.block = true;
        startBlock(true);
      }
      if (control === "attack") setAttack("chain");
      if (control === "special") setAttack("special");
      if (control === "dodge") dodge();
    };
    const release = (event) => {
      event.preventDefault();
      button.classList.remove("is-active");
      if (control === "left") touch.left = false;
      if (control === "right") touch.right = false;
      if (control === "run") touch.run = false;
      if (control === "block") {
        touch.block = false;
        startBlock(false);
      }
    };
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("pointerleave", release);
  });

  document.addEventListener("keydown", keyDown);
  document.addEventListener("keyup", keyUp);
  window.addEventListener("blur", () => {
    keys.clear();
    touch.left = false;
    touch.right = false;
    touch.run = false;
    touch.block = false;
  });
  document.addEventListener("visibilitychange", () => {
    state.paused = document.hidden;
    state.accumulator = 0;
  });
  window.addEventListener("resize", resizeCanvas);

  startButton.addEventListener("click", () => {
    ensureAudio();
    playSound("ui");
    if (state.phase === "menu") startChapter(save.unlocked);
    else if (state.phase === "select") showMenu();
    else if (state.phase === "complete") {
      if (state.chapter === 6) showMenu();
      else startChapter(state.chapter + 1);
    } else if (state.phase === "loss") {
      resetFighters();
      state.phase = "intro";
      state.introTimer = 180;
      state.fightIntro = "3";
      overlay.classList.add("is-hidden");
    }
  });

  chapterSelectButton.addEventListener("click", () => {
    ensureAudio();
    playSound("ui");
    if (state.phase === "loss" && state.losses >= 2) {
      save.completed = [...new Set([...save.completed, state.chapter])];
      save.unlocked = Math.max(save.unlocked, Math.min(6, state.chapter + 1));
      save.xp += 100;
      saveGame();
      if (state.chapter === 6) showMenu();
      else startChapter(state.chapter + 1);
      return;
    }
    if (state.phase === "menu") {
      renderChapterLog();
      chapterDialog.showModal();
    } else if (state.phase === "loss") {
      startEasyMode();
      resetFighters();
      state.phase = "intro";
      state.introTimer = 180;
      state.fightIntro = "3";
      overlay.classList.add("is-hidden");
    }
  });

  easyToggle.addEventListener("click", toggleEasy);
  muteToggle.addEventListener("click", toggleMute);
  resetButton.addEventListener("click", resetAllProgress);
  skipTextButton.addEventListener("click", skipStoryText);
  chapterLogButton.addEventListener("click", () => {
    ensureAudio();
    renderChapterLog();
    chapterDialog.showModal();
  });

  easyToggle.textContent = `Easy: ${save.easy ? "On" : "Off"}`;
  easyToggle.setAttribute("aria-pressed", String(save.easy));
  muteToggle.textContent = `Sound: ${save.muted ? "Off" : "On"}`;
  muteToggle.setAttribute("aria-pressed", String(save.muted));

  resizeCanvas();
  resetFighters();
  setStoryChapter(save.unlocked);
  showMenu();
  requestAnimationFrame(render);
})();
