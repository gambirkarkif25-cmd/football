/* ===================================
   FOOTBALL TRAINER USER STORAGE SYSTEM
=================================== */

let currentUser = null;
let isLogin = true;

/* ===================================
   USER DATABASE
=================================== */

function getUsers() {
  return JSON.parse(localStorage.getItem("fts_users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("fts_users", JSON.stringify(users));
}

/* ===================================
   TOGGLE LOGIN/SIGNUP
=================================== */

function toggleAuthMode() {
  isLogin = !isLogin;

  const title = document.getElementById("authTitle");

  const btn = document.getElementById("authBtn");

  const label = document.getElementById("switchLabel");

  const nameInput = document.getElementById("signupName");

  if (isLogin) {
    title.innerText = "Login";
    btn.innerText = "Login";
    label.innerText = "Don't have an account?";

    nameInput.style.display = "none";
  } else {
    title.innerText = "Create Account";
    btn.innerText = "Create Account";
    label.innerText = "Already have an account?";

    nameInput.style.display = "block";
  }
}

/* ===================================
   LOGIN / SIGNUP
=================================== */

function handleAuth() {
  const name = document.getElementById("signupName").value.trim();

  const email = document.getElementById("authEmail").value.trim();

  const password = document.getElementById("authPassword").value.trim();

  if (!email || !password) {
    alert("Please fill all fields");
    return;
  }

  let users = getUsers();

  /* LOGIN */

  if (isLogin) {
    const foundUser = users.find(
      (u) => u.email === email && u.password === password,
    );

    if (!foundUser) {
      alert("Invalid email or password");
      return;
    }

    currentUser = foundUser;

    /* SAVE LOGIN SESSION */

    localStorage.setItem("fts_logged_in_user", foundUser.email);

    startApp();

    return;
  }

  /* SIGNUP */

  if (!name) {
    alert("Please enter your name");
    return;
  }

  const exists = users.some((u) => u.email === email);

  if (exists) {
    alert("User already exists");
    return;
  }

  const newUser = {
    id: Date.now(),

    name,
    email,
    password,

    xp: 0,
    level: 1,
    streak: 0,
    sessions: 0,

    position: "",

    stats: {
      cardio: 0,
      strength: 0,
      skills: 0,
      match: 0,
    },

    weeklyPlan: {},

    createdAt: new Date(),
  };

  users.push(newUser);

  saveUsers(users);

  alert("Account created successfully");

  toggleAuthMode();
}

/* ===================================
   START APP
=================================== */

function startApp() {
  document.getElementById("authScreen").style.display = "none";

  loadUserData();

  updateUserUI();
}

/* ===================================
   LOAD USER DATA
=================================== */

function loadUserData() {
  if (!currentUser) return;

  /* PROFILE */

  document.getElementById("profileName").innerText =
    currentUser.name || "Player";

  document.getElementById("profileAvatar").innerText = currentUser.name
    .charAt(0)
    .toUpperCase();

  document.getElementById("nameInput").value = currentUser.name || "";

  document.getElementById("posInput").value = currentUser.position || "";

  /* DASHBOARD */

  document.getElementById("welcomeTitle").innerText =
    `Welcome back, ${currentUser.name} ⚽`;

  document.getElementById("welcomeName").innerHTML =
    `Let's get started, <span>${currentUser.name}</span>`;
}

/* ===================================
   UPDATE USER UI
=================================== */

function updateUserUI() {
  if (!currentUser) return;

  document.getElementById("totalSess").innerText = currentUser.sessions;

  document.getElementById("totalXPprofile").innerText = currentUser.xp;

  document.getElementById("sidebarStreak").innerText = currentUser.streak;

  document.getElementById("headerStreak").innerText = currentUser.streak;

  document.getElementById("levelNum").innerText = currentUser.level;

  document.getElementById("xpCurrent").innerText = currentUser.xp;

  document.getElementById("profilePos").innerText =
    currentUser.position || "No Position";

  /* XP BAR */

  const xpPercent = (currentUser.xp % 200) / 2;

  document.getElementById("xpBar").style.width = `${xpPercent}%`;
}

/* ===================================
   SAVE CURRENT USER
=================================== */

function saveCurrentUser() {
  let users = getUsers();

  users = users.map((u) => {
    if (u.email === currentUser.email) {
      return currentUser;
    }

    return u;
  });

  saveUsers(users);
}

/* ===================================
   UPDATE PROFILE
=================================== */

function updateProfile() {
  if (!currentUser) return;

  currentUser.name = document.getElementById("nameInput").value;

  currentUser.position = document.getElementById("posInput").value;

  saveCurrentUser();

  loadUserData();

  updateUserUI();
}

/* ===================================
   COMPLETE TRAINING
=================================== */

function completeTraining(type = "skills") {
  if (!currentUser) return;

  currentUser.xp += 50;

  currentUser.sessions += 1;

  currentUser.streak += 1;

  currentUser.stats[type] += 1;

  currentUser.level = Math.floor(currentUser.xp / 200) + 1;

  saveCurrentUser();

  updateUserUI();

  alert("Training Complete! +50 XP");
}

/* ===================================
   SAVE WEEKLY PLAN
=================================== */

function saveWeeklyPlan(plan) {
  currentUser.weeklyPlan = plan;

  saveCurrentUser();
}

/* ===================================
   LOGOUT
=================================== */

function logoutUser() {
  localStorage.removeItem("fts_logged_in_user");

  location.reload();
}

/* ===================================
   AUTO LOGIN
=================================== */

window.addEventListener("load", () => {
  const loggedInEmail = localStorage.getItem("fts_logged_in_user");

  if (!loggedInEmail) return;

  const users = getUsers();

  const foundUser = users.find((u) => u.email === loggedInEmail);

  if (!foundUser) return;

  currentUser = foundUser;

  startApp();
});

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TRAINING_TYPES = ["rest", "cardio", "strength", "skills", "match"];
const TYPE_LABELS = {
  rest: "Rest",
  cardio: "Cardio",
  strength: "Strength",
  skills: "Skills",
  match: "Match",
};
const STAT_ICONS = {
  speed: "⚡",
  stamina: "🔋",
  shooting: "🎯",
  dribbling: "🎮",
};
const STAT_COLORS = {
  speed: "#3b8bff",
  stamina: "#00e87a",
  shooting: "#ffb830",
  dribbling: "#ff4b6e",
};
const COACH_MSGS = [
  "Your shooting has improved this week!",
  "Focus on stamina today — you're close to a new level.",
  "Consistency is key. Keep showing up!",
  "Great dribbling progress. Keep it sharp!",
  "Rest days matter too. Recover well.",
  "You're on a roll! Don't break the streak 🔥",
  "Push through today — tomorrow you'll be glad you did.",
];

let state = {
  name: "",
  position: "",
  stats: { speed: 42, stamina: 38, shooting: 55, dribbling: 48 },
  xp: 0,
  level: 1,
  streak: 0,
  highStreak: 0,
  lastTrainDate: "",
  weekPlan: {},
  totalSessions: 0,
  weekSessions: 0,
  weekActivity: [0, 0, 0, 0, 0, 0, 0],
};

let timerInterval = null,
  timerSeconds = 600,
  timerMax = 600,
  timerRunning = false,
  timerPaused = false;
let selectedSession = { type: "skills", dur: 10 };

function load() {
  const saved = localStorage.getItem("ftp_state");
  if (saved) state = JSON.parse(saved);
  if (!state.weekActivity) state.weekActivity = [0, 0, 0, 0, 0, 0, 0];
  if (!state.weekPlan) state.weekPlan = {};
  renderAll();
  setTimeout(() => showCoach(), 2000);
  updateDateLabel();
}

function save() {
  localStorage.setItem("ftp_state", JSON.stringify(state));
}

function renderAll() {
  renderXP();
  renderStats();
  renderWeek();
  renderProgress();
  renderProfile();
  renderWeeklyChart();
  renderWeekSummaryCard();
  document.getElementById("sidebarStreak").textContent = state.streak;
  document.getElementById("headerStreak").textContent = state.streak;
  document.getElementById("welcomeName").innerHTML = state.name
    ? `Ready, <span>${state.name}</span>`
    : `Welcome, <span>Player</span> ⚽`;
  renderTodayTraining();
}

function renderXP() {
  const xpPerLevel = 200;
  const level = Math.floor(state.xp / xpPerLevel) + 1;
  const xpInLevel = state.xp % xpPerLevel;
  state.level = level;
  document.getElementById("levelNum").textContent = level;
  document.getElementById("xpCurrent").textContent = state.xp;
  document.getElementById("xpNext").textContent = level * xpPerLevel;
  setTimeout(() => {
    document.getElementById("xpBar").style.width =
      (xpInLevel / xpPerLevel) * 100 + "%";
  }, 100);
}

function renderStats() {
  const g = document.getElementById("statsGrid");
  g.innerHTML = "";
  const statKeys = ["speed", "stamina", "shooting", "dribbling"];
  statKeys.forEach((k) => {
    const v = state.stats[k];
    const c = document.createElement("div");
    c.className = "stat-card";
    c.innerHTML = `
      <div class="stat-icon">${STAT_ICONS[k]}</div>
      <div class="stat-name">${k}</div>
      <div class="stat-value">${v}</div>
      <div class="stat-bar-bg"><div class="stat-bar-fill" style="--w:${v}%;width:0%;background:${STAT_COLORS[k]};box-shadow:0 0 8px ${STAT_COLORS[k]}44" data-w="${v}"></div></div>
      <div class="stat-change">+${Math.floor(v * 0.12)} this week</div>
    `;
    g.appendChild(c);
  });
  setTimeout(() => {
    document.querySelectorAll(".stat-bar-fill").forEach((b) => {
      b.style.width = b.dataset.w + "%";
    });
  }, 200);
}

function renderWeek(target) {
  const today = new Date();
  const todayIdx = today.getDay() === 0 ? 6 : today.getDay() - 1;
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - todayIdx);

  const containers = target
    ? [document.getElementById(target)]
    : [
        document.getElementById("dashWeekGrid"),
        document.getElementById("plannerWeekGrid"),
      ];
  containers.forEach((container) => {
    if (!container) return;
    container.innerHTML = "";
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const key = d.toDateString();
      const type = state.weekPlan[key] || "rest";
      const isToday = i === todayIdx;
      const card = document.createElement("div");
      card.className = "day-card" + (isToday ? " today" : "");
      card.dataset.key = key;
      card.onclick = () => openDayModal(key, i);
      card.innerHTML = `
        <div class="day-name">${DAYS_OF_WEEK[i]}</div>
        <div class="day-num" style="${isToday ? "color:var(--accent)" : ""}">${d.getDate()}</div>
        <span class="day-type type-${type}">${TYPE_LABELS[type]}</span>
      `;
      container.appendChild(card);
    }
  });
}

