function _formatSize(bytes) {
  const units = ["B", "KB", "MB"];
  let size = bytes;
  let i = 0; // units[i] = 'B' initially

  // If greater than 1000, divide size and display greater unit
  while (size >= 1000 && i < units.length - 1) {
    size = size / 1000;
    i++;
  }
  return i === 0 ? `${size} B` : `${size.toFixed(1)} ${units[i]}`;
}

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
      _formatSize(file.size),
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
