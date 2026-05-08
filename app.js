const STORAGE_KEY = "grad-tracker-dashboard-v1";

const defaultState = {
  dailyLogs: [],
  papers: [],
  courses: [],
  englishTasks: [],
  applications: [],
  documents: [
    { id: crypto.randomUUID(), name: "中文简历", status: "整理中", version: "v1", location: "", notes: "" },
    { id: crypto.randomUUID(), name: "英文简历", status: "未开始", version: "", location: "", notes: "" },
    { id: crypto.randomUUID(), name: "自我介绍", status: "整理中", version: "", location: "", notes: "" },
    { id: crypto.randomUUID(), name: "英语证明", status: "未开始", version: "", location: "", notes: "" },
    { id: crypto.randomUUID(), name: "比赛证明", status: "整理中", version: "", location: "", notes: "" },
  ],
};

const state = loadState();

const el = {
  todayLabel: document.querySelector("#todayLabel"),
  streakLabel: document.querySelector("#streakLabel"),
  exportBtn: document.querySelector("#exportBtn"),
  dailyForm: document.querySelector("#dailyForm"),
  paperForm: document.querySelector("#paperForm"),
  courseForm: document.querySelector("#courseForm"),
  englishForm: document.querySelector("#englishForm"),
  applicationForm: document.querySelector("#applicationForm"),
  documentForm: document.querySelector("#documentForm"),
  dailyList: document.querySelector("#dailyList"),
  paperList: document.querySelector("#paperList"),
  courseList: document.querySelector("#courseList"),
  englishList: document.querySelector("#englishList"),
  applicationList: document.querySelector("#applicationList"),
  documentList: document.querySelector("#documentList"),
  itemActionsTemplate: document.querySelector("#itemActionsTemplate"),
};

initialize();

function initialize() {
  const today = new Date();
  el.todayLabel.textContent = formatDate(today.toISOString().slice(0, 10));
  document.querySelector("#dailyDate").value = today.toISOString().slice(0, 10);

  bindForms();
  bindExport();
  renderAll();
}

function bindForms() {
  el.dailyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(el.dailyForm);

    state.dailyLogs.unshift({
      id: crypto.randomUUID(),
      date: form.get("dailyDate") || document.querySelector("#dailyDate").value,
      focus: document.querySelector("#dailyFocus").value.trim(),
      done: document.querySelector("#dailyDone").value.trim(),
      hours: document.querySelector("#dailyHours").value.trim(),
      mood: document.querySelector("#dailyMood").value,
      next: document.querySelector("#dailyNext").value.trim(),
    });

    persistAndRender();
    el.dailyForm.reset();
    document.querySelector("#dailyDate").value = new Date().toISOString().slice(0, 10);
  });

  el.paperForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.papers.unshift({
      id: crypto.randomUUID(),
      title: document.querySelector("#paperTitle").value.trim(),
      venue: document.querySelector("#paperVenue").value.trim(),
      stage: document.querySelector("#paperStage").value,
      deadline: document.querySelector("#paperDeadline").value,
      notes: document.querySelector("#paperNotes").value.trim(),
    });
    persistAndRender();
    el.paperForm.reset();
  });

  el.courseForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.courses.unshift({
      id: crypto.randomUUID(),
      name: document.querySelector("#courseName").value.trim(),
      examType: document.querySelector("#courseExamType").value,
      goal: document.querySelector("#courseGoal").value.trim(),
      progress: document.querySelector("#courseProgress").value,
      bank: document.querySelector("#courseBank").value,
      notes: document.querySelector("#courseNotes").value.trim(),
    });
    persistAndRender();
    el.courseForm.reset();
  });

  el.englishForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.englishTasks.unshift({
      id: crypto.randomUUID(),
      task: document.querySelector("#englishTask").value.trim(),
      type: document.querySelector("#englishType").value,
      status: document.querySelector("#englishStatus").value,
      notes: document.querySelector("#englishNotes").value.trim(),
    });
    persistAndRender();
    el.englishForm.reset();
  });

  el.applicationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.applications.unshift({
      id: crypto.randomUUID(),
      school: document.querySelector("#applicationSchool").value.trim(),
      college: document.querySelector("#applicationCollege").value.trim(),
      materials: document.querySelector("#applicationMaterials").value.trim(),
      deadline: document.querySelector("#applicationDeadline").value,
      notice: document.querySelector("#applicationNotice").value,
      status: document.querySelector("#applicationStatus").value,
      notes: document.querySelector("#applicationNotes").value.trim(),
    });
    persistAndRender();
    el.applicationForm.reset();
  });

  el.documentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.documents.unshift({
      id: crypto.randomUUID(),
      name: document.querySelector("#documentName").value.trim(),
      status: document.querySelector("#documentStatus").value,
      version: document.querySelector("#documentVersion").value.trim(),
      location: document.querySelector("#documentLocation").value.trim(),
      notes: document.querySelector("#documentNotes").value.trim(),
    });
    persistAndRender();
    el.documentForm.reset();
  });
}

