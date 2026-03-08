import * as XLSX from 'xlsx';

const BATCH_COLORS = {
  'BCS-2025': { bg: '#cffafe', text: '#0e7490', header: '#22d3ee' },  // cyan
  'BCS-2024': { bg: '#fce7f3', text: '#9d174d', header: '#f472b6' },  // pink
  'BCS-2023': { bg: '#ffedd5', text: '#9a3412', header: '#fb923c' },  // orange
  'BCS-2022': { bg: '#ccfbf1', text: '#0f766e', header: '#2dd4bf' },  // teal
  'BCS-2021': { bg: '#ede9fe', text: '#6d28d9', header: '#a78bfa' },  // purple
  'BSE-2025': { bg: '#dcfce7', text: '#166534', header: '#4ade80' },  // green
  'BSE-2024': { bg: '#d9f99d', text: '#3f6212', header: '#84cc16' },  // lime
  'BSE-2023': { bg: '#fef3c3', text: '#854d0e', header: '#facc15' },  // yellow
  'BSE-2022': { bg: '#fef3c7', text: '#92400e', header: '#f59e0b' },  // amber
};

export { BATCH_COLORS };

/**
 * Fill forward null values in a row (used for batch headers and period labels)
 */
function fillForward(row, startCol, endCol) {
  let lastValue = null;
  for (let i = startCol; i <= endCol; i++) {
    if (row[i] != null && row[i] !== '') {
      lastValue = row[i];
    } else if (lastValue != null) {
      row[i] = lastValue;
    }
  }
}

/**
 * Parse timetable Excel file
 * Returns: { batches, periods, columnMap, days }
 */
export function parseTimetable(arrayBuffer) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const sheet = workbook.Sheets['Combined TT'] || Object.values(workbook.Sheets)[0];
  
  if (!sheet) {
    throw new Error('No sheet found in workbook');
  }

  const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null });
  
  if (data.length < 5) {
    throw new Error('Timetable has insufficient rows');
  }

  // Find the header rows by looking for "Day" and "Room" in column A and B
  let headerRowIdx = 3; // Default to row 4 (index 3)
  for (let i = 0; i < Math.min(data.length, 10); i++) {
    const row = data[i];
    if (row && row[0] && row[0].toString().toLowerCase().includes('day') && 
        row[1] && row[1].toString().toLowerCase().includes('room')) {
      headerRowIdx = i;
      break;
    }
  }

  const dataRowsStart = headerRowIdx + 1;
  const batchRow = data[headerRowIdx - 2];      // 2 rows above header
  const periodRow = data[headerRowIdx - 1];     // 1 row above header
  const slotRow = data[headerRowIdx];           // Header row with slots
  
  console.log('Detected rows:', { batchRowIdx: headerRowIdx - 2, periodRowIdx: headerRowIdx - 1, slotRowIdx: headerRowIdx, dataRowsStart });

  // Find the range of batch columns (start from column C/D, index 2/3)
  let batchStartCol = 2;
  for (let i = 0; i < Math.min((batchRow || []).length, 10); i++) {
    if (batchRow && batchRow[i] && batchRow[i] !== '') {
      batchStartCol = i;
      break;
    }
  }
  
  let batchEndCol = (batchRow || []).length - 1;

  console.log('Column range:', { start: batchStartCol, end: batchEndCol });

  if (!batchRow || !periodRow || !slotRow) {
    throw new Error('Could not find batch, period, or slot rows');
  }

  // Fill forward batch names
  fillForward(batchRow, batchStartCol, batchEndCol);
  
  // Fill forward period names
  fillForward(periodRow, batchStartCol, batchEndCol);

  // Build column map - track groups by batch/period
  const columnMap = {};
  const batches = new Set();
  const batchGroupStarts = {}; // Maps (batch:period) to first column index
  let lastBatchPeriod = null;

  for (let col = batchStartCol; col <= batchEndCol; col++) {
    const batch = batchRow[col];
    const period = periodRow[col];
    const slot = (slotRow[col] || '').toString();

    if (batch && period) {
      const batchPeriodKey = `${batch}:${period}`;
      
      // Track first column of each batch:period group
      if (batchPeriodKey !== lastBatchPeriod) {
        batchGroupStarts[batchPeriodKey] = col;
        lastBatchPeriod = batchPeriodKey;
      }

      columnMap[col] = { 
        batch, 
        period, 
        slot, 
        groupStart: batchGroupStarts[batchPeriodKey],
        isFirstInGroup: col === batchGroupStarts[batchPeriodKey]
      };
      batches.add(batch);
    }
  }

  // Group batches
  const batchArray = Array.from(batches).sort();

  // Parse data rows
  const days = [];
  let currentDay = null;
  let currentDayRooms = [];

  for (let rowIdx = dataRowsStart; rowIdx < data.length; rowIdx++) {
    const row = data[rowIdx];
    if (!row) continue;
    
    const dayName = (row[0] || '').toString().trim();
    const roomName = (row[1] || '').toString().trim();

    if (!dayName && !roomName) continue; // Skip empty rows

    // Check if this is a new day (has a day name in column A)
    if (dayName && dayName !== '') {
      if (currentDay && currentDayRooms.length > 0) {
        currentDay.rooms = currentDayRooms;
        days.push(currentDay);
      }
      currentDay = { day: dayName, rooms: [] };
      currentDayRooms = [];
    }

    if (roomName !== '' && currentDay) {
      const slots = {};
      
      // Extract class entries - only from first column of each batch:period group
      for (let col = batchStartCol; col <= batchEndCol; col++) {
        const cellValue = row[col];
        
        if (columnMap[col] && columnMap[col].isFirstInGroup && cellValue != null && cellValue !== '') {
          const trimmedValue = cellValue.toString().trim();
          if (trimmedValue) {
            slots[col] = {
              text: trimmedValue,
              batch: columnMap[col].batch,
              period: columnMap[col].period,
              slot: columnMap[col].slot,
              clashCount: null
            };
          }
        }
      }

      currentDayRooms.push({
        room: roomName,
        slots
      });
    }
  }

  if (currentDay && currentDayRooms.length > 0) {
    currentDay.rooms = currentDayRooms;
    days.push(currentDay);
  }

  // Extract unique periods for each batch
  const periodsByBatch = {};
  Object.values(columnMap).forEach(colInfo => {
    if (!periodsByBatch[colInfo.batch]) {
      periodsByBatch[colInfo.batch] = new Set();
    }
    periodsByBatch[colInfo.batch].add(colInfo.period);
  });

  console.log('Parsed timetable:', {
    batches: batchArray,
    days: days.length,
    rooms: days.reduce((sum, d) => sum + d.rooms.length, 0),
    totalColumns: batchEndCol - batchStartCol + 1,
    dataColumnsMapped: Object.keys(columnMap).length,
    classEntriesFound: days.reduce((sum, d) => sum + d.rooms.reduce((s, r) => s + Object.keys(r.slots).length, 0), 0)
  });

  if (days.length === 0) {
    throw new Error('No timetable data found. Check that the Excel format matches the expected structure.');
  }

  return {
    batches: batchArray,
    periodsByBatch: Object.entries(periodsByBatch).reduce((acc, [batch, periods]) => {
      acc[batch] = Array.from(periods).sort();
      return acc;
    }, {}),
    columnMap,
    days,
    batchStartCol,
    batchEndCol
  };
}

