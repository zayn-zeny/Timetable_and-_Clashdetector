# Data Mismatch Issue: Clash Report vs Timetable

## Problem Description

Your application successfully parsed both files:
- ✅ Timetable: FSC TT Spring 2026 v1.3.xlsx  
- ✅ Clash Report: Web cs 6A CR.xlsx

But **the clash counts don't appear in the timetable** because the data doesn't align.

---

## What the Logs Show

### Clash Report Contains:
```
Sections: BCS-6J, BCS-6K, BCS-6G, BCS-6F, BCS-6A (6th semester BCS batches)
Courses: CS3014, AI2002, EE3009, CS4001, CS3009, etc.
Example: "CS3014|BCS-6J" -> 7 students have conflict
```

### Timetable Contains:
```
Sections: BSE-2A, BCS-4D (2nd/4th semester, different from 6th)
Courses: OOP, AI, Mon (course names, not codes)
Example: "OOP (BSE-2A): Hina I"
```

### Result:
```
"CS3014|BCS-6J" ≠ "OOP (BSE-2A)"  → NO MATCH ❌
```

---

## Why This Happened

### Possibility 1: Different Semesters
- **Clash Report**: BCS 6th Semester classes
- **Timetable**: Mixed 2nd/4th semester classes
- **Solution**: Get the correct clash report for the same semester

### Possibility 2: Different Course Names
- **Clash Report**: Uses standardized course codes (CS3014, AI2002)
- **Timetable**: Uses abbreviated names (OOP, AI)
- **Solution**: Need a mapping to link codes to names

### Possibility 3: Different Batches/Years
- **Clash Report**: BCS batch (CS students)
- **Timetable**: Mix of batches
- **Solution**: Ensure both are from the same academic offering

---

## How to Fix This

### Option 1: Verify Data Sources (Recommended)

1. **Check the clash report**
   - What semester is it for? (6th semester based on BCS-6X sections)
   - What program? (BCS - Computer Science)

2. **Check the timetable**
   - What semester(s) does it cover?
   - What programs?
   - Can you see any 6th semester BCS sections?

3. **If they don't match:**
   - Use 6th semester BCS timetable with the BCS-6X clash report
   - Or get clash report for whatever semester the timetable covers

### Option 2: Create Corrected Clash Report

If you have the raw data, create a clash report that matches your timetable:

**Get the sections from timetable:**
```javascript
// In browser console after loading timetable:
const sections = new Set();
window.__timetableData.days.forEach(day => {
  day.rooms.forEach(room => {
    Object.values(room.slots).forEach(req => {
      const match = req.text.match(/\(([^\)]+)\)/);
      if (match) sections.add(match[1]);
    });
  });
});
console.log('Sections:', Array.from(sections));
```

This will show you which sections are actually in your timetable (likely: BSE-2A, BCS-4D, etc.)

### Option 3: Format Timetable with Course Codes

Edit your timetable to include full course codes:

Change:
```
OOP (BSE-2A): Hina I
```

To:
```
CS2001 (BSE-2A): Hina I
```

Then match with clash report that has CS2001.

---

## Debugging Checklist

Run these commands in browser console (F12):

**1. Check clash report sections:**
```javascript
// List what sections are in clash report
const clashSections = new Set();
// (The app will log this automatically - check console output)
```

**2. Check timetable sections:**
```javascript
// List what sections are in the timetable
const ttSections = new Set();
window.__timetableData.days.forEach(day => {
  day.rooms.forEach(room => {
    Object.values(room.slots).forEach(slot => {
      const match = slot.text.match(/\(([^\)]+)\)/);
      if (match) ttSections.add(match[1]);
    });
  });
});
console.log('Timetable sections:', Array.from(ttSections).sort());
```

**3. Check if any sections overlap:**
```javascript
// This will show if there's any common ground
const overlap = Array.from(ttSections).filter(s => 
  clashSections.has(s)
);
console.log('Common sections:', overlap);
```

---

## Console Output Analysis

### Your Current Logs:

```
Found clash entries: "CS3014|BCS-6J", "CS3014|BCS-6K", etc.
Sample timetable entries: "OOP (BSE-2A)", "AI (BCS-4D)", etc.
Clash report sections: BCS-6J, BCS-6K, BCS-6G, BCS-6F, BCS-6A
Timetable sections: BSE-2A, BCS-4D
```

**Interpretation:**
- ❌ No section overlap at all
- ❌ Course codes (CS3014) not in timetable
- ❌ Completely different batches

---

## Next Steps

**Before continuing, you need to:**

1. **Verify** the clash report is for BCS 6th semester
2. **Verify** the timetable includes BCS 6th semester classes
3. **If they don't match:** Get the correct files

**Once files are correct:**
- Upload timetable first
- Then upload matching clash report
- Clashes should appear automatically

---

## Can I Automate This?

Theoretically yes, but:
- Requires a mapping of course codes to course names
- Different institutions use different codes
- Context-dependent information

For now, the best approach is:
1. Ensure matching data files
2. Use consistent naming/coding in both files
3. Application will automatically match them

---

## Questions to Ask Yourself

- [ ] Are the files from the same institution/term?
- [ ] Are they for the same program (all BCS, or all BSE)?
- [ ] Are they for the same semester?
- [ ] Do the file modification dates suggest they're from the same period?

If all answers are "yes" but they still don't match, there may be a data preparation issue on the source end.

---

## Example of What Should Work

### Matching Timetable + Clash Report:

**Clash Report (Web cs 6A CR.xlsx):**
```
Course Name: CS3014 - Applied Human Computer Interaction
Section: BCS-6A
Reg. Count: 9
```

**Timetable Entry that WOULD match:**
```
CS3014 (BCS-6A): [Teacher Name]
```

**Result:**
- ✅ Course code extracted: CS3014
- ✅ Section extracted: BCS-6A
- ✅ Match found: "CS3014|BCS-6A"
- ✅ Clash count [9] displayed in cell

But your current timetable has:
```
OOP (BSE-2A): Hina I
```

Which doesn't contain any of the (CS3014, BCS-6A) information.

---

## Still Need Help?

Provide:
1. First 5 rows of clash report (copy from Excel)
2. First 5 class entries from timetable (see what's shown in app)
3. Answer: Are these files from the same term/batch?

This will help identify exactly what needs to align.
