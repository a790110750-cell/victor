const STORAGE_KEY = "cursor-learning-helper-progress-v2";
const SELECTED_PHASE_KEY = "cursor-learning-helper-selected-phase-v1";
const CHECKLIST_STORAGE_KEY = "cursor-learning-helper-checklist-v1";
let toastTimer = null;

const learningPhases = [
  {
    id: "phase1",
    title: "1) 创建网页基础结构：HTML 页面 + CSS 样式 + JS 交互",
    tasks: [
      { id: "p1_structure", title: "创建 src/assets/docs 目录", hint: "先完成统一项目结构" },
      { id: "p1_page", title: "搭建 index.html 基础页面", hint: "包含标题、主要区块和底部信息" },
      { id: "p1_style", title: "补齐基础样式", hint: "保证布局清晰、可读性良好" },
    ],
  },
  {
    id: "phase2",
    title: "2) 在 Cursor 中迭代页面：先做 MVP，再逐步增强",
    tasks: [
      { id: "p2_mvp", title: "先完成 MVP 页面", hint: "保证功能最小可用即可" },
      { id: "p2_interaction", title: "增加一个基础交互", hint: "例如按钮点击后的页面反馈" },
      { id: "p2_refine", title: "做一次小优化", hint: "优化文案、结构或样式细节" },
    ],
  },
  {
    id: "phase3",
    title: "3) 维护网页：记录改动日志，使用回归清单检查",
    tasks: [
      { id: "p3_log", title: "记录一次维护日志", hint: "写明目标、改动和结果" },
      { id: "p3_regression", title: "执行回归检查", hint: "页面打开、按钮、数据保存都测试" },
      { id: "p3_fix", title: "修复一个已发现问题", hint: "哪怕是小问题也要记录处理方式" },
    ],
  },
  {
    id: "phase4",
    title: "4) 新增功能：拆分小任务，逐步实现并验证",
    tasks: [
      { id: "p4_split", title: "拆分功能任务", hint: "把一个新功能拆成 2-3 小步骤" },
      { id: "p4_build", title: "实现新功能", hint: "先完成核心逻辑，再补细节" },
      { id: "p4_verify", title: "验证新功能 + 回归旧功能", hint: "确保新增不影响原有体验" },
    ],
  },
  {
    id: "phase5",
    title: "5) 部署上线：推送代码并发布到 Vercel",
    tasks: [
      { id: "p5_repo", title: "准备代码仓库", hint: "上传项目到 GitHub" },
      { id: "p5_deploy", title: "完成首次部署", hint: "在 Vercel 导入项目并发布" },
      { id: "p5_online_check", title: "完成线上验收", hint: "确认线上链接可访问且功能正常" },
    ],
  },
];

const faqs = [
  {
    q: "我每次都担心技术栈变来变去怎么办？",
    a: "在项目里放 `.cursor/rules/tech-stack-defaults.mdc`，并设置 alwaysApply: true，让 Cursor 默认遵循同一方案。",
  },
  {
    q: "如何让 Cursor 先给我简单版本？",
    a: "提示词写清楚：先做 MVP，不要引入框架，不要加复杂依赖，然后再逐步增强。",
  },
  {
    q: "改完功能后怎么避免出错？",
    a: "固定回归清单：页面打开、核心按钮、数据保存、部署链接 4 项都检查一遍。",
  },
];

const checklistItems = [
  "页面能正常打开（无白屏、无明显布局错乱）",
  "核心按钮交互可用（点击后有预期反馈）",
  "任务进度可保存（刷新后状态不丢失）",
  "文档已更新（本次改动与验证步骤已记录）",
  "部署链接可访问（线上版本与本地一致）",
];

