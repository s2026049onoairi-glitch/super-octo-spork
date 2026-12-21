const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const completedList = document.getElementById("completed-list");

const scareOverlay = document.getElementById("scare-overlay");
const horrorVisual = document.getElementById("horror-visual");

const detailToggle = document.getElementById("detail-toggle");
const detailFields = document.getElementById("detail-fields");

const categoryInput = document.getElementById("todo-category");
const dateInput = document.getElementById("todo-date");
const priorityInput = document.getElementById("todo-priority");
const memoInput = document.getElementById("todo-memo");

const filterSelect = document.getElementById("filter-select");
const sortSelect = document.getElementById("sort-select");

const activeCount = document.getElementById("active-count");
const completedCount = document.getElementById("completed-count");
const remainingCount = document.getElementById("remaining-count");

const activeHeadingCount = document.getElementById("active-heading-count");
const completedHeadingCount = document.getElementById("completed-heading-count");

const emptyMessage = document.getElementById("empty-message");
const clearCompletedButton = document.getElementById("clear-completed");

const editOverlay = document.getElementById("edit-overlay");
const editForm = document.getElementById("edit-form");
const editClose = document.getElementById("edit-close");

const editTitle = document.getElementById("edit-title");
const editCategory = document.getElementById("edit-category");
const editDate = document.getElementById("edit-date");
const editPriority = document.getElementById("edit-priority");
const editMemo = document.getElementById("edit-memo");

let todos = JSON.parse(localStorage.getItem("horror-todos") || "[]");

let editingId = null;

// 古いデータにも対応
todos = todos.map((todo, index) => ({
  id: todo.id || `${Date.now()}-${index}`,
  text: todo.text || "",
  completed: Boolean(todo.completed),
  category: todo.category || "その他",
  date: todo.date || "",
  priority: todo.priority || "中",
  memo: todo.memo || ""
}));

function saveTodos() {
  localStorage.setItem("horror-todos", JSON.stringify(todos));
}

// ホラー画像

const horrorImages = [
  "image/horror1_corridor.png",
  "image/horror2_shoji_hand.png",
  "image/horror3_closeup_face.png",
  "image/horror4_hallway_figure.png",
  "image/horror5_room_shadow.png"
];

let previousImage = -1;
let isScaring = false;

function checkScare() {
  if (Math.random() < 0.3) {
    showScare();
  }
}

function showScare() {
  if (isScaring) return;

  isScaring = true;

  let randomIndex;

  do {
    randomIndex = Math.floor(Math.random() * horrorImages.length);
  } while (
    randomIndex === previousImage &&
    horrorImages.length > 1
  );

  previousImage = randomIndex;

  const img = document.createElement("img");
  img.src = horrorImages[randomIndex];
  img.alt = "ホラー画像";
  img.className = "horror-image";

  horrorVisual.innerHTML = "";
  horrorVisual.appendChild(img);

  scareOverlay.classList.add("show");

  setTimeout(() => {
    scareOverlay.classList.remove("show");
    horrorVisual.innerHTML = "";
    isScaring = false;
  }, 400);
}

// 詳細設定の開閉

detailToggle.addEventListener("click", () => {
  detailFields.classList.toggle("hidden");

  if (detailFields.classList.contains("hidden")) {
    detailToggle.textContent = "＋ 詳細設定";
  } else {
    detailToggle.textContent = "－ 詳細設定";
  }
});

// 日付関連

function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDateStatus(date) {
  if (!date) return "";

  const today = getTodayString();

  if (date < today) return "overdue";
  if (date === today) return "today";

  return "";
}

function formatDate(date) {
  if (!date) return "期限なし";

  const parts = date.split("-");
  return `${parts[0]}/${Number(parts[1])}/${Number(parts[2])}`;
}

// 並び替え

function sortTodos(items) {
  const sorted = [...items];

  if (sortSelect.value === "date") {
    sorted.sort((a, b) => {
      if (!a.date && !b.date) return 0;
      if (!a.date) return 1;
      if (!b.date) return -1;
      return a.date.localeCompare(b.date);
    });
  }

  if (sortSelect.value === "priority") {
    const order = {
      "高": 1,
      "中": 2,
      "低": 3
    };

    sorted.sort((a, b) => {
      return order[a.priority] - order[b.priority];
    });
  }

  if (sortSelect.value === "category") {
    const order = {
      "勉強": 1,
      "家のこと": 2,
      "その他": 3
    };

    sorted.sort((a, b) => {
      return order[a.category] - order[b.category];
    });
  }

  return sorted;
}