function bindExport() {
  el.exportBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `grad-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  });
}

function renderAll() {
  renderDailyLogs();
  renderPapers();
  renderCourses();
  renderEnglishTasks();
  renderApplications();
  renderDocuments();
  renderStreak();
}

function renderDailyLogs() {
  if (!state.dailyLogs.length) {
    el.dailyList.innerHTML = emptyState("还没有记录，先写下今天的进展吧。");
    return;
  }

  el.dailyList.innerHTML = state.dailyLogs
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(
      (item) => `
        <article class="entry-card">
          <div class="entry-top">
            <div>
              <h3 class="entry-title">${escapeHtml(item.focus)}</h3>
              <p class="entry-meta">${formatDate(item.date)} · ${escapeHtml(item.mood)}${
                item.hours ? ` · ${escapeHtml(item.hours)} 小时` : ""
              }</p>
            </div>
          </div>
          <p class="entry-meta">完成内容：${escapeHtml(item.done)}</p>
          <p class="entry-meta">明日计划：${escapeHtml(item.next || "未填写")}</p>
          <div class="item-actions">
            <button type="button" class="danger-btn" onclick="removeItem('dailyLogs', '${item.id}')">删除</button>
          </div>
        </article>
      `
    )
    .join("");
}

function renderPapers() {
  renderCards({
    mount: el.paperList,
    list: state.papers,
    empty: "论文任务还没开始录入。",
    titleKey: "title",
    lines: (item) => [item.venue || "未填写目标论坛", item.notes || "暂无备注"],
    tags: (item) => [item.stage, item.deadline ? `截止 ${formatDate(item.deadline)}` : "未设截止日期"],
    toggle: ["构思", "实验中", "写作中", "修改中", "已投稿"],
    key: "papers",
    statusKey: "stage",
  });
}

function renderCourses() {
  renderCards({
    mount: el.courseList,
    list: state.courses,
    empty: "专业课计划还没录入。",
    titleKey: "name",
    lines: (item) => [item.notes || "暂无复习备注"],
    tags: (item) => [item.examType, item.goal || "未设目标", item.progress, item.bank],
    toggle: ["未开始", "第一轮", "第二轮", "冲刺", "完成"],
    key: "courses",
    statusKey: "progress",
  });
}

function renderEnglishTasks() {
  renderCards({
    mount: el.englishList,
    list: state.englishTasks,
    empty: "英语任务还没录入。",
    titleKey: "task",
    lines: (item) => [item.notes || "暂无备注"],
    tags: (item) => [item.type, item.status],
    toggle: ["待开始", "进行中", "已完成"],
    key: "englishTasks",
    statusKey: "status",
  });
}

function renderDocuments() {
  renderCards({
    mount: el.documentList,
    list: state.documents,
    empty: "文书材料清单还没录入。",
    titleKey: "name",
    lines: (item) => [
      item.location ? `存放位置：${item.location}` : "未填写存放位置",
      item.notes || "暂无备注",
    ],
    tags: (item) => [item.status, item.version || "未填版本"],
    toggle: ["未开始", "整理中", "待修改", "已完成"],
    key: "documents",
    statusKey: "status",
  });
}

function renderApplications() {
  if (!state.applications.length) {
    el.applicationList.innerHTML = emptyState("院校投递记录还没开始录入。");
    return;
  }

  const rows = state.applications
    .sort((a, b) => (a.deadline || "9999-99-99").localeCompare(b.deadline || "9999-99-99"))
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.school)}</td>
          <td>${escapeHtml(item.college)}</td>
          <td>${escapeHtml(item.materials || "未填写")}</td>
          <td>${item.deadline ? formatDate(item.deadline) : "未填写"}</td>
          <td>${item.notice ? formatDate(item.notice) : "未填写"}</td>
          <td>${escapeHtml(item.status)}</td>
          <td>${escapeHtml(item.notes || "")}</td>
          <td>
            <div class="item-actions">
              <button type="button" class="secondary-btn" onclick="cycleApplicationStatus('${item.id}')">切换状态</button>
              <button type="button" class="danger-btn" onclick="removeItem('applications', '${item.id}')">删除</button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");

  el.applicationList.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>院校</th>
          <th>学院 / 专业</th>
          <th>材料</th>
          <th>截止日期</th>
          <th>通知日期</th>
          <th>状态</th>
          <th>备注</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderCards({ mount, list, empty, titleKey, lines, tags, toggle, key, statusKey }) {
  if (!list.length) {
    mount.innerHTML = emptyState(empty);
    return;
  }

  mount.innerHTML = list
    .map((item) => {
      const tagHtml = tags(item)
        .filter(Boolean)
        .map((tag) => `<span class="tag ${tag === "已完成" || tag === "完成" || tag === "已投稿" ? "done" : ""}">${escapeHtml(tag)}</span>`)
        .join("");

      const text = lines(item)
        .filter(Boolean)
        .map((line) => `<p class="entry-meta">${escapeHtml(line)}</p>`)
        .join("");

      return `
        <article class="entry-card">
          <div class="entry-top">
            <div>
              <h3 class="entry-title">${escapeHtml(item[titleKey])}</h3>
              ${text}
            </div>
          </div>
          <div class="tag-row">${tagHtml}</div>
          <div class="item-actions">
            <button type="button" class="secondary-btn" onclick="cycleStatus('${key}', '${item.id}', ${JSON.stringify(
              toggle
            ).replace(/"/g, "&quot;")}, '${statusKey}')">切换状态</button>
            <button type="button" class="danger-btn" onclick="removeItem('${key}', '${item.id}')">删除</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderStreak() {
  const dates = [...new Set(state.dailyLogs.map((item) => item.date))].sort((a, b) => b.localeCompare(a));
  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  for (const date of dates) {
    const current = cursor.toISOString().slice(0, 10);
    if (date === current) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (date > current) {
      continue;
    } else {
      break;
    }
  }

  el.streakLabel.textContent = `${streak} 天`;
}

function cycleStatus(collectionKey, id, sequence, statusKey) {
  const target = state[collectionKey].find((item) => item.id === id);
  if (!target) return;
  const currentIndex = sequence.indexOf(target[statusKey]);
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % sequence.length;
  target[statusKey] = sequence[nextIndex];
  persistAndRender();
}

function cycleApplicationStatus(id) {
  cycleStatus(
    "applications",
    id,
    ["准备中", "待提交", "已提交", "待通知", "入营", "未入营"],
    "status"
  );
}

function removeItem(collectionKey, id) {
  state[collectionKey] = state[collectionKey].filter((item) => item.id !== id);
  persistAndRender();
}

function persistAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(defaultState);

  try {
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      documents: parsed.documents?.length ? parsed.documents : structuredClone(defaultState).documents,
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function emptyState(text) {
  return `<div class="empty-state">${escapeHtml(text)}</div>`;
}

function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

window.removeItem = removeItem;
window.cycleStatus = cycleStatus;
window.cycleApplicationStatus = cycleApplicationStatus;