const glossaryItems = [
  {
    term: "HTML",
    meaning: "网页骨架语言，负责页面结构，比如标题、段落、按钮。",
  },
  {
    term: "CSS",
    meaning: "网页样式语言，负责颜色、布局、字体、间距和动画。",
  },
  {
    term: "JavaScript (JS)",
    meaning: "网页交互逻辑语言，负责点击事件、数据处理和动态更新页面。",
  },
  {
    term: "SRC",
    meaning: "常见源码目录名，通常放主要页面和脚本文件。",
  },
  {
    term: "ASSETS",
    meaning: "静态资源目录，放图片、图标、字体等文件。",
  },
  {
    term: "Vercel",
    meaning: "常用网页部署平台，可把本地项目快速发布成线上链接。",
  },
  {
    term: "MVP",
    meaning: "最小可用版本，先做能用的核心功能，再逐步完善。",
  },
  {
    term: "Deploy / 部署",
    meaning: "把本地网页发布到线上，让别人也能通过链接访问。",
  },
  {
    term: "API",
    meaning: "应用程序接口。前端通过 API 和后端交换数据。",
  },
  {
    term: "JSON",
    meaning: "常见数据格式，接口返回内容经常是 JSON。",
  },
  {
    term: "DOM",
    meaning: "浏览器把 HTML 解析成 DOM，JS 通过它修改页面。",
  },
  {
    term: "UI",
    meaning: "用户界面，指页面视觉和控件布局。",
  },
  {
    term: "UX",
    meaning: "用户体验，强调操作是否顺畅、是否易理解。",
  },
  {
    term: "Responsive / 响应式",
    meaning: "同一页面适配手机、平板和桌面不同尺寸。",
  },
  {
    term: "Breakpoint / 断点",
    meaning: "CSS 里切换布局的屏幕宽度阈值。",
  },
  {
    term: "Repository / Repo",
    meaning: "代码仓库，一般托管在 GitHub。",
  },
  {
    term: "Commit",
    meaning: "一次代码提交快照，用于记录改动历史。",
  },
  {
    term: "Branch",
    meaning: "分支。可在不影响主线的情况下开发新功能。",
  },
  {
    term: "Merge",
    meaning: "把分支改动合并回主分支。",
  },
  {
    term: "Bug",
    meaning: "程序中的错误或不符合预期的行为。",
  },
  {
    term: "Debug",
    meaning: "定位并修复 Bug 的过程。",
  },
  {
    term: "npm",
    meaning: "JavaScript 包管理工具，用于安装和管理依赖。",
  },
  {
    term: "Package",
    meaning: "第三方功能包，可通过 npm 安装使用。",
  },
  {
    term: "CDN",
    meaning: "内容分发网络，可更快加载静态资源。",
  },
  {
    term: "LocalStorage",
    meaning: "浏览器本地存储，可在刷新后保留数据。",
  },
  {
    term: "SEO",
    meaning: "搜索引擎优化，帮助网页更容易被搜索到。",
  },
];

const logTemplateText = `# 本次维护记录
日期：
目标：
改动内容：
自测结果：
问题与处理：
下次计划：`;

function getSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed ? parsed : {};
  } catch (_error) {
    return {};
  }
}

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function getSavedSelectedPhaseIndex() {
  const raw = Number(localStorage.getItem(SELECTED_PHASE_KEY));
  return Number.isInteger(raw) ? raw : 0;
}

function saveSelectedPhaseIndex(index) {
  localStorage.setItem(SELECTED_PHASE_KEY, String(index));
}

function getSavedChecklistState() {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed ? parsed : {};
  } catch (_error) {
    return {};
  }
}

function saveChecklistState(state) {
  localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(state));
}

function getAllTasks() {
  return learningPhases.flatMap((phase) => phase.tasks);
}

function getPhaseCompletionInfo(progressMap) {
  return learningPhases.map((phase) => {
    const doneCount = phase.tasks.filter((task) => Boolean(progressMap[task.id])).length;
    return {
      total: phase.tasks.length,
      doneCount,
      isDone: doneCount === phase.tasks.length,
    };
  });
}

function getUnlockedPhaseIndex(progressMap) {
  const completion = getPhaseCompletionInfo(progressMap);
  let unlocked = 0;

  for (let i = 0; i < completion.length - 1; i += 1) {
    if (completion[i].isDone) unlocked = i + 1;
    else break;
  }
  return unlocked;
}

