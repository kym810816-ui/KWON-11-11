
export function limitDetailText(text: string, min = 20, max = 30) {
  if (!text) return "";

  // Remove trailing period/whitespace
  let cleaned = text.trim();
  if (cleaned.endsWith('.')) {
      cleaned = cleaned.slice(0, -1);
  }

  // If within limit
  if (cleaned.length <= max) return cleaned;

  // Cut to max
  let trimmed = cleaned.slice(0, max);

  // Avoid cutting word in half if possible
  const lastSpace = trimmed.lastIndexOf(" ");
  if (lastSpace > min) {
    trimmed = trimmed.slice(0, lastSpace);
  }

  return trimmed;
}