function renderTodayTraining() {
  const today = new Date().toDateString();
  const type = state.weekPlan[today] || "rest";
  const msgs = {
    rest: "Recovery is part of training",
    cardio: "Hit the track, build your stamina",
    strength: "Get stronger, push harder",
    skills: "Work on your technique",
    match: "Give it your all on the pitch",
  };
  document.getElementById("todayTrainingTitle").textContent =
    TYPE_LABELS[type] + " Day";
  document.getElementById("todayTrainingMeta").textContent = msgs[type];
}

function openDayModal(key, dayIdx) {
  document.getElementById("modalTitle").textContent =
    "Set Training for " + DAYS_OF_WEEK[dayIdx];
  const opts = document.getElementById("modalOpts");
  opts.innerHTML = "";
  const cur = state.weekPlan[key] || "rest";
  TRAINING_TYPES.forEach((t) => {
    const d = document.createElement("div");
    d.className = "modal-opt" + (cur === t ? " selected" : "");
    d.innerHTML = `<span class="day-type type-${t}">${TYPE_LABELS[t]}</span> <span style="font-size:13px">${
      {
        rest: "Recovery",
        cardio: "Running & Endurance",
        strength: "Gym & Power",
        skills: "Drills & Technique",
        match: "Game / Scrimmage",
      }[t]
    }</span>`;
    d.onclick = () => {
      state.weekPlan[key] = t;
      save();
      closeModal();
      renderWeek();
      renderWeekSummaryCard();
      renderTodayTraining();
    };
    opts.appendChild(d);
  });
  document.getElementById("modalOverlay").style.display = "flex";
}

