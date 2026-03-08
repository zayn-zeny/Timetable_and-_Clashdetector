/**
 * generateSampleTimetable.js
 * Utility to generate a sample timetable Excel file for testing
 * 
 * Usage: Run this in Node.js to create a sample file, or paste it into the browser console
 */

export function generateSampleTimetable() {
  // Check if we're in browser or Node
  const isNode = typeof document === 'undefined';
  
  if (isNode) {
    console.log('For browser use, manually create the Excel file or paste this function into browser console');
    return;
  }

  // Create sample data
  const data = [
    // Row 1: Title
    ['FAST Spring 2026 Timetable'],
    
    // Row 2: Batch headers
    ['', '', 'BCS-2025', '', '', 'BCS-2024', '', '', 'BCS-2023', '', '', 'BCS-2022', ''],
    
    // Row 3: Period times
    ['', '', '08:30-10:00', '08:30-10:00', '08:30-10:00', '10:00-11:30', '10:00-11:30', '10:00-11:30', '11:30-13:00', '11:30-13:00', '11:30-13:00', '13:00-14:30', '13:00-14:30'],
    
    // Row 4: Sub-slot markers
    ['', '', '10', '20', '30', '10', '20', '30', '10', '20', '30', '10', '20'],
    
    // Row 5+: Timetable data
    ['Mon', 'F-201', 'PPIT (BCS-6F): Waqas M', '', '', 'OOP (BCS-4A): Aftab', '', '', 'IoT (BCS-7B): Sarah', '', '', 'Security (BCS-8F): Ahmed', ''],
    ['', 'F-202', 'Database (BCS-4C): Ali', '', '', '', '', '', 'Web Dev (BCS-6A): Maria', '', '', '', ''],
    ['', 'F-203', '', '', '', 'Mobile (BCS-5D): Hassan', '', '', '', '', '', 'AI (BCS-7C): Fatima', ''],
    
    ['Tue', 'F-201', 'Calc I (CS-1A): Prof. X', '', '', 'Linear Alg (CS-2B): Prof. Y', '', '', 'Networks (BCS-6F): Dr. Z', '', '', '', ''],
    ['', 'F-202', '', '', '', 'Discrete (CS-2C): Prof. K', '', '', '', '', '', 'Graphics (BCS-7A): Prof. L', ''],
    
    ['Wed', 'F-201', 'Web Dev (BCS-6A): Maria', '', '', 'Security (BCS-8F): Ahmed', '', '', 'PPIT (BCS-6F): Waqas M', '', '', '', ''],
    ['', 'F-202', 'Database (BCS-4C): Ali', '', '', '', '', '', '', '', '', 'OOP (BCS-4A): Aftab', ''],
    
    ['Thu', 'F-201', '', '', '', 'IoT (BCS-7B): Sarah', '', '', 'Database (BCS-4C): Ali', '', '', 'Networks (BCS-6F): Dr. Z', ''],
    ['', 'F-202', 'Security (BCS-8F): Ahmed', '', '', '', '', '', 'Mobile (BCS-5D): Hassan', '', '', '', ''],
    
    ['Fri', 'F-201', 'AI (BCS-7C): Fatima', '', '', 'Graphics (BCS-7A): Prof. L', '', '', '', '', '', 'PPIT (BCS-6F): Waqas M', ''],
    ['', 'F-202', '', '', '', '', '', '', 'Calc I (CS-1A): Prof. X', '', '', '', ''],
  ];

  // Try to create Excel file using SheetJS if available
  if (typeof XLSX === 'undefined') {
    console.error('SheetJS library not found. Make sure xlsx is loaded.');
    return;
  }

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Combined TT');

  // Write file
  XLSX.writeFile(workbook, 'sample-timetable.xlsx');
  console.log('Sample timetable file created: sample-timetable.xlsx');
}

export function generateSampleClashReport() {
  const isNode = typeof document === 'undefined';
  
  if (isNode) {
    console.log('For browser use, manually create the Excel file or paste this function into browser console');
    return;
  }

  // Create clash report with same structure but with clash counts
  const data = [
    // Row 1: Title
    ['FAST Spring 2026 Clash Report'],
    
    // Row 2: Batch headers
    ['', '', 'BCS-2025', '', '', 'BCS-2024', '', '', 'BCS-2023', '', '', 'BCS-2022', ''],
    
    // Row 3: Period times
    ['', '', '08:30-10:00', '08:30-10:00', '08:30-10:00', '10:00-11:30', '10:00-11:30', '10:00-11:30', '11:30-13:00', '11:30-13:00', '11:30-13:00', '13:00-14:30', '13:00-14:30'],
    
    // Row 4: Sub-slot markers
    ['', '', '10', '20', '30', '10', '20', '30', '10', '20', '30', '10', '20'],
    
    // Row 5+: Clash data
    ['Mon', 'F-201', 'PPIT (BCS-6F): Waqas M [3]', '', '', 'OOP (BCS-4A): Aftab [2]', '', '', 'IoT (BCS-7B): Sarah [1]', '', '', 'Security (BCS-8F): Ahmed [0]', ''],
    ['', 'F-202', 'Database (BCS-4C): Ali [4]', '', '', '', '', '', 'Web Dev (BCS-6A): Maria [2]', '', '', '', ''],
    ['', 'F-203', '', '', '', 'Mobile (BCS-5D): Hassan [1]', '', '', '', '', '', 'AI (BCS-7C): Fatima [5]', ''],
    
    ['Tue', 'F-201', 'Calc I (CS-1A): Prof. X [1]', '', '', 'Linear Alg (CS-2B): Prof. Y [0]', '', '', 'Networks (BCS-6F): Dr. Z [2]', '', '', '', ''],
  ];

  if (typeof XLSX === 'undefined') {
    console.error('SheetJS library not found. Make sure xlsx is loaded.');
    return;
  }

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Combined TT');

  XLSX.writeFile(workbook, 'sample-clash-report.xlsx');
  console.log('Sample clash report file created: sample-clash-report.xlsx');
}

// Auto-run if script is loaded in browser
if (typeof window !== 'undefined') {
  window.generateSampleTimetable = generateSampleTimetable;
  window.generateSampleClashReport = generateSampleClashReport;
  console.log('✓ Sample generators loaded. Call generateSampleTimetable() or generateSampleClashReport() in console to create test files.');
}
