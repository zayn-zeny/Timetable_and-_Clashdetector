# Clash Report Troubleshooting Guide

## The Issue: Clash Report Not Showing in Grid

You've successfully uploaded your clash report (216 entries detected), but the clash counts aren't appearing in the timetable grid.

---

## Diagnosis Steps

### Step 1: Open Browser Console (F12)
Press F12 → Console tab

Look for these logs in order:

```
Uploading clash report: Web cs 6A CR.xlsx Size: 300689
Clash report format detection: { hasDay: false, hasRoom: false, hasCourse: true, hasSection: true, hasCount: true }
Detected simple clash report format (Course-Section-Count)
Header row: [ 'Sr#', 'Course Name', 'Section', 'Reg. Count', ... ]
Found course column at index 1: "Course Name"
Found section column at index 2: "Section"  
Found count column at index 3: "Reg. Count"
```

**If you see these → Format detection is working ✓**

### Step 2: Check Parsed Clash Data

Continue looking for:

```
Sample row 2: "CS3014" + "BCS-6J" = 7
Sample row 3: "CS3014" + "BCS-6K" = 10
Simple clash report parsed: X clash entries found (>0), total 220 entries
```

**Count the Xs:**
- If X = 0: No entries with count > 0 (check your Reg. Count column)
- If X > 0: Entries were parsed correctly ✓

### Step 3: Check Clash Matching

Look for:

```
Sample timetable entries:
  "(something with course code)"
  "(something with section)"
Converting simple clash map with 220 entries to timetable format
Clash matching complete: attempted X entries, matched Y with clash data
```

**This is the key:**
- If Y = 0: **No matches found** (see solutions below)
- If Y > 0: Some clashes matched ✓

### Step 4: Verify Timetable Entry Format

If Y = 0, check what the timetable entries actually look like:

In console, paste:
```javascript
window.__timetableData.days[0].rooms.forEach(room => {
  console.log('Room:', room.room);
  Object.entries(room.slots).slice(0, 3).forEach(([col, entry]) => {
    console.log('  Entry:', entry.text);
  });
});
```

**Example output:**
```
Room: F-201
  Entry: CS3014 (BCS-6J): Professor Name
  Entry: AI2002 (BCS-6K): Dr. Smith
Room: F-202
  Entry: EE3009 (BCS-6F): Prof. Jones
```

---

## Common Problems & Solutions

### Problem 1: Course Code Not at Start of Entry

**Symptom:** Timetable entries look like:
- ✗ "Applied Human Computer Interaction (BCS-6J): Professor"
- ✗ "Human Computer Interaction (BCS-6J): Professor"

**Why it fails:**
- Regex looks for `^([A-Z]+\d+)` at START
- Course name "Applied..." doesn't start with course code
- Clash lookup key "CS3014|BCS-6J" won't match

**Solution:**
- Modify timetable entries to start with course code:
  - Change: "Applied Human... (BCS-6J): Prof"
  - To: "CS3014 (BCS-6J): Prof"
  
OR modify the timetable parsing to extract codes differently

### Problem 2: Section Format Mismatch

**Symptom:** Timetable has:
- ✓ "(BCS-6J)" in timetable entry
- ✗ "BCS6J" (no dash) in clash report

**Why it fails:**
- Clash key from timetable: "CS3014|BCS-6J"
- Clash key from report: "CS3014|BCS6J"
- Keys don't match → no lookup found

**Solution:**
- Ensure section format matches exactly:
  - Both have dash: "BCS-6J", "BCS-6J" ✓
  - Both no dash: "BCS6J", "BCS6J" ✓
  - Mixed: Won't work ✗

### Problem 3: Section in Wrong Format in Timetable

**Symptom:** Timetable has:
- ✗ "[BCS-6J]" (square brackets instead of parens)
- ✗ "BCS-6J" (no parentheses)

**Why it fails:**
- Regex searches for: `\(([^\)]+)\)` (parentheses)
- Doesn't find section code in brackets/bare format

**Solution:**
- Change timetable format to: "(SECTION)"

### Problem 4: Different Case Sensitivity

**Symptom:**
- Clash report: "BCS-6J"
- Timetable: "bcs-6j" or "BCS-6j"

**Why it fails:**
- String comparison is case-sensitive
- "BCS-6J" ≠ "bcs-6j"

**Solution:**
- Standardize casing in Excel files

### Problem 5: Extra Spaces or Characters

**Symptom:** After extraction:
- Clash: "CS3014 " (with space)
- Timetable: "CS3014" (no space)

**Why it fails:**
- "CS3014 |BCS-6J" ≠ "CS3014|BCS-6J"

**Solution:**
- Code auto-trims, but check for unusual characters

---

## Detailed Troubleshooting Script

Paste this in console to diagnose the issue:

```javascript
// Get first clash from clash report
const firstClash = window.__timetableData ? null : 'No timetable loaded';

// Get first timetable entry
if (window.__timetableData) {
  const day = window.__timetableData.days[0];
  const room = day.rooms[0];
  const [colIdx, classEntry] = Object.entries(room.slots)[0];
  
  const text = classEntry.text;
  console.log('=== DIAGNOSTIC ===');
  console.log('Timetable entry:', text);
  
  // Extract course code
  const courseMatch = text.match(/^([A-Z]+\d+)/);
  const courseCode = courseMatch ? courseMatch[1] : 'NOT FOUND';
  console.log('Extracted course code:', courseCode);
  
  // Extract section
  const sectionMatch = text.match(/\(([^\)]+)\)/);
  const section = sectionMatch ? sectionMatch[1] : 'NOT FOUND';
  console.log('Extracted section:', section);
  console.log('Search key would be:', `${courseCode}|${section}`);
} else {
  console.error('Timetable not loaded. Upload timetable first.');
}
```

**Expected output:**
```
=== DIAGNOSTIC ===
Timetable entry: CS3014 (BCS-6J): Professor Name
Extracted course code: CS3014
Extracted section: BCS-6J
Search key would be: CS3014|BCS-6J
```

---

## Final Checklist

- [ ] Format detected as "simple" (not timetable format)
- [ ] Course, Section, Count columns found correctly  
- [ ] Sample rows show correct extraction (e.g., "CS3014" + "BCS-6J")
- [ ] Timetable entries START with course code (e.g., "CS3014 (..."
- [ ] Section format matches (parens with same case and punctuation)
- [ ] No extra spaces in course codes or section codes
- [ ] Clash counts are > 0 in your data

---

## Still Not Working?

Please provide:
1. Screenshot of browser console logs
2. Sample timetable entry format
3. Corresponding clash report row (Course Name, Section, Count)
4. Output from the diagnostic script above

This will help identify the exact mismatch.

---

## Alternative: Manual Data Entry

If matching is still problematic, you can edit the timetable in Excel to include clash indicators, then use the "Timetable Format" clash report option:

**In your timetable Excel:**
```
| Day | Room | Class Entry |
| Mon | F-201 | CS3014 (BCS-6J): Prof [7] |
```

Then upload that as the clash report with the same timetable format.