// ToDo表示

function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = "todo-item";

  if (todo.completed) {
    li.classList.add("completed");
  }

  const dateStatus = getDateStatus(todo.date);

  if (!todo.completed && dateStatus === "overdue") {
    li.classList.add("overdue");
  }

  if (!todo.completed && dateStatus === "today") {
    li.classList.add("due-today");
  }

  const main = document.createElement("div");
  main.className = "todo-main";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;

  checkbox.addEventListener("change", () => {
    const target = todos.find(item => item.id === todo.id);

    if (!target) return;

    target.completed = checkbox.checked;

    saveTodos();
    renderTodos();
    checkScare();
  });

  const title = document.createElement("span");
  title.className = "todo-title";
  title.textContent = todo.text;

  main.append(checkbox, title);

  const meta = document.createElement("div");
  meta.className = "todo-meta";

  const categoryTag = document.createElement("span");
  categoryTag.className = "todo-tag";
  categoryTag.textContent = todo.category;

  const priorityTag = document.createElement("span");
  priorityTag.className = `todo-tag priority-${getPriorityClass(todo.priority)}`;
  priorityTag.textContent = `優先度：${todo.priority}`;

  const dateTag = document.createElement("span");
  dateTag.className = "todo-tag";
  dateTag.textContent = `期限：${formatDate(todo.date)}`;

  if (!todo.completed && dateStatus === "overdue") {
    dateTag.classList.add("due-warning");
    dateTag.textContent = `期限切れ：${formatDate(todo.date)}`;
  }

  if (!todo.completed && dateStatus === "today") {
    dateTag.classList.add("due-warning");
    dateTag.textContent = `本日期限：${formatDate(todo.date)}`;
  }

  meta.append(categoryTag, priorityTag, dateTag);

  li.append(main, meta);

  if (todo.memo) {
    const memo = document.createElement("div");
    memo.className = "todo-memo";
    memo.textContent = todo.memo;
    li.appendChild(memo);
  }

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  const editButton = document.createElement("button");
  editButton.textContent = "編集";
  editButton.className = "edit-button";

  editButton.addEventListener("click", () => {
    openEdit(todo.id);
  });

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "削除";
  deleteButton.className = "delete-button";

  deleteButton.addEventListener("click", () => {
    todos = todos.filter(item => item.id !== todo.id);

    saveTodos();
    renderTodos();
    checkScare();
  });

  actions.append(editButton, deleteButton);
  li.appendChild(actions);

  return li;
}

function getPriorityClass(priority) {
  if (priority === "高") return "high";
  if (priority === "低") return "low";
  return "medium";
}

// リスト全体の描画

function renderTodos() {
  list.innerHTML = "";
  completedList.innerHTML = "";

  const activeTodos = todos.filter(todo => !todo.completed);
  const completedTodos = todos.filter(todo => todo.completed);

  const filter = filterSelect.value;

  let visibleActive = activeTodos;
  let visibleCompleted = completedTodos;

  if (filter === "active") {
    visibleCompleted = [];
  }

  if (filter === "completed") {
    visibleActive = [];
  }

  const sortedActive = sortTodos(visibleActive);
  const sortedCompleted = sortTodos(visibleCompleted);

  sortedActive.forEach(todo => {
    list.appendChild(createTodoElement(todo));
  });

  sortedCompleted.forEach(todo => {
    completedList.appendChild(createTodoElement(todo));
  });

  activeCount.textContent = activeTodos.length;
  completedCount.textContent = completedTodos.length;
  remainingCount.textContent = `REMAINING: ${activeTodos.length}`;

  activeHeadingCount.textContent = `${visibleActive.length} ITEMS`;
  completedHeadingCount.textContent = `${visibleCompleted.length} ITEMS`;

  emptyMessage.style.display =
    visibleActive.length === 0 ? "block" : "none";

  clearCompletedButton.style.display =
    completedTodos.length === 0 ? "none" : "block";
}

// 新規追加

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  const todo = {
    id: `${Date.now()}-${Math.random()}`,
    text: text,
    completed: false,
    category: categoryInput.value,
    date: dateInput.value,
    priority: priorityInput.value,
    memo: memoInput.value.trim()
  };

  todos.push(todo);

  saveTodos();
  renderTodos();

  input.value = "";
  dateInput.value = "";
  priorityInput.value = "中";
  categoryInput.value = "その他";
  memoInput.value = "";

  detailFields.classList.add("hidden");
  detailToggle.textContent = "＋ 詳細設定";

  checkScare();
});

