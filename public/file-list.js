import { formatSize } from "./utils/helpers.js";

const input = document.getElementById("file-upload");
const table = document.getElementById("file-list");
const tbody = table.querySelector("tbody");

input.addEventListener("change", () => {
  // Clear table
  tbody.replaceChildren();

  // Create a row per file
  for (const file of input.files) {
    const tr = document.createElement("tr");
    const fileInfo = [
      file.name,
      file.type || "Other", // Unmatched MIME types get "Other"
      formatSize(file.size),
    ];
    for (const text of fileInfo) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.appendChild(td);
    }
    tbody.append(tr);
  }

  // Hide table if no files are selected
  table.hidden = input.files.length === 0;
});
