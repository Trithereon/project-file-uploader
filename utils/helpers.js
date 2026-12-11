export function _formatSize(bytes) {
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
