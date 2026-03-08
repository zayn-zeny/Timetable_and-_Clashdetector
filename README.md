# FAST School of Computing – Timetable & Clash Detector

A React.js single-page web application for parsing, visualizing, and managing university timetables with clash detection.

## Features

✅ **Excel Timetable Parsing** - Upload and render university timetable Excel files as interactive Gantt-style grids
✅ **Clash Report Overlay** - Optionally upload a clash report to annotate classes with conflict counts
✅ **Color-Coded Batches** - Each batch (BCS-2025, BCS-2024, etc.) is displayed with distinct colors
✅ **Horizontal Scrolling** - Wide grid with sticky headers and columns for easy navigation
✅ **Filtering** - Filter by day (Mon-Fri) and batch
✅ **Responsive Design** - Built with Tailwind CSS for clean, modern UI
✅ **Browser-Only** - No backend required; all processing happens in the browser using SheetJS

## Tech Stack

- **React** 18.2.0 - UI framework
- **Vite** 5.1.0 - Build tool
- **SheetJS (xlsx)** 0.18.5 - Excel file parsing
- **Tailwind CSS** 3.4.1 - Styling

## Getting Started

### Installation

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Excel File Structure

### Timetable Format

The timetable Excel file should have a sheet named **"Combined TT"** with the following structure:

| Row | Content |
|-----|---------|
| 1 | Title row (ignored) |
| 2 | Batch headers: `BCS-2025`, `BCS-2024`, `BCS-2023`, `BCS-2022`, `BCS-2021`, `BSE-2025`, `BSE-2024`, `BSE-2023`, `BSE-2022` — each spanning 3 columns starting at column E |
| 3 | Period time labels: `08:30-10:00`, `10:00-11:30`, `11:30-13:00`, etc. — one per batch group |
| 4 | Sub-slot markers: `10, 20, 30, 40, 50, 60` |
| 5+ | Data rows: Column A = Day (Mon-Fri), Column B = Room name, Columns C+ = class entries |

**Class Entry Format:**
```
"Subject Name (Section Code): Teacher Name"
Example: "PPIT (BCS-6F): Waqas M"
```

### Clash Report Format

Same structure as timetable but cells may contain clash count information:
```
"Subject Name (Section Code): Teacher Name [N]"
Example: "PPIT (BCS-6F): Waqas M [6]"
```

The `[N]` indicates N students have a scheduling conflict.

## UI Features

### Main Display
- **Header**: Shows application title and upload controls
- **Filters**: Day and batch selection tabs
- **Legend**: Color mapping for each batch
- **Timetable Grid**: Main display with sticky headers and columns

### Timetable Grid

- **Left Columns** (sticky): Day and Room names
- **Header Rows** (sticky top):
  - Batch names with color-coded background
  - Period time labels
  - Sub-slot markers (10, 20, 30, 40, 50, 60)
- **Data Cells**:
  - Show class information truncated with ellipsis
  - Hover to see full text in tooltip
  - Red `[N]` indicator for clash counts when loaded
  - Empty cells show striped pattern
- **Colors**: Each batch has a unique color scheme for easy identification

## Batch Color Scheme

| Batch | Color | Usage |
|-------|-------|-------|
| BCS-2025 | Cyan | Computer Science 2025 |
| BCS-2024 | Pink | Computer Science 2024 |
| BCS-2023 | Orange | Computer Science 2023 |
| BCS-2022 | Teal | Computer Science 2022 |
| BCS-2021 | Purple | Computer Science 2021 |
| BSE-2025 | Green | Software Engineering 2025 |
| BSE-2024 | Lime | Software Engineering 2024 |
| BSE-2023 | Yellow | Software Engineering 2023 |
| BSE-2022 | Amber | Software Engineering 2022 |

## File Structure

```
.
├── index.html              # Entry HTML file
├── package.json            # Project dependencies
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── postcss.config.js       # PostCSS configuration
└── src/
    ├── main.jsx            # React entry point
    ├── index.css           # Global styles
    ├── App.jsx             # Main application component
    ├── TimetableGrid.jsx    # Timetable grid display component
    └── parseUtils.js       # Excel parsing utilities
```

## How to Use

1. **Upload Timetable**: Click "Upload Timetable (.xlsx)" and select your timetable Excel file
2. **View Grid**: The timetable will immediately render in the grid below
3. **Upload Clash Report** (Optional): Click "Upload Clash Report (.xlsx)" to overlay clash counts
4. **Filter**: Use the checkboxes to show/hide specific days and batches
5. **Navigate**: Scroll horizontally to see all batches, vertically to see all days/rooms
6. **Hover**: Hover over truncated class names to see the full text in a tooltip

## Keyboard Shortcuts

- **Select All Days**: Click "Select All" button in the Day Filter section
- **Deselect All Days**: Click "Deselect All" button in the Day Filter section
- **Select All Batches**: Click "Select All" button in the Batch Filter section
- **Deselect All Batches**: Click "Deselect All" button in the Batch Filter section

## Troubleshooting

### File Upload Fails
- Ensure the Excel file has a sheet named "Combined TT"
- Check that the file follows the required format
- Excel files should be in `.xlsx` format

### Classes Not Appearing
- Verify the timetable format matches the specification
- Check row numbers (should start from row 5 for data)
- Ensure column E onwards contains batch headers

### Clash Counts Not Showing
- Upload the clash report after the timetable
- Ensure clash report follows the same format as timetable
- Clash counts must be in `[N]` format in the cells

## Development

### Component Architecture

- **App.jsx**: Main component managing state, file uploads, and filters
- **TimetableGrid.jsx**: Renders the timetable grid with sticky elements
- **parseUtils.js**: Contains parsing logic for Excel files

### State Management

- `timetableData`: Parsed timetable structure
- `clashMap`: Map of clash counts by location
- `mergedData`: Combined timetable + clash data
- `selectedDays`: Currently visible days
- `selectedBatches`: Currently visible batches

## Performance Notes

- Parsing is fast due to SheetJS library
- Rendering handles large grids efficiently
- Filter operations are instant due to React's optimization
- No server calls required; everything is in-browser

## Browser Support

Works in all modern browsers supporting:
- ES6+ JavaScript
- CSS Grid and Flexbox
- File API for uploads

## License

MIT License - Feel free to use and modify as needed.

## Support

For issues or questions, please check:
1. That Excel files follow the required format
2. Browser console for error messages (F12)
3. Ensure JavaScript is enabled

---

**Built with React, Vite, and Tailwind CSS**