/**
 * Parse clash report Excel file - supports two formats:
 * 1. Timetable format (same as timetable with Day/Room columns)
 * 2. Simple format (Course Name, Section, Clash Count)
 */
export function parseClashReport(arrayBuffer, timetableData) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const sheet = workbook.Sheets['Combined TT'] || Object.values(workbook.Sheets)[0];
  
  if (!sheet) {
    throw new Error('No sheet found in clash report');
  }

  const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null });
  
  if (data.length < 2) {
    throw new Error('Clash report is empty');
  }

  // Try to detect format
  const headerRow = data[0] || [];
  const hasDay = headerRow.some(h => h && h.toString().toLowerCase().includes('day'));
  const hasRoom = headerRow.some(h => h && h.toString().toLowerCase().includes('room'));
  const hasCourse = headerRow.some(h => h && h.toString().toLowerCase().includes('course'));
  const hasSection = headerRow.some(h => h && h.toString().toLowerCase().includes('section'));
  const hasCount = headerRow.some(h => h && (h.toString().toLowerCase().includes('count') || h.toString().toLowerCase().includes('clash')));

  console.log('Clash report format detection:', { hasDay, hasRoom, hasCourse, hasSection, hasCount });

  if (hasCourse && hasSection && hasCount && !hasDay) {
    // Simple format: Course-Section-Count table
    console.log('Detected simple clash report format (Course-Section-Count)');
    return parseSimpleClashReport(data, timetableData);
  } else if (hasDay && hasRoom) {
    // Timetable format
    console.log('Detected timetable format clash report');
    return parseTimetableFormatClashReport(data, timetableData);
  } else {
    throw new Error('Clash report format not recognized. Expected either Course-Section-Count format or Timetable format.');
  }
}

