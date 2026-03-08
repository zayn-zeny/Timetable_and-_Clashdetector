# Quick Start Guide

## Access the Application

🌐 **Open in browser**: [http://localhost:5174](http://localhost:5174)

## How to Test

### Option 1: Use Sample Data (Recommended First Step)
1. Open the app in your browser
2. Click **"Generate Sample Timetable"** button
3. Upload the downloaded file by clicking the "📋 Timetable" upload area
4. The timetable should appear automatically
5. (Optional) Click **"Generate Sample Clash Report"** and upload it

### Option 2: Use Your Own Excel File
1. Prepare your Excel file with this structure:
   - Sheet name: `Combined TT`
   - Row 2: Batch headers (BCS-2025, BCS-2024, etc.)
   - Row 3: Period times (08:30-10:00, etc.)
   - Row 4: Sub-slot markers (10, 20, 30, 40, 50, 60)
   - Row 5+: Data (Day, Room, Class entries)

2. Click "📋 Timetable" and select your file
3. The timetable should parse and display

## Understanding the Interface

### Upload Section
- **📋 Timetable**: Upload your main timetable Excel file (required)
- **📊 Clash Report**: Upload clash report (optional - only enabled after timetable upload)
- **Quick Test Buttons**: Generate sample files for testing

### Status Messages
After upload, you'll see:
- ✓ Green message: File successfully loaded
- ✗ Red message: Error during parsing (see DEBUGGING.md for solutions)

### Filters Section
- **Day Filter**: Toggle which days to show (Mon-Tue-Wed-Thu-Fri)
- **Batch Filter**: Show/hide semester batches by color
- **Select All / Deselect All**: Quick filter controls

### Legend
- Color-coded display of each batch for easy identification

### Timetable Grid
- **Sticky Headers**: Batch names, periods, and sub-slots stay visible when scrolling
- **Sticky Columns**: Day and Room names stay visible when scrolling right
- **Class Cells**: Show subject (section): teacher format
- **Red Clash Counts**: Shows `[N]` if clash report loaded
- **Striped Empty Cells**: Visual indicator of available time slots

## Features

### ✅ What Works
- ✓ Parse Excel files with custom format
- ✓ Display timetable as interactive grid
- ✓ Color-coded batch identification
- ✓ Sticky headers and columns for easy navigation
- ✓ Filter by day and batch
- ✓ Overlay clash counts from second Excel file
- ✓ Responsive design on mobile/tablet
- ✓ All processing in browser (no server needed)

### 🔍 What to Check If Nothing Appears

1. **Check Console**: Press F12, go to Console tab, look for error messages
2. **Check File Format**: Make sure your Excel sheet is named "Combined TT"
3. **Generate Sample**: Use the "Generate Sample Timetable" button to test with known-good data
4. **Read DEBUGGING.md**: Comprehensive troubleshooting guide included

## Excel File Format Details

### Required Sheet Name
```
"Combined TT"
```

### Required Row Structure (Example)
```
Row 1: FAST Spring 2026 Timetable [Title row - ignored]
Row 2: [blank], [blank], BCS-2025, BCS-2025, BCS-2025, BCS-2024, BCS-2024, BCS-2024, ...
Row 3: [blank], [blank], 08:30-10:00, 08:30-10:00, 08:30-10:00, 10:00-11:30, 10:00-11:30, 10:00-11:30, ...
Row 4: [blank], [blank], 10, 20, 30, 10, 20, 30, ...
Row 5: Mon, F-201, PPIT (BCS-6F): Waqas M, [blank], [blank], OOP (BCS-4F): Aftab, [blank], [blank], ...
Row 6: [blank], F-202, Database (BCS-4C): Ali, [blank], [blank], [blank], [blank], [blank], ...
...
Row 10: Tue, F-201, ...
```

### Key Points
- Column A: Day name (only first row of each day)
- Column B: Room name (each row)
- Columns C+: Class entries (only in first sub-slot of each period)
- Class format: `"Subject (Code): Teacher"`
- Each period has 3 columns (10, 20, 30) but data is only in column "10"

### For Clash Report
Same format but with clash counts:
```
PPIT (BCS-6F): Waqas M [3]  (means 3 students have scheduling conflict)
```

## Keyboard Shortcuts

| Action | How |
|--------|-----|
| Select All Days | Click "Select All" in Day Filter |
| Deselect All Days | Click "Deselect All" in Day Filter |
| Select All Batches | Click "Select All" in Batch Filter |
| Deselect All Batches | Click "Deselect All" in Batch Filter |
| See Full Class Name | Hover over truncated text in grid |

## Batch Colors

Each batch is color-coded for easy identification:

| Batch | Color | Usage |
|-------|-------|-------|
| BCS-2025 | 🔵 Cyan | CS 2025 Batch |
| BCS-2024 | 🌸 Pink | CS 2024 Batch |
| BCS-2023 | 🟠 Orange | CS 2023 Batch |
| BCS-2022 | 🌊 Teal | CS 2022 Batch |
| BCS-2021 | 🟣 Purple | CS 2021 Batch |
| BSE-2025 | 🟢 Green | SE 2025 Batch |
| BSE-2024 | 🟡 Lime | SE 2024 Batch |
| BSE-2023 | 🔶 Yellow | SE 2023 Batch |
| BSE-2022 | 🟤 Amber | SE 2022 Batch |

## Troubleshooting

### "No timetable data found" Error
- Check that sheet name is exactly "Combined TT"
- Verify file has at least 5 rows
- Use the sample file generator to test

### Grid is Empty After Upload
- Check browser console (F12) for errors
- Verify at least one day and batch is selected in filters
- Try clicking "Select All" buttons

### Classes Not Appearing
- Check that class data starts from Row 5
- Verify class format: "Subject (Code): Teacher"
- Use sample file to compare format

### Clash Counts Not Showing
- Load timetable first, then clash report
- Verify clash report file also named "Combined TT"
- Clash counts must be `[N]` format at end of class string

## Need Help?

1. **Generate Sample File**: Click the generate buttons for working examples
2. **Read DEBUGGING.md**: Detailed troubleshooting guide
3. **Check Console**: Browser F12 console shows parsing logs
4. **Compare Formats**: Compare your file to generated sample

## File Size Limits

- Should work with files up to ~10MB
- If parsing is very slow, your file might be too large or have unexpected format

## Browser Support

Works in:
- ✓ Chrome/Edge (latest)
- ✓ Firefox (latest)
- ✓ Safari (latest)

Requires JavaScript enabled.

---

**Happy scheduling! 📅**
