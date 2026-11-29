// CSV manager for importing custom science question sets (Custom Questions CSV)
// Supports English and Thai headers with UTF-8 BOM template download

export function parseCSV(text) {
  if (!text || !text.trim()) {
    return { valid: false, questions: [], errors: ['File is empty. No data found.'] };
  }

  // Strip UTF-8 BOM if present
  let cleanText = text.replace(/^\uFEFF/, '').trim();

  // Split rows while respecting quoted fields
  const rows = [];
  let currentRow = [];
  let currentCell = '';
  let insideQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentCell += '"';
        i++; // skip escaped quote
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') i++; // skip \r\n
      currentRow.push(currentCell.trim());
      if (currentRow.some((c) => c.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((c) => c.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length < 2) {
    return { valid: false, questions: [], errors: ['Must contain at least 1 header row and 1 question row.'] };
  }

  // Parse header row
  const rawHeaders = rows[0].map((h) => h.toLowerCase().replace(/[\s_\-]/g, ''));
  const headerMap = mapHeaders(rawHeaders);

  if (!headerMap.has('q') || !headerMap.has('a1') || !headerMap.has('a2') || !headerMap.has('a3')) {
    return {
      valid: false,
      questions: [],
      errors: [
        'Missing required columns: question, choice1, choice2, choice3, and correct',
      ],
    };
  }

  const questions = [];
  const errors = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    if (row.length === 0 || row.every((c) => !c)) continue;

    const q = getVal(row, headerMap.get('q'));
    const a1 = getVal(row, headerMap.get('a1'));
    const a2 = getVal(row, headerMap.get('a2'));
    const a3 = getVal(row, headerMap.get('a3'));
    const topic = getVal(row, headerMap.get('topic')) || 'General';
    const why = getVal(row, headerMap.get('why')) || '';
    const rawZone = getVal(row, headerMap.get('zone'));
    const rawCorrect = getVal(row, headerMap.get('correct'));

    if (!q) {
      errors.push(`Row ${r + 1}: Missing question text`);
      continue;
    }
    if (!a1 || !a2 || !a3) {
      errors.push(`Row ${r + 1}: Must have all 3 answer choices`);
      continue;
    }

    // Parse correct answer (1-3, 0-2, or matching option text)
    let correctIdx = 0;
    if (rawCorrect) {
      const trimmed = rawCorrect.trim();
      if (trimmed === '1' || trimmed === '2' || trimmed === '3') {
        correctIdx = parseInt(trimmed, 10) - 1;
      } else if (trimmed === '0') {
        correctIdx = 0;
      } else if (trimmed.toLowerCase() === a1.toLowerCase()) {
        correctIdx = 0;
      } else if (trimmed.toLowerCase() === a2.toLowerCase()) {
        correctIdx = 1;
      } else if (trimmed.toLowerCase() === a3.toLowerCase()) {
        correctIdx = 2;
      }
    }

    // Parse zone (1, 2, 3 or 0, 1, 2 or auto-cycle)
    let zoneIdx = (r - 1) % 3;
    if (rawZone) {
      const z = parseInt(rawZone, 10);
      if (z === 1 || z === 2 || z === 3) zoneIdx = z - 1;
      else if (z === 0) zoneIdx = 0;
    }

    questions.push({
      id: `custom-${r}`,
      zone: zoneIdx,
      topic,
      q,
      a: [a1, a2, a3],
      correct: correctIdx,
      why,
    });
  }

  return {
    valid: questions.length > 0,
    questions,
    errors,
  };
}

function getVal(row, idx) {
  if (idx === undefined || idx < 0 || idx >= row.length) return '';
  return row[idx] ? row[idx].trim() : '';
}

function mapHeaders(headers) {
  const map = new Map();
  headers.forEach((h, i) => {
    if (['question', 'q', 'prompt'].includes(h)) map.set('q', i);
    else if (['choice1', 'a1', 'opt1', 'option1'].includes(h)) map.set('a1', i);
    else if (['choice2', 'a2', 'opt2', 'option2'].includes(h)) map.set('a2', i);
    else if (['choice3', 'a3', 'opt3', 'option3'].includes(h)) map.set('a3', i);
    else if (['correct', 'answer', 'ans'].includes(h)) map.set('correct', i);
    else if (['zone', 'level', 'stage'].includes(h)) map.set('zone', i);
    else if (['topic', 'category', 'subject'].includes(h)) map.set('topic', i);
    else if (['why', 'explanation', 'reason', 'desc'].includes(h)) map.set('why', i);
  });
  return map;
}

export function generateSampleCSV() {
  const rows = [
    ['zone', 'topic', 'question', 'choice1', 'choice2', 'choice3', 'correct', 'why'],
    [1, 'Forces & Motion', 'Why do Formula 1 race cars have a rear spoiler wing?', 'To create downforce for better tire grip', 'To make the car float and go faster', 'To block the view of cars behind', 1, 'Aerodynamic downforce presses the tires onto the track, helping the car corner at high speed without slipping.'],
    [1, 'Pressure', 'Why does a hot air balloon rise into the sky?', 'Hot air inside is less dense than outside air', 'Gas in the balloon is heavier than air', 'Wind pushes the balloon upward', 1, 'When air heats up, it expands and becomes less dense, creating a buoyant force that lifts the balloon.'],
    [2, 'Cells & Solutions', 'What happens when a plant cell is placed in concentrated syrup?', 'Water moves out by osmosis and the cell shrinks', 'The cell absorbs syrup until it bursts', 'The cell does not change size at all', 1, 'Syrup has a higher solute concentration than the cell, so water diffuses out across the cell membrane.'],
    [2, 'Photosynthesis', 'Which gas do plants absorb during photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 1, 'Plants use carbon dioxide together with water and sunlight to produce glucose sugar.'],
    [3, 'Astronomy', 'Why do planets in the solar system orbit the Sun?', 'The Sun\'s massive gravity pulls them into orbit', 'Solar wind pushes them in a circle', 'Magnetic fields in space push them', 1, 'The Sun contains over 99% of the solar system\'s mass, giving it enough gravity to hold planets in orbit.'],
    [3, 'Energy', 'What form of energy do solar panels convert sunlight into?', 'Electrical energy', 'Chemical energy', 'Direct thermal energy', 1, 'Solar cells are made of semiconductors that convert light photons directly into an electric current.'],
  ];

  const csvContent = rows
    .map((r) =>
      r
        .map((cell) => {
          const str = String(cell);
          if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(',')
    )
    .join('\r\n');

  return '\uFEFF' + csvContent; // Add UTF-8 BOM for Excel
}

export function downloadSampleCSV(filename = 'jungle_science_questions_template.csv') {
  const content = generateSampleCSV();
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
