// === New folder button ===
const newFolderBtn = document.getElementById("newFolderBtn");
const newFolderRow = document.getElementById("newFolderRow");

if (newFolderBtn && newFolderRow) {
  newFolderBtn.addEventListener("click", () => {
    newFolderRow.classList.toggle("hidden");
    newFolderRow.querySelector("#folderName").focus();
  });
}

// === Popover menu ===
const list = document.getElementById("vault-table");
const menu = document.getElementById("popover-menu");

let currentRow;

const actions = {
  file: {
    download: (row) =>
      (window.location.href = `/file/${row.dataset.id}/download`),
    rename: (row) => console.log("rename", row.dataset.id),
    share: (row) => console.log("share", row.dataset.id),
    details: (row) => console.log("details", row.dataset.id),
    delete: (row) => console.log("delete", row.dataset.id),
  },
  folder: {},
};

// Open popover menu
list.addEventListener("click", (e) => {
  const toggleBtn = e.target.closest(".vault-menu.file");
  if (!toggleBtn) return;

  currentRow = toggleBtn.closest("tr");

  menu.togglePopover();
  positionMenu(toggleBtn);
});

// Handle action from popover menu
menu.addEventListener("click", (e) => {
  const action = e.target.closest("[data-action]");
  if (!action) return;
  actions.file[action.dataset.action](currentRow);
  menu.togglePopover();
});

function positionMenu(toggleBtn) {
  const bRect = toggleBtn.getBoundingClientRect();
  const mRect = menu.getBoundingClientRect();
  const gap = bRect.height / 2;

  // Below the button (default)
  let top = bRect.top + gap;

  // To the left of the button
  let left = bRect.left - mRect.width;

  // Above the button (when needed, to remain fully visible)
  if (top + mRect.height > innerHeight) {
    top = bRect.top - mRect.height + gap;
  }

  menu.style.top = `${top}px`;
  menu.style.left = `${left}px`;
}
