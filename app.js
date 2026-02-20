let db = JSON.parse(localStorage.getItem("pm_db")) || {
    projects: {},
    current: null
};

function save() {
    localStorage.setItem("pm_db", JSON.stringify(db));
}

/* Projects */
function addProject() {
    const name = prompt("Project name:");
    if (!name) return;

    db.projects[name] = { todo: [], progress: [], done: [] };
    db.current = name;
    save();
    renderProjects();
    renderBoard();
}

function renderProjects() {
    const ul = document.getElementById("projectList");
    ul.innerHTML = "";
    for (let p in db.projects) {
        const li = document.createElement("li");
        li.textContent = p;
        li.onclick = () => { db.current = p; renderBoard(); }
        ul.appendChild(li);
    }
}

/* Tasks */
function addTask(status) {
    if (!db.current) return alert("Create project first");
    const t = prompt("Task title:");
    if (!t) return;

    db.projects[db.current][status].push({ title: t, id: Date.now() });
    save();
    renderBoard();
}

/* Render board */
function renderBoard() {
    ["todo", "progress", "done"].forEach(s => {
        const col = document.getElementById(s);
        col.innerHTML = "";
        db.projects[db.current]?.[s].forEach(task => {
            const div = document.createElement("div");
            div.className = "task";
            div.textContent = task.title;
            div.draggable = true;
            div.dataset.id = task.id;
            div.ondragstart = drag;
            col.appendChild(div);
        });
    });
    updateAnalytics();
}

/* Drag drop */
let dragged = null;

function drag(e) { dragged = e.target.dataset.id; }

document.querySelectorAll(".tasks").forEach(area => {
    area.ondragover = e => e.preventDefault();
    area.ondrop = e => {
        const status = e.target.closest(".tasks").id;
        moveTask(dragged, status);
    };
});

function moveTask(id, to) {
    const proj = db.projects[db.current];
    for (let s in proj) {
        const i = proj[s].findIndex(t => t.id == id);
        if (i > -1) {
            const [task] = proj[s].splice(i, 1);
            proj[to].push(task);
        }
    }
    save();
    renderBoard();
}

/* Analytics */
let chart;

function updateAnalytics() {
    const proj = db.projects[db.current];
    if (!proj) return;

    const todo = proj.todo.length;
    const prog = proj.progress.length;
    const done = proj.done.length;
    const total = todo + prog + done;

    document.getElementById("total").textContent = total;
    document.getElementById("completed").textContent = done;
    document.getElementById("rate").textContent = total ? Math.round(done / total * 100) : 0;

    const data = [todo, prog, done];

    if (chart) chart.destroy();
    chart = new Chart(document.getElementById("chart"), {
        type: "doughnut",
        data: {
            labels: ["Todo", "Progress", "Done"],
            datasets: [{ data }]
        }
    });
}

renderProjects();