// 編集画面

function openEdit(id) {
  const todo = todos.find(item => item.id === id);

  if (!todo) return;

  editingId = id;

  editTitle.value = todo.text;
  editCategory.value = todo.category;
  editDate.value = todo.date;
  editPriority.value = todo.priority;
  editMemo.value = todo.memo;

  editOverlay.classList.add("show");
}

function closeEdit() {
  editOverlay.classList.remove("show");
  editingId = null;
}

editClose.addEventListener("click", closeEdit);

editOverlay.addEventListener("click", (event) => {
  if (event.target === editOverlay) {
    closeEdit();
  }
});

editForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const todo = todos.find(item => item.id === editingId);

  if (!todo) return;

  const text = editTitle.value.trim();

  if (!text) return;

  todo.text = text;
  todo.category = editCategory.value;
  todo.date = editDate.value;
  todo.priority = editPriority.value;
  todo.memo = editMemo.value.trim();

  saveTodos();
  renderTodos();

  closeEdit();
});

// 表示・並び替え

filterSelect.addEventListener("change", renderTodos);
sortSelect.addEventListener("change", renderTodos);

// 完了済み一括削除

clearCompletedButton.addEventListener("click", () => {
  const hasCompleted = todos.some(todo => todo.completed);

  if (!hasCompleted) return;

  const confirmed = confirm("完了済みのタスクをすべて削除しますか？");

  if (!confirmed) return;

  todos = todos.filter(todo => !todo.completed);

  saveTodos();
  renderTodos();
});

// 背景演出

function showAmbientEffect() {
  if (isScaring) {
    scheduleAmbientEffect();
    return;
  }

  const types = ["static", "stain", "handprint"];
  const type = types[Math.floor(Math.random() * types.length)];

  if (type === "static") {
    showStatic();
  }

  if (type === "stain") {
    showStain();
  }

  if (type === "handprint") {
    showHandprint();
  }

  scheduleAmbientEffect();
}

// 砂嵐

function showStatic() {
  const effect = document.createElement("div");
  effect.className = "ambient-effect static";

  document.body.appendChild(effect);

  setTimeout(() => {
    effect.remove();
  }, 500);
}

// 顔のように見えるシミ

function showStain() {
  const effect = document.createElement("div");
  effect.className = "ambient-effect stain";

  const x = 10 + Math.random() * 80;
  const y = 10 + Math.random() * 80;

  effect.style.left = `${x}%`;
  effect.style.top = `${y}%`;

  document.body.appendChild(effect);

  setTimeout(() => {
    effect.remove();
  }, 7000);
}

// 画面を揺らす

function shakeScreen() {
  document.body.classList.remove("hand-shake");

  void document.body.offsetWidth;

  document.body.classList.add("hand-shake");

  setTimeout(() => {
    document.body.classList.remove("hand-shake");
  }, 300);
}

// 手形を1つ表示

function createHandprint() {
  const effect = document.createElement("div");
  effect.className = "handprint-effect";

  const x = 5 + Math.random() * 80;
  const y = 5 + Math.random() * 75;

  const rotation = Math.random() * 50 - 25;
  const size = 110 + Math.random() * 50;

  effect.style.left = `${x}%`;
  effect.style.top = `${y}%`;
  effect.style.width = `${size}px`;
  effect.style.height = `${size * 1.22}px`;
  effect.style.setProperty("--rotation", `${rotation}deg`);

  const img = document.createElement("img");
  img.src = "image/handprint.png";
  img.alt = "";
  img.className = "handprint-image";

  effect.appendChild(img);
  document.body.appendChild(effect);

  shakeScreen();

  setTimeout(() => {
    effect.remove();
  }, 2200);
}

// 手形を2〜3個連続で表示

function showHandprint() {
  const count = Math.random() < 0.5 ? 2 : 3;

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      createHandprint();
    }, i * 350);
  }
}

function scheduleAmbientEffect() {
  // 20〜40秒のランダムな間隔
  const delay = 20000 + Math.random() * 20000;
  setTimeout(showAmbientEffect, delay);
}

// 初期表示

renderTodos();
scheduleAmbientEffect();