function getActivePhaseIndex(progressMap) {
  const unlocked = getUnlockedPhaseIndex(progressMap);
  const selected = getSavedSelectedPhaseIndex();
  return Math.min(Math.max(selected, 0), unlocked);
}

function renderRoadmap(activePhaseIndex, progressMap) {
  const roadmapList = document.getElementById("roadmapList");
  const completion = getPhaseCompletionInfo(progressMap);
  const unlocked = getUnlockedPhaseIndex(progressMap);
  const roadmapHint = document.getElementById("roadmapHint");

  roadmapList.innerHTML = learningPhases
    .map((phase, index) => {
      const phaseDone = completion[index].isDone;
      const phaseUnlocked = index <= unlocked;
      const isActive = index === activePhaseIndex;
      const statusLabel = phaseDone ? "已完成" : phaseUnlocked ? (isActive ? "当前进行中" : "可进入") : "未解锁";

      return `
        <li class="roadmap-item ${phaseDone ? "done" : ""} ${!phaseUnlocked ? "locked" : ""} ${isActive ? "active" : ""}">
          <div class="roadmap-header">
            <button class="roadmap-btn" data-phase-index="${index}">
              ${phaseUnlocked ? "" : '<span class="roadmap-lock" aria-hidden="true">🔒</span>'}
              ${phase.title}
            </button>
            <span class="roadmap-status">${statusLabel}</span>
          </div>
          <small class="roadmap-meta">任务进度：${completion[index].doneCount}/${completion[index].total}</small>
        </li>
      `;
    })
    .join("");

  roadmapHint.textContent =
    unlocked === learningPhases.length - 1 && completion[unlocked].isDone
      ? "所有阶段都已完成，太棒了。"
      : `当前规则：完成当前阶段全部任务后，自动解锁下一阶段（已解锁到第 ${unlocked + 1} 阶段）。`;
}

function renderFaqs() {
  const faqList = document.getElementById("faqList");
  faqList.innerHTML = faqs
    .map(
      (item) => `
      <details>
        <summary>${item.q}</summary>
        <p>${item.a}</p>
      </details>
    `,
    )
    .join("");
}

function renderChecklist() {
  const checklist = document.getElementById("checklist");
  const state = getSavedChecklistState();
  checklist.innerHTML = checklistItems
    .map((item, index) => {
      const itemId = `check-${index + 1}`;
      const checked = Boolean(state[itemId]);
      return `
        <li class="check-item ${checked ? "done" : ""}">
          <input type="checkbox" id="${itemId}" data-check-id="${itemId}" ${checked ? "checked" : ""} />
          <label for="${itemId}">${item}</label>
        </li>
      `;
    })
    .join("");
}

function renderNavSearchResults(keyword) {
  const navSearchHint = document.getElementById("navSearchHint");
  const navSearchResults = document.getElementById("navSearchResults");
  if (!navSearchResults || !navSearchHint) return;

  const normalized = keyword.trim().toLowerCase();
  if (!normalized) {
    navSearchHint.textContent = "输入术语查看解释";
    navSearchResults.innerHTML = "";
    return;
  }

  const matched = glossaryItems.filter((item) =>
    `${item.term} ${item.meaning}`.toLowerCase().includes(normalized),
  );

  navSearchHint.textContent = `匹配到 ${matched.length} 条`;
  navSearchResults.innerHTML =
    matched.length > 0
      ? matched
          .map(
            (item) => `
      <dt>${item.term}</dt>
      <dd>${item.meaning}</dd>
    `,
          )
          .join("")
      : "<dt>未匹配到术语</dt><dd>可尝试：css、api、json、部署、localstorage。</dd>";
}