/**
 * Parse simple format clash report (Course Name | Section | Registration Count)
 * Returns: Map keyed by course+section combinations
 */
function parseSimpleClashReport(data, timetableData) {
  // Find header row
  let headerRowIdx = 0;
  for (let i = 0; i < Math.min(data.length, 5); i++) {
    const row = data[i];
    if (row && row.some(cell => cell && cell.toString().toLowerCase().includes('course'))) {
      headerRowIdx = i;
      break;
    }
  }

  const headerRow = data[headerRowIdx];
  console.log('Header row:', headerRow);
  
  // Find column indices
  let courseColIdx = -1;
  let sectionColIdx = -1;
  let countColIdx = -1;

  for (let i = 0; i < headerRow.length; i++) {
    const header = (headerRow[i] || '').toString().toLowerCase();
    if (header.includes('course') && courseColIdx === -1) {
      courseColIdx = i;
      console.log(`Found course column at index ${i}: "${headerRow[i]}"`);
    }
    if (header.includes('section') && sectionColIdx === -1) {
      sectionColIdx = i;
      console.log(`Found section column at index ${i}: "${headerRow[i]}"`);
    }
    if ((header.includes('count') || header.includes('clash')) && countColIdx === -1) {
      countColIdx = i;
      console.log(`Found count column at index ${i}: "${headerRow[i]}"`);
    }
  }

  if (courseColIdx === -1 || sectionColIdx === -1 || countColIdx === -1) {
    throw new Error(`Could not find required columns. Found: course=${courseColIdx}, section=${sectionColIdx}, count=${countColIdx}`);
  }

  console.log('Column indices:', { courseColIdx, sectionColIdx, countColIdx });

  const clashMap = new Map();
  let entriesFound = 0;
  let totalProcessed = 0;

  // Parse data rows
  for (let rowIdx = headerRowIdx + 1; rowIdx < data.length; rowIdx++) {
    const row = data[rowIdx];
    if (!row) continue;

    const courseFull = (row[courseColIdx] || '').toString().trim();
    const section = (row[sectionColIdx] || '').toString().trim();
    const countStr = (row[countColIdx] || '').toString().trim();

    if (!courseFull || !section) continue;

    totalProcessed++;

    // Extract course code from course name (e.g., "CS3014 - Applied Human..." -> "CS3014")
    const courseCode = courseFull.split('-')[0].split(' ')[0].trim();
    const clashCount = parseInt(countStr, 10) || 0;

    // Create a searchable key combining course code and section
    const key = `${courseCode}|${section}`;
    
    // Store for later matching
    clashMap.set(key, {
      courseCode,
      section,
      courseFull,
      clashCount
    });

    if (rowIdx <= headerRowIdx + 3) {
      console.log(`Sample row ${rowIdx}: "${courseCode}" + "${section}" = ${clashCount}`);
    }

    if (clashCount > 0) entriesFound++;
  }

  console.log('Simple clash report parsed:', entriesFound, 'clash entries found (>0), total', clashMap.size, 'entries');
    // Log first few clash entries for debugging
  let logCount = 0;
  clashMap.forEach((value, key) => {
    if (logCount < 5) {
      console.debug(`  Sample clash entry: "${key}" -> ${value.clashCount} students`);
      logCount++;
    }
  });
    // Convert to timetable-matching format
  return convertSimpleClashToTimetableClash(clashMap, timetableData);
}

/**
 * Convert simple clash report to timetable-matching format
 * Searches timetable entries for matching course+section
 * Uses multiple strategies to find matches
 */
