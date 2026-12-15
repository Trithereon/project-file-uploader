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
    rename: (row) => rename(row),
    share: (row) => (window.location.href = `/file/${row.dataset.id}/share`),
    details: (row) =>
      (window.location.href = `/file/${row.dataset.id}/details`),
    delete: (row) => console.log("delete", row.dataset.id),
  },
  folder: {},
};

// Open popover menu
if (list) {
  list.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest(".vault-menu.file");
    if (!toggleBtn) return;

    currentRow = toggleBtn.closest("tr");

    menu.togglePopover();
    positionMenu(toggleBtn);
  });
}

// Handle action from popover menu
if (menu) {
  menu.addEventListener("click", (e) => {
    const action = e.target.closest("[data-action]");
    if (!action) return;
    actions.file[action.dataset.action](currentRow);
    menu.togglePopover();
  });
}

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

function rename(row) {
  // To keep track of current folder
  const parentId = document.querySelector('input[name="parentId"]').value;

  // File
  if (row.classList.contains("file-row")) {
    const vaultName = row.querySelector(".vault-name");
    if (vaultName.tagName === "FORM") return; // if user clicks rename twice, do nothing.
    const id = row.dataset.id;
    const currentName = vaultName.textContent;
    const vaultInfo = row.querySelector(".vault-info");
    const html = `
    <form class="vault-name" action="/file/${id}/rename?_method=PATCH" method="POST">
      <input
        value="${currentName}"
        type="text"
        id="fileName"
        name="name"
        autocomplete="one-time-code"
        required
      />
      <!-- autocomplete="one-time-code" is a trick to prevent autocompletion -->
      <input
        type="hidden"
        name="parentId"
        value=${parentId}
      />
      <button type="submit">Submit</button>
    </form>`;

    vaultInfo.innerHTML = html;
    return;
  } else if (row.classList.contains("folder-row")) {
  }

  // Folder
}

// Copy share link to clipboard onclick
const copyBtn = document.getElementById("copy-btn");
if (copyBtn) {
  const shareLink = copyBtn.querySelector("#share-link");
  const label = copyBtn.querySelector("label");
  copyBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(shareLink.value);
    label.textContent = " ✔ Copied link! ";
    label.style.color = "green";
  });
}

// Sort folders and files
const sortBtn = document.getElementById("sort-btn");
let sortOrder = "asc";
sortBtn.addEventListener("click", () => {
  // Visual detail: icon toggles between caretUp (asc) and caretDown (desc)
  sortBtn.querySelectorAll(".icon").forEach((icon) => {
    icon.classList.toggle("hidden");
  });

  // Toggle order
  sortOrder = sortOrder === "asc" ? "desc" : "asc";

  // Build a sortable array from NodeLists
  const folders = [...document.querySelectorAll(".folder-row")];
  const files = [...document.querySelectorAll(".file-row")];

  // Sort
  if (sortOrder === "asc") {
    folders.sort((a, b) => a.textContent.localeCompare(b.textContent));
    files.sort((a, b) => a.textContent.localeCompare(b.textContent));
  } else if (sortOrder === "desc") {
    folders.sort((a, b) => b.textContent.localeCompare(a.textContent));
    files.sort((a, b) => b.textContent.localeCompare(a.textContent));
  }

  // Appending elements that are already in the DOM just moves them
  const tbody = document.getElementById("vault-table").querySelector("tbody");
  tbody.append(...folders, ...files);
});