function bindGlossarySearchEvents() {
  const desktopInput = document.getElementById("navGlossarySearchInput");
  const mobileInput = document.getElementById("mobileGlossarySearchInput");
  const mobileSearchToggleBtn = document.getElementById("mobileSearchToggleBtn");
  const mobileSearchCloseBtn = document.getElementById("mobileSearchCloseBtn");
  const navSearchPanel = document.getElementById("navSearchPanel");

  if (desktopInput && navSearchPanel) {
    const openPanelWithDesktopValue = () => {
      navSearchPanel.hidden = false;
      if (mobileInput) mobileInput.value = desktopInput.value;
      renderNavSearchResults(desktopInput.value);
    };

    desktopInput.addEventListener("focus", openPanelWithDesktopValue);
    desktopInput.addEventListener("input", openPanelWithDesktopValue);
  }

  if (mobileSearchToggleBtn && navSearchPanel) {
    mobileSearchToggleBtn.addEventListener("click", () => {
      navSearchPanel.hidden = false;
      if (mobileInput) {
        mobileInput.value = desktopInput ? desktopInput.value : "";
        mobileInput.focus();
      }
      renderNavSearchResults(desktopInput ? desktopInput.value : "");
    });
  }

  if (mobileInput) {
    mobileInput.addEventListener("input", () => {
      if (desktopInput) desktopInput.value = mobileInput.value;
      renderNavSearchResults(mobileInput.value);
    });
  }

  if (mobileSearchCloseBtn && navSearchPanel) {
    mobileSearchCloseBtn.addEventListener("click", () => {
      navSearchPanel.hidden = true;
      renderNavSearchResults("");
    });
  }

  document.addEventListener("click", (event) => {
    if (!navSearchPanel || navSearchPanel.hidden) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const withinNavSearch = target.closest(".nav-search");
    if (withinNavSearch) return;
    navSearchPanel.hidden = true;
    renderNavSearchResults("");
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

function launchConfettiBurst(originX, originY, count = 26) {
  const colors = ["#2563eb", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#14b8a6"];

  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${originX}px`;
    piece.style.top = `${originY}px`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.setProperty("--x-drift", `${(Math.random() - 0.5) * 220}px`);
    piece.style.setProperty("--y-drop", `${120 + Math.random() * 180}px`);
    piece.style.setProperty("--rot", `${Math.floor(Math.random() * 540 - 270)}deg`);
    document.body.appendChild(piece);

    setTimeout(() => {
      piece.remove();
    }, 1050);
  }
}

function updateProgressUI(progressMap) {
  const allTasks = getAllTasks();
  const doneCount = allTasks.filter((task) => Boolean(progressMap[task.id])).length;
  const percent = Math.round((doneCount / allTasks.length) * 100);
  const progressBar = document.getElementById("progressBar");
  const progressText = document.getElementById("progressText");
  progressBar.value = percent;
  progressText.textContent = `${percent}%`;
}

function renderTasks(activePhaseIndex, progressMap) {
  const taskList = document.getElementById("taskList");
  const unlocked = getUnlockedPhaseIndex(progressMap);
  const phase = learningPhases[activePhaseIndex];
  const isPhaseUnlocked = activePhaseIndex <= unlocked;
  const taskPhaseTitle = document.getElementById("taskPhaseTitle");
  taskPhaseTitle.textContent = `当前阶段：${phase.title}`;

  taskList.innerHTML = phase.tasks
    .map((task) => {
      const checked = Boolean(progressMap[task.id]);
      return `
        <li class="task-item ${checked ? "done" : ""} ${!isPhaseUnlocked ? "locked" : ""}">
          <input type="checkbox" id="task-${task.id}" ${checked ? "checked" : ""} data-task-id="${task.id}" ${isPhaseUnlocked ? "" : "disabled"} />
          <label for="task-${task.id}">
            <strong>${task.title}</strong>
            <small>${task.hint}</small>
          </label>
        </li>
      `;
    })
    .join("");

  updateProgressUI(progressMap);
}

function bindTaskEvents() {
  const taskList = document.getElementById("taskList");
  taskList.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (!target.matches("input[type='checkbox'][data-task-id]")) return;

    const progressMap = getSavedProgress();
    const currentPhaseIndex = getActivePhaseIndex(progressMap);
    const beforeCompletion = getPhaseCompletionInfo(progressMap);

    progressMap[target.dataset.taskId] = target.checked;
    saveProgress(progressMap);

    const afterCompletion = getPhaseCompletionInfo(progressMap);
    let nextPhaseIndex = getActivePhaseIndex(progressMap);

    if (
      currentPhaseIndex < learningPhases.length - 1 &&
      !beforeCompletion[currentPhaseIndex].isDone &&
      afterCompletion[currentPhaseIndex].isDone
    ) {
      nextPhaseIndex = currentPhaseIndex + 1;
      saveSelectedPhaseIndex(nextPhaseIndex);
      showToast(`已解锁下一阶段：${learningPhases[nextPhaseIndex].title}`);
    } else if (
      currentPhaseIndex === learningPhases.length - 1 &&
      !beforeCompletion[currentPhaseIndex].isDone &&
      afterCompletion[currentPhaseIndex].isDone
    ) {
      showToast("恭喜你，所有阶段任务已完成。");
    }

    renderApp(nextPhaseIndex);
  });
}

function bindChecklistEvents() {
  const checklist = document.getElementById("checklist");
  checklist.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (!target.matches("input[type='checkbox'][data-check-id]")) return;

    const state = getSavedChecklistState();
    state[target.dataset.checkId] = target.checked;
    saveChecklistState(state);

    const wrapper = target.closest(".check-item");
    if (wrapper) wrapper.classList.toggle("done", target.checked);

    if (target.checked) {
      const rect = target.getBoundingClientRect();
      launchConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
    }

    const allChecked = checklistItems.every((_item, index) => Boolean(state[`check-${index + 1}`]));
    if (allChecked) {
      showToast("回归检查全部完成，发布更安心。");
      launchConfettiBurst(window.innerWidth * 0.3, 90, 32);
      launchConfettiBurst(window.innerWidth * 0.7, 90, 32);
    }
  });
}

function bindGlobalButtons() {
  const markAllDoneBtn = document.getElementById("markAllDoneBtn");
  const markAllPendingBtn = document.getElementById("markAllPendingBtn");
  const roadmapList = document.getElementById("roadmapList");

  roadmapList.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const button = target.closest("button[data-phase-index]");
    if (!(button instanceof HTMLButtonElement)) return;

    const clickedIndex = Number(button.dataset.phaseIndex);
    const progressMap = getSavedProgress();
    const unlocked = getUnlockedPhaseIndex(progressMap);
    if (clickedIndex > unlocked || clickedIndex < 0) {
      showToast(`当前未解锁，请先完成第 ${unlocked + 1} 阶段的全部任务。`);
      return;
    }

    saveSelectedPhaseIndex(clickedIndex);
    renderApp(clickedIndex);
  });

  markAllDoneBtn.addEventListener("click", () => {
    const progressMap = {};
    getAllTasks().forEach((task) => {
      progressMap[task.id] = true;
    });
    saveProgress(progressMap);
    saveSelectedPhaseIndex(learningPhases.length - 1);
    renderApp(learningPhases.length - 1);
  });

  markAllPendingBtn.addEventListener("click", () => {
    saveProgress({});
    saveSelectedPhaseIndex(0);
    renderApp(0);
  });
}

function renderApp(forcedPhaseIndex) {
  const progressMap = getSavedProgress();
  const unlocked = getUnlockedPhaseIndex(progressMap);
  const activePhaseIndex =
    typeof forcedPhaseIndex === "number"
      ? Math.min(Math.max(forcedPhaseIndex, 0), unlocked)
      : getActivePhaseIndex(progressMap);

  saveSelectedPhaseIndex(activePhaseIndex);
  renderRoadmap(activePhaseIndex, progressMap);
  renderTasks(activePhaseIndex, progressMap);
}

function init() {
  renderApp();
  renderFaqs();
  renderChecklist();
  bindTaskEvents();
  bindGlossarySearchEvents();
  bindChecklistEvents();
  bindGlobalButtons();
  document.getElementById("logTemplate").value = logTemplateText;
}

init();