function renderWeekSummaryCard() {
  const el = document.getElementById("weekSummary");
  if (!el) return;
  const counts = {};
  TRAINING_TYPES.forEach((t) => (counts[t] = 0));
  Object.values(state.weekPlan).forEach(
    (t) => (counts[t] = (counts[t] || 0) + 1),
  );
  el.innerHTML = "";
  TRAINING_TYPES.forEach((t) => {
    if (counts[t]) {
      const row = document.createElement("div");
      row.style.cssText =
        "display:flex;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border)";
      row.innerHTML = `<span class="day-type type-${t}">${TYPE_LABELS[t]}</span><span style="font-size:13px;color:var(--text2)">${counts[t]} day${counts[t] > 1 ? "s" : ""}</span>`;
      el.appendChild(row);
    }
  });
  if (!Object.keys(state.weekPlan).length)
    el.innerHTML =
      '<div style="font-size:13px;color:var(--text3)">No sessions planned yet.</div>';
}

function renderProgress() {
  const bars = document.getElementById("progressBars");
  if (!bars) return;
  bars.innerHTML = "";
  Object.entries(state.stats).forEach(([k, v]) => {
    const div = document.createElement("div");
    div.className = "progress-item";
    div.innerHTML = `
      <div class="progress-header">
        <div class="progress-name">${STAT_ICONS[k]} ${k.charAt(0).toUpperCase() + k.slice(1)}</div>
        <div class="progress-val">${v}</div>
      </div>
      <div class="progress-bar-bg">
        <div class="progress-bar-fill" style="width:0%;background:${STAT_COLORS[k]};box-shadow:0 0 10px ${STAT_COLORS[k]}55" data-w="${v}"></div>
      </div>
    `;
    bars.appendChild(div);
  });
  setTimeout(() => {
    document.querySelectorAll(".progress-bar-fill").forEach((b) => {
      b.style.width = b.dataset.w + "%";
    });
  }, 100);
  document.getElementById("weekSessions").textContent = state.weekSessions || 0;
  document.getElementById("totalXPdisp").textContent = state.xp;
  document.getElementById("highStreak").textContent = state.highStreak || 0;
  const sess = state.totalSessions || 0;
  const emoji = ["🌱", "⚽", "🔥", "🏆", "🌟", "💎"];
  const msgs = [
    "Complete your first session to start!",
    "You're building great habits!",
    "On fire! Keep the streak alive!",
    "Elite level consistency!",
    "Champion material!",
    "You're a football legend!",
  ];
  const tier = Math.min(Math.floor(sess / 3), 5);
  document.getElementById("summaryEmoji").textContent = emoji[tier];
  document.getElementById("summaryTitle").textContent =
    sess === 0 ? "Let's get started!" : [`${sess} sessions completed!`];
  document.getElementById("summaryMsg").textContent = msgs[tier];
}