function convertSimpleClashToTimetableClash(simpleClashMap, timetableData) {
  const timedTableClashMap = new Map();
  let matched = 0;
  let attempted = 0;

  console.log('Converting simple clash map with', simpleClashMap.size, 'entries to timetable format');

  // Log first few timetable entries to understand format
  console.log('Sample timetable entries (first 5):');
  let sampleCount = 0;
  const sampleEntries = [];
  timetableData.days.forEach(day => {
    if (sampleCount >= 5) return;
    day.rooms.forEach(room => {
      if (sampleCount >= 5) return;
      Object.values(room.slots).forEach(classEntry => {
        if (sampleCount < 5) {
          console.log(`  "${classEntry.text}"`);
          sampleEntries.push(classEntry.text);
          sampleCount++;
        }
      });
    });
  });

  // Log first few clash entries for comparison
  console.log('Sample clash entries (first 5):');
  let clashSampleCount = 0;
  simpleClashMap.forEach((value, key) => {
    if (clashSampleCount < 5) {
      console.log(`  "${key}" -> ${value.clashCount}`);
      clashSampleCount++;
    }
  });

  // Extract all unique sections from both sources for analysis
  const timedTableSections = new Set();
  const clashReportSections = new Set();
  
  simpleClashMap.forEach((value, key) => {
    const section = key.split('|')[1];
    clashReportSections.add(section);
  });

  timetableData.days.forEach(day => {
    day.rooms.forEach(room => {
      Object.values(room.slots).forEach(classEntry => {
        const sectionMatch = classEntry.text.match(/\(([^\)]+)\)/);
        if (sectionMatch) {
          timedTableSections.add(sectionMatch[1]);
        }
      });
    });
  });

  console.log('Clash report sections:', Array.from(clashReportSections).slice(0, 10).join(', '));
  console.log('Timetable sections:', Array.from(timedTableSections).slice(0, 10).join(', '));

  // STRATEGY 1: Try exact course code + section matching
  console.log('\n=== STRATEGY 1: Exact matching (Course Code + Section) ===');
  let strategy1Matches = 0;

  timetableData.days.forEach(day => {
    day.rooms.forEach(room => {
      Object.entries(room.slots).forEach(([colIndex, classEntry]) => {
        const classText = classEntry.text;
        attempted++;
        
        // Extract section in parentheses
        const sectionMatch = classText.match(/\(([^\)]+)\)/);
        if (!sectionMatch) return;

        const section = sectionMatch[1];
        const courseName = classText.split('(')[0].trim(); // e.g., "AI Lab" or "CS3014 - something"
        
        // Try to extract course code - multiple strategies
        let courseCode = null;
        
        // Strategy 1a: Look for full course code at start (e.g., "CS3014 - ...")
        let courseCodeMatch = classText.match(/^([A-Z]+\d+)/);
        if (courseCodeMatch) {
          courseCode = courseCodeMatch[1];
        } else {
          // Strategy 1b: Look for course code after dash or colon
          courseCodeMatch = classText.match(/[-:]\s*([A-Z]+\d+)/);
          if (courseCodeMatch) {
            courseCode = courseCodeMatch[1];
          }
        }

        // If we found a course code, try exact match
        if (courseCode) {
          const clashKey = `${courseCode}|${section}`;
          const clashData = simpleClashMap.get(clashKey);

          if (clashData && clashData.clashCount > 0) {
            const timedTableKey = `${day.day}|${room.room}|${colIndex}`;
            timedTableClashMap.set(timedTableKey, {
              text: classText,
              clashCount: clashData.clashCount
            });
            matched++;
            strategy1Matches++;
            console.debug(`✓ Match: ${clashKey} -> ${day.day}/${room.room}`);
            return;
          }
        }

        // Strategy 1c: If no exact match, try matching by abbreviated name + section
        // Extract abbreviation from course name (first 1-3 uppercase letters)
        const abbrevMatch = courseName.match(/^([A-Z]+)/);
        if (abbrevMatch) {
          const abbrev = abbrevMatch[1];
          
          // Look for clash entries in this section where course code contains the abbreviation
          let foundClash = false;
          simpleClashMap.forEach((clashData, clashKey) => {
            if (!foundClash && clashData.clashCount > 0) {
              const [clashCourse, clashSection] = clashKey.split('|');
              
              // Check if section matches
              if (clashSection === section) {
                // Check if course code starts with abbreviation (e.g., "AI" matches "AI2002" or "AL2002")
                // or if the abbreviation appears in the course code
                if (clashCourse.startsWith(abbrev) || clashCourse.includes(abbrev)) {
                  const timedTableKey = `${day.day}|${room.room}|${colIndex}`;
                  timedTableClashMap.set(timedTableKey, {
                    text: classText,
                    clashCount: clashData.clashCount
                  });
                  matched++;
                  strategy1Matches++;
                  foundClash = true;
                  console.debug(`✓ Match (abbrev): ${abbrev} in ${clashCourse}|${clashSection} -> ${day.day}/${room.room}`);
                }
              }
            }
          });
        }
      });
    });
  });
  
  console.log(`Strategy 1 result: ${strategy1Matches} matches`);

  // STRATEGY 2: If no matches, try section-only matching for same-semester sections
  if (matched === 0) {
    console.log('\n=== STRATEGY 2: Section-only matching (attempting cross-semester match) ===');
    let strategy2Matches = 0;

    // Create a section-to-clashes map
    const clashBySection = new Map();
    simpleClashMap.forEach((value, key) => {
      const section = key.split('|')[1];
      if (!clashBySection.has(section)) {
        clashBySection.set(section, []);
      }
      clashBySection.get(section).push(value);
    });

    // Try to match by section code pattern (e.g., BCS-6X matches with BCS-X if found)
    timetableData.days.forEach(day => {
      day.rooms.forEach(room => {
        Object.entries(room.slots).forEach(([colIndex, classEntry]) => {
          const classText = classEntry.text;
          
          // Extract section in parentheses
          const sectionMatch = classText.match(/\(([^\)]+)\)/);
          if (!sectionMatch) return;

          const ttSection = sectionMatch[1]; // e.g., "BSE-2A"
          
          // Extract course name/code for logging
          const courseName = classText.split('(')[0].trim();

          // Look for any clash entry that could apply
          // For now, just log what we're looking for
          if (strategy2Matches < 3) {
            console.debug(`Looking for matches for: "${courseName}" in section "${ttSection}"`);
          }
          strategy2Matches++;
        });
      });
    });
    
    console.log(`Strategy 2 analysis complete. Timetable sections don't match clash report sections.`);
    console.log(`This suggests the clash report is for different sections than the timetable.`);
  }

  console.log('\nClash matching complete:');
  console.log(`  Attempted: ${attempted} timetable entries`);
  console.log(`  Matched: ${matched} entries`);
  console.log(`  Returning timedTableClashMap with ${timedTableClashMap.size} entries for merge`);
  
  if (matched === 0) {
    console.warn('\n⚠️ WARNING: No clashes matched!');
    console.warn('Possible reasons:');
    console.warn('1. Clash report and timetable are from different semester/batch');
    console.warn('2. Course codes in timetable don\'t match clash report');
    console.warn('3. Section codes are completely different');
    console.warn('\nPlease verify:');
    console.warn('- Clash report: Section codes are', Array.from(clashReportSections).slice(0, 5).join(', '));
    console.warn('- Timetable: Section codes are', Array.from(timedTableSections).slice(0, 5).join(', '));
  }
  
  return timedTableClashMap;
}

