# FAST Timetable & Clash Detector - Project Instructions

## Project Overview
This is a React.js single-page web application for parsing and visualizing university timetables with optional clash detection overlay. It uses an Excel-based file format for both timetable and clash report data.

## Development Guidelines

### Architecture
- **React Hooks**: Functional components with useState, useEffect
- **SheetJS**: For Excel file parsing in the browser
- **Tailwind CSS**: All styling, no CSS modules
- **No Backend**: All processing happens client-side

### Key Components
- **App.jsx**: Main component with state management and file uploads
- **TimetableGrid.jsx**: Renders the grid with sticky headers/columns
- **parseUtils.js**: Excel parsing utilities

### File Format
The Excel files must follow a specific format:
- Sheet name: "Combined TT"
- Row 2: Batch headers (BCS-2025, BCS-2024, etc.)
- Row 3: Period times
- Row 4: Sub-slot markers (10, 20, 30, 40, 50, 60)
- Row 5+: Data with Day | Room | Classes

### Color Scheme
Each batch has a unique color for visual identification:
- BCS-2025: Cyan
- BCS-2024: Pink
- BCS-2023: Orange
- BCS-2022: Teal
- BCS-2021: Purple
- BSE-2025: Green
- BSE-2024: Lime
- BSE-2023: Yellow
- BSE-2022: Amber

### Features to Maintain
1. Sticky headers (batch names, periods, sub-slots)
2. Sticky left columns (day, room)
3. Horizontal scrolling
4. Day and batch filtering
5. Clash count display as [N] in red
6. Tooltips for truncated text
7. Striped pattern for empty cells

### State Management
- `timetableData`: Parsed timetable structure
- `clashMap`: Clash count mapping
- `mergedData`: Combined data
- `selectedDays`: Filter state
- `selectedBatches`: Filter state

### Performance Considerations
- Parsing happens on file upload (browser-side)
- Grid rendering is optimized with memoization
- No unnecessary re-renders due to proper dependency tracking

### Browser Compatibility
Requires:
- ES6+ JavaScript support
- CSS Grid and Flexbox
- File API for uploads
- Works in all modern browsers (Chrome, Firefox, Safari, Edge)

## Development Workflow

1. **Start Dev Server**:
   ```bash
   npm run dev
   ```

2. **Make Changes**:
   - Edit components in `/src`
   - Changes auto-reload with Vite

3. **Test**:
   - Upload test Excel files
   - Verify parsing and rendering
   - Check filters and interactions

4. **Build for Production**:
   ```bash
   npm run build
   ```

5. **Preview Production Build**:
   ```bash
   npm run preview
   ```

## Common Tasks

### Add a New Batch Color
Edit `BATCH_COLORS` in `parseUtils.js`:
```js
const BATCH_COLORS = {
  'NEWBATCH': { bg: '#...', text: '#...', header: '#...' },
  // ... existing batches
};
```

### Modify Grid Column Width
Edit `TimetableGrid.jsx`, change the inline styles:
```js
width: '30px',  // Column width
height: '40px', // Row height
```

### Add New Filter Type
In `App.jsx`, create state and components similar to day/batch filters.

## Troubleshooting

### Files Not Parsing
- Verify sheet name is "Combined TT"
- Check Excel format matches specification
- Look at console for error messages

### Grid Not Showing
- Ensure timetable file is parsed successfully
- Check that filters include at least one day and batch
- Verify data structure in component props

### Styling Issues
- Ensure Tailwind CSS is properly configured
- Check that PostCSS config includes autoprefixer
- Clear cache: `rm -rf node_modules/.cache`

## Testing Recommendations

1. Test with sample Excel files covering all scenarios
2. Verify sticky headers scroll correctly
3. Test all filter combinations
4. Check clash count display format
5. Test on different screen sizes
6. Verify tooltips appear on hover

## Deployment

The built app can be deployed to any static host:
- Vercel
- Netlify
- GitHub Pages
- Any static web server

Just upload the contents of the `dist/` folder after building.