function renderWeeklyChart() {
  const chart = document.getElementById("weeklyChart");
  if (!chart) return;
  chart.innerHTML = "";
  const max = Math.max(...state.weekActivity, 1);
  state.weekActivity.forEach((v, i) => {
    const col = document.createElement("div");
    col.className = "bar-col";
    const h = Math.max((v / max) * 100, 0);
    col.innerHTML = `<div class="bar-fill" style="height:0px;max-height:120px" data-h="${h}px"></div><div class="bar-label">${DAYS_OF_WEEK[i]}</div>`;
    chart.appendChild(col);
  });
  setTimeout(() => {
    document.querySelectorAll(".bar-fill").forEach((b) => {
      b.style.height = b.dataset.h;
    });
  }, 100);
}

function renderProfile() {
  if (state.name) {
    document.getElementById("nameInput").value = state.name;
    document.getElementById("profileName").textContent = state.name;
    document.getElementById("profileAvatar").textContent =
      state.name[0].toUpperCase();
    document.getElementById("welcomeName").innerHTML =
      `Ready, <span>${state.name}</span>`;
  }
  if (state.position) {
    document.getElementById("posInput").value = state.position;
    document.getElementById("profilePos").textContent =
      "Position: " + state.position;
  }
  document.getElementById("totalSess").textContent = state.totalSessions || 0;
  document.getElementById("totalXPprofile").textContent = state.xp || 0;
  document.getElementById("profileBadges").innerHTML = `
    <span class="badge badge-green"><i class="fas fa-star"></i> Level ${state.level || 1}</span>
    <span class="badge badge-blue">🔥 ${state.streak || 0} Streak</span>
    ${state.highStreak > 5 ? '<span class="badge badge-amber">🏆 High Streaker</span>' : ""}
  `;
}