/**
 * Parse timetable-format clash report
 */
function parseTimetableFormatClashReport(data, timetableData) {
  const clashMap = new Map();
  const { batchStartCol, batchEndCol } = timetableData;
  
  // Find header row
  let headerRowIdx = 3;
  for (let i = 0; i < Math.min(data.length, 10); i++) {
    const row = data[i];
    if (row && row[0] && row[0].toString().toLowerCase().includes('day') && 
        row[1] && row[1].toString().toLowerCase().includes('room')) {
      headerRowIdx = i;
      break;
    }
  }

  const dataRowsStart = headerRowIdx + 1;
  let currentDay = null;
  let entriesFound = 0;

  for (let rowIdx = dataRowsStart; rowIdx < data.length; rowIdx++) {
    const row = data[rowIdx];
    if (!row) continue;
    
    const dayName = (row[0] || '').toString().trim();
    const roomName = (row[1] || '').toString().trim();

    if (!dayName && !roomName) continue;

    if (dayName && dayName !== '') {
      currentDay = dayName;
    }

    if (roomName !== '' && currentDay) {
      for (let col = batchStartCol; col <= batchEndCol; col++) {
        const cellValue = row[col];
        
        if (cellValue != null && cellValue !== '') {
          const cellText = cellValue.toString().trim();
          const match = cellText.match(/\[(\d+)\]$/);
          const clashCount = match ? parseInt(match[1], 10) : null;
          
          const key = `${currentDay}|${roomName}|${col}`;
          clashMap.set(key, { text: cellText, clashCount });
          if (clashCount !== null) entriesFound++;
        }
      }
    }
  }

  console.log('Timetable format clash report parsed:', entriesFound, 'clash entries found');
  return clashMap;
}

/**
 * Merge clash data into timetable
 */
export function mergeClashes(timetableData, clashMap) {
  if (!clashMap) return timetableData;

  const merged = JSON.parse(JSON.stringify(timetableData));

  merged.days.forEach(day => {
    day.rooms.forEach(room => {
      Object.keys(room.slots).forEach(colIndex => {
        const col = parseInt(colIndex);
        const key = `${day.day}|${room.room}|${col}`;
        const clashData = clashMap.get(key);
        
        if (clashData && clashData.clashCount !== null) {
          room.slots[col].clashCount = clashData.clashCount;
        }
      });
    });
  });

  return merged;
}
