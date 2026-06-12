import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const COUNTER_FILE = path.join(DATA_DIR, 'counter.json');

export function getNextComplaintId(): string {
  // Ensure the data directory exists
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  let count = 1;

  try {
    if (fs.existsSync(COUNTER_FILE)) {
      const content = fs.readFileSync(COUNTER_FILE, 'utf8');
      const data = JSON.parse(content);
      if (data && typeof data.count === 'number') {
        count = data.count + 1;
      }
    }
  } catch (error) {
    console.error('Error reading counter file, falling back to 1:', error);
  }

  try {
    fs.writeFileSync(COUNTER_FILE, JSON.stringify({ count }, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing counter file:', error);
  }

  // Current year (e.g., 2026)
  const currentYear = new Date().getFullYear();

  // Format the ID, e.g., CGS-2026-0001
  const paddedCount = String(count).padStart(4, '0');
  return `CGS-${currentYear}-${paddedCount}`;
}