function updateProfile() {
  state.name = document.getElementById("nameInput").value;
  state.position = document.getElementById("posInput").value;
  save();
  renderProfile();
  document.getElementById("welcomeName").innerHTML = state.name
    ? `Ready, <span>${state.name}</span>`
    : `Welcome, <span>Player</span> ⚽`;
}

function updateDateLabel() {
  const opts = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  document.getElementById("dateSubtitle").textContent =
    new Date().toLocaleDateString("en-US", opts);
}

// SESSION SELECTION
function selectSession(el) {
  document
    .querySelectorAll("#sessionTypeSelector .modal-opt")
    .forEach((o) => o.classList.remove("selected"));
  el.classList.add("selected");
  selectedSession = {
    type: el.dataset.type,
    dur: parseInt(el.dataset.dur),
  };
  resetTraining();
}

// TIMER
function startTraining() {
  if (timerRunning && !timerPaused) return;
  if (!timerRunning) {
    timerSeconds = selectedSession.dur * 60;
    timerMax = timerSeconds;
  }
  timerRunning = true;
  timerPaused = false;
  document.getElementById("startBtn").style.display = "none";
  document.getElementById("resetBtn").style.display = "flex";
  document.getElementById("pauseBtn").style.display = "block";
  document.getElementById("timerLabel").textContent = "Active";
  document.getElementById("pauseIcon").className = "fas fa-pause";
  document.getElementById("pauseText").textContent = "Pause";
  timerInterval = setInterval(() => {
    if (timerPaused) return;
    timerSeconds--;
    updateTimerDisplay();
    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      completeTraining();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const m = Math.floor(timerSeconds / 60),
    s = timerSeconds % 60;
  document.getElementById("timerDisplay").textContent =
    `${m}:${s.toString().padStart(2, "0")}`;
  const pct = timerSeconds / timerMax;
  const circ = 565;
  document.getElementById("timerCircle").style.strokeDashoffset = circ * pct;
}

function togglePause() {
  timerPaused = !timerPaused;
  document.getElementById("timerLabel").textContent = timerPaused
    ? "Paused"
    : "Active";
  document.getElementById("pauseIcon").className = timerPaused
    ? "fas fa-play"
    : "fas fa-pause";
  document.getElementById("pauseText").textContent = timerPaused
    ? "Resume"
    : "Pause";
}

function resetTraining() {
  clearInterval(timerInterval);
  timerRunning = false;
  timerPaused = false;
  timerSeconds = selectedSession.dur * 60;
  timerMax = timerSeconds;
  document.getElementById("startBtn").style.display = "flex";
  document.getElementById("resetBtn").style.display = "none";
  document.getElementById("pauseBtn").style.display = "none";
  document.getElementById("timerLabel").textContent = "Ready";
  const m = Math.floor(timerSeconds / 60),
    s = timerSeconds % 60;
  document.getElementById("timerDisplay").textContent =
    `${m}:${s.toString().padStart(2, "0")}`;
  document.getElementById("timerCircle").style.strokeDashoffset = 0;
}

function completeTraining() {
  timerRunning = false;
  const xpGain = selectedSession.dur * 5;
  const statGains = {
    skills: { shooting: 3, dribbling: 4 },
    cardio: { stamina: 5, speed: 2 },
    strength: { speed: 3, stamina: 3 },
    match: { shooting: 4, dribbling: 3, speed: 2 },
  };
  const gains = statGains[selectedSession.type] || { stamina: 3 };
  Object.entries(gains).forEach(([k, v]) => {
    state.stats[k] = Math.min(99, state.stats[k] + v);
  });
  state.xp += xpGain;
  state.totalSessions = (state.totalSessions || 0) + 1;
  state.weekSessions = (state.weekSessions || 0) + 1;
  const today = new Date();
  const todayIdx = today.getDay() === 0 ? 6 : today.getDay() - 1;
  state.weekActivity[todayIdx] = (state.weekActivity[todayIdx] || 0) + 1;
  const todayStr = today.toDateString();
  if (state.lastTrainDate !== todayStr) {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    state.streak =
      state.lastTrainDate === yesterday.toDateString() ? state.streak + 1 : 1;
    state.lastTrainDate = todayStr;
  }
  state.highStreak = Math.max(state.highStreak || 0, state.streak);
  save();
  document.getElementById("xpGained").textContent = `+${xpGain} XP`;
  document.getElementById("successSub").textContent =
    `${TYPE_LABELS[selectedSession.type]} session done. ${gainText(gains)}`;
  document.getElementById("successOverlay").style.display = "flex";
  document.getElementById("sidebarFire").style.animation =
    "streakPop .5s ease, float 2s ease-in-out infinite";
}

function gainText(g) {
  return Object.entries(g)
    .map(([k, v]) => `+${v} ${k}`)
    .join(", ");
}

function closeSuccess() {
  document.getElementById("successOverlay").style.display = "none";
  resetTraining();
  renderAll();
  showCoachWithMsg(COACH_MSGS[Math.floor(Math.random() * COACH_MSGS.length)]);
}

function showCoach() {
  showCoachWithMsg(COACH_MSGS[Math.floor(Math.random() * COACH_MSGS.length)]);
}

function showCoachWithMsg(msg) {
  document.getElementById("coachMsg").textContent = msg;
  const card = document.getElementById("coachCard");
  card.style.display = "flex";
  clearTimeout(card._timer);
  card._timer = setTimeout(hideCoach, 7000);
}

function hideCoach() {
  document.getElementById("coachCard").style.display = "none";
}

function navigate(page, el) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document
    .querySelectorAll(".nav-item")
    .forEach((n) => n.classList.remove("active"));
  document.getElementById("page-" + page).classList.add("active");
  if (el) el.classList.add("active");
  if (page === "progress") {
    setTimeout(() => {
      renderProgress();
      renderWeeklyChart();
    }, 100);
  }
  if (page === "planner") {
    renderWeek("plannerWeekGrid");
    renderWeekSummaryCard();
  }
  if (typeof window.innerWidth !== "undefined" && window.innerWidth < 600) {
    document.getElementById("sidebar").classList.remove("open");
  }
}

function closeModal(e) {
  if (!e || e.target === document.getElementById("modalOverlay"))
    document.getElementById("modalOverlay").style.display = "none";
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
}

function addRipple(btn, e) {
  const r = document.createElement("span");
  r.className = "ripple";
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  r.style.cssText = `width:${size}px;height:${size}px;top:${e.clientY - rect.top - size / 2}px;left:${e.clientX - rect.left - size / 2}px`;
  btn.appendChild(r);
  setTimeout(() => r.remove(), 500);
}

document.querySelectorAll(".btn").forEach((b) => {
  b.addEventListener("click", function (e) {
    addRipple(this, e);
  });
});

function resetAll() {
  if (!confirm("Reset all progress? This cannot be undone.")) return;
  localStorage.removeItem("ftp_state");
  state = {
    name: "",
    position: "",
    stats: { speed: 42, stamina: 38, shooting: 55, dribbling: 48 },
    xp: 0,
    level: 1,
    streak: 0,
    highStreak: 0,
    lastTrainDate: "",
    weekPlan: {},
    totalSessions: 0,
    weekSessions: 0,
    weekActivity: [0, 0, 0, 0, 0, 0, 0],
  };
  renderAll();
}

load();
