const newFolderBtn = document.getElementById("newFolderBtn");
const newFolderRow = document.getElementById("newFolderRow");

if (newFolderBtn && newFolderRow) {
  newFolderBtn.addEventListener("click", () => {
    newFolderRow.classList.toggle("hidden");
    newFolderRow.querySelector("#folderName").focus();
  });
}
