/**
 * Lab Activity 3 — Kanban Board
 * Fill in the TODO sections. Keep UI updates flowing through render().
 */

const state = {
  // This array is the source of truth. The page is rebuilt from these tasks.
  tasks: [
    { id: "t1", title: "Read the lab README", status: "todo" },
    { id: "t2", title: "Implement render()", status: "doing" },
    { id: "t3", title: "Demo add / move / edit / delete", status: "done" },
  ],
};

const STATUSES = ["todo", "doing", "done"];

function uid() {
  // Combine the current time and a random number to make a unique task ID.
  return `t${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

/**
 * Paint every task into the correct column from state.tasks.
 * Also update the count badges ([data-count="todo|doing|done"]).
 */

function render() {
  // Store each column body here so it can be reused while rendering tasks.
  const columnBodies = {};

  // Clear the old cards before rebuilding the board from the current state.
  STATUSES.forEach((status) => {
    const columnBody = document.querySelector(`[data-column-body="${status}"]`);

    if (columnBody) {
      columnBody.innerHTML = "";
      columnBodies[status] = columnBody;
    }
  });

  // Turn every task object in state into a card in the correct column.
  state.tasks.forEach((task) => {
    const columnBody = columnBodies[task.status];
    // Ignore a task if its status does not match an existing column.
    if (!columnBody) return;

    // Build the card and title with DOM methods instead of an HTML string.
    const card = document.createElement("div");
    card.className = "card";

    const title = document.createElement("h3");
    title.textContent = task.title;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    // These labels match the three possible destination columns.
    const moveLabels = {
      todo: "Move → To Do",
      doing: "Move → Doing",
      done: "Move → Done",
    };

    // Add one move button for each possible task status.
    STATUSES.forEach((status) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = moveLabels[status];
      button.dataset.action = "move";
      button.dataset.id = task.id;
      button.dataset.status = status;
      actions.appendChild(button);
    });

    // Add the Edit and Delete buttons. Their data attributes are read later
    // by the single delegated click listener attached to the board.
    ["edit", "delete"].forEach((action) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = action === "edit" ? "Edit" : "Delete";
      button.dataset.action = action;
      button.dataset.id = task.id;
      actions.appendChild(button);
    });

    card.appendChild(title);
    card.appendChild(actions);
    columnBody.appendChild(card);
  });

  // Update each count badge and add an empty message when a column has no tasks.
  STATUSES.forEach((status) => {
    const count = state.tasks.filter((task) => task.status === status).length;
    console.log(`Count for ${status}: ${count}`); // Debugging line
    const countBadge = document.querySelector(`[data-count="${status}"]`);

    if (countBadge) countBadge.textContent = count;

    if (count === 0 && columnBodies[status]) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "empty";
      emptyMessage.textContent = "No tasks";
      columnBodies[status].appendChild(emptyMessage);
    }
  });
}

function addTask(title) {
  // New tasks always begin in the To Do column.
  state.tasks.push({ id: uid(), title, status: "todo" });
}

function moveTask(id, status) {
  // Find the requested task, then accept only one of the three valid statuses.
  const task = state.tasks.find((task) => task.id === id);

  if (task && STATUSES.includes(status)) {
    task.status = status;
  }
}

function editTask(id, title) {
  // Trimming prevents a task title from being saved as whitespace only.
  const trimmedTitle = title?.trim();
  if (!trimmedTitle) return;

  const task = state.tasks.find((task) => task.id === id);
  if (task) task.title = trimmedTitle;
}

function deleteTask(id) {
  // Only replace the tasks array when the user confirms the deletion.
  if (confirm("Delete this task?")) {
    state.tasks = state.tasks.filter((task) => task.id !== id);
  }
}

function init() {
  const form = document.querySelector("#task-form");
  const board = document.querySelector("#board");

  // Handle adding a task without allowing the form to reload the page.
  form?.addEventListener("submit", (e) => {
    e.preventDefault(); // keep the page from reloading
    const input = document.querySelector("#task-title");
    const title = input?.value.trim();
    if (!title) return;

    // Change state first, then repaint the page so both stay synchronized.
    addTask(title);
    input.value = "";
    render();
    input.focus();
  });

  // Event delegation: one listener handles all card buttons
  board?.addEventListener("click", (e) => {
    // The actual click target may be inside a button, so closest() locates it.
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const { action, id, status } = btn.dataset;

    // Use the button's data-action to decide which state operation to run.
    switch (action) {
      case "move":
        moveTask(id, status);
        render();
        break;
      case "edit": {
        // Get the current title so prompt() can display it as the default value.
        const task = state.tasks.find((task) => task.id === id);
        if (!task) break;

        const newTitle = prompt("Edit task title:", task.title);
        // Cancel and whitespace-only titles leave the task unchanged.
        if (newTitle === null || !newTitle.trim()) break;

        editTask(id, newTitle);
        render();
        break;
      }
      case "delete":
        deleteTask(id);
        render();
        break;
    }
  });

  // Paint the three seed tasks as soon as the page is ready.
  render();
}

// Wait for the HTML to be parsed before finding elements and attaching events.
document.addEventListener("DOMContentLoaded", init);
