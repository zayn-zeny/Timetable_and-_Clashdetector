# Clash Report Format Guide

## Supported Formats

The application now supports **two different clash report formats**:

### Format 1: Simple Course-Section-Count (Recommended)
This is the format you're currently using.

**Structure:**
```
| Sr# | Course Name | Section | Reg. Count |
| --- | --- | --- | --- |
| 1 | CS3014 - Applied Human... | BCS-6J | 7 |
| 2 | CS3014 - Applied Human... | BCS-6K | 10 |
| ... | ... | ... | ... |
```

**Requirements:**
- Any sheet name (doesn't need to be "Combined TT")
- Headers: Must include "Course", "Section", and "Count" columns
- Course name can include course code at start (e.g., "CS3014")
- Section should be the batch code (e.g., "BCS-6J")
- Registration Count is the number to display as clash count

**How It Works:**
1. Parser extracts course code (e.g., "CS3014") from course name
2. Extracts section from the Section column
3. Creates a map: "CS3014|BCS-6J" → 7
4. Searches timetable for classes matching "CS3014 (BCS-6J): ..."
5. When found, displays [7] in red in that cell

### Format 2: Timetable Format (Legacy)
If you have the same format as the timetable with Day/Room columns.

**Structure:**
```
| Day | Room | BCS-2025 | BCS-2024 | ... |
| --- | --- | --- | --- | --- |
| Mon | F-201 | CS3014 (BCS-6J): Prof [3] | ... | ... |
| | F-202 | AI2002 (BCS-6K): Dr. [5] | ... | ... |
| Tue | F-201 | ... | ... | ... |
```

---

## Data Flow

### What Happens When You Upload a Clash Report

1. **Format Detection**
   - Checks headers for "Course", "Section", "Count"  
   - If found → Uses simple format parser
   - Else → Tries timetable format

2. **Parsing**
   - Simple format: Extracts course code, section, and count
   - Creates internal map: `"COURSE|SECTION" → count`

3. **Matching**
   - Searches through every class in timetable
   - Extracts course code and section from each class name
   - Looks for match in clash map
   - If found, associates clash count with that timetable cell

4. **Display**
   - Red ring appears around cells with clashes
   - [N] shown in red text indicating number of conflicts

---

## Example Walkthrough

### Your Clash Report
```
Sr#  | Course Name | Section | Reg. Count
-----|-------------|---------|------------
1    | CS3014 - Applied Human Computer Interaction | BCS-6J | 7
2    | CS3014 - Applied Human Computer Interaction | BCS-6K | 10
10   | AI2002 - Artificial Intelligence | BCS-6J | 7
```

### Timetable Entry
```
Monday, Room F-201: "CS3014 (BCS-6J): Professor Name"
```

### Matching Process
1. Parser reads clash: "CS3014 - Applied..." + "BCS-6J" + 7
2. Extracts course code: **CS3014**
3. Section already extracted: **BCS-6J**
4. Creates key: `"CS3014|BCS-6J"`
5. Stores: `map.set("CS3014|BCS-6J", { clashCount: 7 })`

6. Searches timetable
7. Finds class: "CS3014 (BCS-6J): Professor Name"
8. Extracts from class: course = **CS3014**, section = **BCS-6J**
9. Creates search key: `"CS3014|BCS-6J"`
10. Finds in clash map ✓
11. Sets that cell's clashCount = 7
12. Display shows: "CS3014 (BCS-6J): Professor Name" with **[7]** below in red

---

## Troubleshooting

### Issue: Clash counts not displaying

**Check 1: Course Code Format**
- Timetable should have: `"CS3014 (BCS-6J): ..."`
- Not: `"Course Name (BCS-6J): ..." - must start with course code

**Check 2: Section Format**
- Must be in format: `(SECTION)` with parentheses
- Examples: `(BCS-6J)`, `(BCS-6K)`, `(CS-4A)`

**Check 3: Browser Console**
Open F12 → Console and look for:
```
Detected simple clash report format (Course-Section-Count)
Converting simple clash map with X entries to timetable format
Matched clash: CS3014/BCS-6J = 7 students -> Mon|F-201|5
Clash matching complete: attempted X entries, matched Y with clash data
```

**Check 4: Actual Timetable Entry Format**
Check what your timetable classes actually look like:
1. Open browser console (F12)
2. Type: `window.__timetableData.days[0].rooms[0].slots`
3. Look at the first class entry
4. Example output: `{ text: "CS3014 (BCS-6J): Professor X", batch: "BCS-2025", ... }`

### If Course Code Not Matching

The parser uses this regex to extract course codes:
```javascript
const courseCodeMatch = classText.match(/^([A-Z]+\d+)/);
```

This matches:
- ✓ "CS3014 (BCS-6J): ..."
- ✓ " EE3009 (BCS-6F): ..."
- ✗ "Applied Computing (BCS-6J): ..." (needs course code first)

### If Section Code Not Matching

The parser uses this regex to extract sections:
```javascript
const sectionMatch = classText.match(/\(([^\)]+)\)/);
```

This matches:
- ✓ "(BCS-6J)"
- ✓ "(CS-4A)"
- ✓ "(Any Text Here)"
- ✗ "BCS-6J" (needs parentheses)

---

## Debug Commands

In browser console, after uploading timetable:

```javascript
// See all timetable data
debugTimetableData()

// Test clash matching with sample data
debugClashMatching()

// Check raw timetable structure
window.__timetableData

// See first class entry format
window.__timetableData.days[0].rooms[0].slots
```

---

## Expected Console Output

### When Clash Report Uploads Successfully

```
Uploading clash report: Web cs 6A CR.xlsx Size: 300689
File read, parsing...

Clash report format detection: {
  hasDay: false,
  hasRoom: false,
  hasCourse: true,
  hasSection: true,
  hasCount: true
}

Detected simple clash report format (Course-Section-Count)
Column indices: { courseColIdx: 1, sectionColIdx: 2, countColIdx: 3 }

Simple clash report parsed: 15 clash entries found (>0), total 220 entries
Converting simple clash map with 220 entries to timetable format

[Multiple debug lines showing matches...]

Clash matching complete: attempted 150 entries, matched 45 with clash data
Clash report parsed: 45 entries
Total classes with clashes: 45
```

### If Format Not Detected

```
Clash report format detection: { hasDay: false, hasRoom: false, hasCount: false }
Error: Clash report format not recognized...
```

---

## Column Name Requirements

The parser looks for these column headers (case-insensitive):
- **Course column**: Contains "course" in header
- **Section column**: Contains "section" in header  
- **Count column**: Contains "count" or "clash" in header

Examples that work:
- ✓ "Course Name", "Course", "Course Code"
- ✓ "Section", "Batch", "Section Code"
- ✓ "Count", "Reg. Count", "Clash Count", "Number", "Students"

---

## Tips for Best Results

1. **Ensure Course Codes Start Class Names**
   - Good: "CS3014 (BCS-6J): Professor"
   - Bad: "Applied Computing (BCS-6J): Professor"

2. **Use Standard Section Format**
   - Good: "(BCS-6J)"
   - Bad: "BCS-6J" or "[BCS-6J]"

3. **Keep Section Code Exact Match with Timetable**
   - If timetable has "BCS-6J", clash report must have exactly "BCS-6J"
   - Not "BCS-6j", not "BCS-06J", not "BCS-6 J"

4. **Use Clear Column Headers**
   - Helps automatic format detection
   - Avoid merged cells in header row

---

Need help? Check the browser console logs - they'll tell you exactly why clashes aren't matching!
