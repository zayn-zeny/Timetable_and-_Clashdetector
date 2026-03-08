# Debugging Guide

## If Timetable Data is Not Showing

### Step 1: Check Browser Console
Open the browser developer tools (F12) and go to the Console tab. Look for any error messages or log output from the app.

### Step 2: Generate a Sample File
Click the "Generate Sample Timetable" button in the app to download a sample Excel file that's guaranteed to work with this format.

### Step 3: Check Browser Console for Parse Details
After uploading a file, you should see console logs like:
```
Uploading file: [filename]
Detected rows: { batchRowIdx: 1, periodRowIdx: 2, slotRowIdx: 3, dataRowsStart: 4 }
Column range: { start: 2, end: 12 }
Parsed timetable: {
  batches: [...],
  days: 5,
  rooms: 10,
  totalColumns: 11,
  dataColumnsMapped: 11,
  classEntriesFound: 45
}
```

### Step 4: Verify Excel File Format

Your Excel file should have:
1. **Sheet name**: Must be `"Combined TT"` (exact match, case-insensitive)
2. **Row 1**: Title (ignored)
3. **Row 2**: Batch headers like `BCS-2025`, `BCS-2024`, etc.
4. **Row 3**: Period times like `08:30-10:00`, `10:00-11:30`
5. **Row 4**: Sub-slot markers like `10`, `20`, `30`
6. **Row 5+**: Data rows starting with Day, Room, then class entries

### Example Structure:
```
Row 1: FAST Spring 2026 Timetable
Row 2: [Title], [Title], BCS-2025, BCS-2025, BCS-2025, BCS-2024, ...
Row 3: [Empty], [Empty], 08:30-10:00, 08:30-10:00, 08:30-10:00, 10:00-11:30, ...
Row 4: [Empty], [Empty], 10, 20, 30, 10, 20, 30, ...
Row 5: Mon, F-201, Subject (Section): Teacher, [empty], [empty], ...
Row 6: [empty], F-202, ...
```

### Step 5: Check the Parsed Data Structure

If the data is parsed but not showing, check that:
1. **Days are detected**: Should show days like Mon, Tue, Wed, Thu, Fri
2. **Rooms are detected**: Should show room numbers like F-201, F-202
3. **Batches are detected**: Should list batches like BCS-2025, BCS-2024, etc.
4. **Class entries are found**: Should have "classEntriesFound" > 0

### Common Issues and Solutions

#### Issue: "No timetable data found"
- Check the Excel sheet name is exactly "Combined TT"
- Verify the file has at least 5 rows
- Make sure the header "Day" and "Room" are in the expected location

#### Issue: "No sheet found in workbook"
- Ensure your Excel file has a sheet named "Combined TT"
- If your sheet has a different name, rename it in Excel

#### Issue: Timetable loads but shows empty grid
- The data might not have class entries
- Check that class strings are in the format: "Subject (Code): Teacher"
- Ensure no filters are hiding all days/batches

#### Issue: Wrong data appearing in cells
- Check that class data is only in the first column of each batch:period group
- Verify columns 20 and 30 subslots are empty/merged (parser extracts from slot 10 only)

### Step 6: Enable More Debug Logging

Edit `src/parseUtils.js` and add additional console.log statements:
```js
console.log('Row data:', { dayName, roomName, slots });
```

This will show what data is being extracted from each row.

### Step 7: Test with Sample File First

Before using your own file:
1. Click "Generate Sample Timetable" button
2. Upload the generated file
3. If it works, compare your file format to the sample
4. If it doesn't work, report the issue with the generated file

## Clash Report Not Showing Clash Counts

### Verify Clash Report Format
1. Upload the clash report AFTER uploading the timetable
2. The sheet name must also be "Combined TT"
3. The structure must match the timetable exactly
4. Clash counts must be in format: `[N]` at the end of the class string

Example:
```
"Subject (Code): Teacher [3]"
```

### Check Console for Clash Parsing
Should see:
```
Clash report parsed: 15 clash entries found
```

## Still Having Issues?

Open the browser console (F12) and paste this to see the raw parsed data:
```javascript
// After loading timetable, check the days structure
console.log('Full timetable:', JSON.stringify(window.lastParsedData, null, 2));
```

## Performance Issues

If the app freezes during parsing:
1. Your file might be very large
2. The column range detection might be parsing too many columns
3. Try with the sample file first to test

## Getting Help

When reporting issues, include:
1. Browser and version (e.g., Chrome 120)
2. Console error messages (take a screenshot)
3. The column and row counts from the parse log
4. A small sample of your Excel data structure
