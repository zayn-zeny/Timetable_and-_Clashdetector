/**
 * Debug utilities for clash report and timetable matching
 * Open browser console and paste these functions to test
 */

export function debugTimetableData() {
  console.log('=== TIMETABLE DEBUG ===');
  console.log('Days:', window.__timetableData?.days.length || 'Not loaded');
  
  if (window.__timetableData?.days) {
    window.__timetableData.days.forEach(day => {
      console.log(`\n${day.day}:`);
      day.rooms.forEach(room => {
        console.log(`  ${room.room}: ${Object.keys(room.slots).length} slots`);
        Object.entries(room.slots).forEach(([col, slot]) => {
          console.log(`    Col ${col}: "${slot.text}" (${slot.batch})`);
        });
      });
    });
  }
}

export function debugClashMatching() {
  console.log('=== CLASH MATCHING DEBUG ===');
  
  if (!window.__timetableData?.days) {
    console.error('No timetable data loaded');
    return;
  }

  // Test course code extraction
  const testClasses = [
    'CS3014 (BCS-6J): Professor Name',
    'AI2002 (BCS-6K): Dr. Smith',
    'EE3009 (BCS-6F): Prof. Jones',
    'CS4001 - Professional Practices (BCS-6G): Teacher'
  ];

  console.log('\nTesting course code extraction:');
  testClasses.forEach(classText => {
    const courseCodeMatch = classText.match(/^([A-Z]+\d+)/);
    const sectionMatch = classText.match(/\(([^\)]+)\)/);
    
    const courseCode = courseCodeMatch ? courseCodeMatch[1] : 'NOT FOUND';
    const section = sectionMatch ? sectionMatch[1] : 'NOT FOUND';
    
    console.log(`"${classText}"`);
    console.log(`  -> Course: ${courseCode}, Section: ${section}`);
  });

  // Sample clash data
  const sampleClashData = new Map([
    ['CS3014|BCS-6J', { clashCount: 7, courseFull: 'CS3014 - Applied Human Computer Interaction' }],
    ['AI2002|BCS-6K', { clashCount: 10, courseFull: 'AI2002 - Artificial Intelligence' }],
    ['EE3009|BCS-6F', { clashCount: 6, courseFull: 'EE3009 - Computer Architecture' }],
  ]);

  console.log('\nSimulating clash matching:');
  window.__timetableData.days.forEach(day => {
    day.rooms.forEach(room => {
      Object.entries(room.slots).forEach(([col, classEntry]) => {
        const classText = classEntry.text;
        const courseCodeMatch = classText.match(/^([A-Z]+\d+)/);
        const sectionMatch = classText.match(/\(([^\)]+)\)/);
        
        if (courseCodeMatch && sectionMatch) {
          const courseCode = courseCodeMatch[1];
          const section = sectionMatch[1];
          const clashKey = `${courseCode}|${section}`;
          const clashData = sampleClashData.get(clashKey);
          
          if (clashData) {
            console.log(`✓ MATCH: ${day.day}/${room.room} - ${classText} -> ${clashData.clashCount}`);
          }
        }
      });
    });
  });
}

// Auto-attach to window if in browser
if (typeof window !== 'undefined') {
  window.debugTimetableData = debugTimetableData;
  window.debugClashMatching = debugClashMatching;
  
  // Store timetable data for debugging
  const originalParseTimetable = window.__parseTimetable;
}

console.log('✓ Debug utilities loaded. Use debugTimetableData() or debugClashMatching() in console.');
