import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import TimetableGrid from './TimetableGrid';
import { parseTimetable, parseClashReport, mergeClashes, BATCH_COLORS } from './parseUtils';
import { generateSampleTimetable, generateSampleClashReport } from './generateSampleTimetable';

export default function App() {
  const [timetableData, setTimetableData] = useState(null);
  const [clashMap, setClashMap] = useState(null);
  const [mergedData, setMergedData] = useState(null);
  const [error, setError] = useState(null);
  const [selectedDays, setSelectedDays] = useState([]);
  const [selectedBatches, setSelectedBatches] = useState([]);

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  // Initialize filters when timetable is loaded
  useEffect(() => {
    if (timetableData) {
      const daysInData = timetableData.days.map(d => d.day);
      setSelectedDays(daysInData);
      setSelectedBatches(timetableData.batches);
    }
  }, [timetableData]);

  // Merge clash data when either timetable or clash report changes
  useEffect(() => {
    if (timetableData) {
      const merged = mergeClashes(timetableData, clashMap);
      console.log('Merged timetable with clash data');
      
      // Count total clashes
      let totalClashes = 0;
      merged.days.forEach(day => {
        day.rooms.forEach(room => {
          Object.values(room.slots).forEach(slot => {
            if (slot.clashCount !== null && slot.clashCount > 0) {
              totalClashes++;
            }
          });
        });
      });
      console.log('Total classes with clashes:', totalClashes);
      
      setMergedData(merged);
    }
  }, [timetableData, clashMap]);

  const handleTimetableUpload = async (e) => {
    setError(null);
    try {
      const file = e.target.files?.[0];
      if (!file) return;

      console.log('Uploading file:', file.name, 'Size:', file.size);
      const arrayBuffer = await file.arrayBuffer();
      console.log('File read, parsing...');
      
      const parsed = parseTimetable(arrayBuffer);
      
      console.log('Timetable parsed successfully:', parsed);
      
      // Store for debugging
      window.__timetableData = parsed;
      
      setTimetableData(parsed);
      setClashMap(null); // Reset clash map
    } catch (err) {
      console.error('Parse error:', err);
      setError(`Failed to parse timetable: ${err.message}`);
    }
  };

  const handleClashUpload = async (e) => {
    setError(null);
    try {
      const file = e.target.files?.[0];
      if (!file || !timetableData) return;

      console.log('Uploading clash report:', file.name);
      const arrayBuffer = await file.arrayBuffer();
      console.log('Clash file read, parsing...');
      
      const parsed = parseClashReport(arrayBuffer, timetableData);
      
      console.log('Clash report parsed:', parsed.size, 'entries');
      setClashMap(parsed);
    } catch (err) {
      console.error('Clash parse error:', err);
      setError(`Failed to parse clash report: ${err.message}`);
    }
  };

  const toggleDay = (day) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const toggleBatch = (batch) => {
    setSelectedBatches(prev =>
      prev.includes(batch) ? prev.filter(b => b !== batch) : [...prev, batch]
    );
  };

  const selectAllDays = () => setSelectedDays([...DAYS]);
  const deselectAllDays = () => setSelectedDays([]);
  const selectAllBatches = () => setSelectedBatches([...(timetableData?.batches || [])]);
  const deselectAllBatches = () => setSelectedBatches([]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-white">📚 FAST School of Computing – Timetable Viewer</h1>
          <p className="text-blue-100 mt-1">Upload Excel files to view timetables and detect scheduling conflicts</p>
        </div>
      </header>

        {/* Upload Section */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white shadow-md rounded-lg p-6 mb-6 border-l-4 border-blue-600">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            📤 Upload Files
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex items-center gap-3 p-4 border-2 border-dashed border-blue-300 rounded-lg cursor-pointer hover:border-blue-600 hover:bg-blue-50 transition">
              <div>
                <input
                  type="file"
                  accept=".xlsx"
                  onChange={handleTimetableUpload}
                  className="hidden"
                />
                <div className="text-2xl">📋</div>
              </div>
              <div>
                <div className="text-blue-600 font-semibold">Timetable</div>
                <div className="text-sm text-gray-600">Upload .xlsx file</div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-green-600 hover:bg-green-50 transition disabled:opacity-50 disabled:cursor-not-allowed" style={{ opacity: timetableData ? 1 : 0.5 }}>
              <div>
                <input
                  type="file"
                  accept=".xlsx"
                  onChange={handleClashUpload}
                  disabled={!timetableData}
                  className="hidden"
                />
                <div className="text-2xl">📊</div>
              </div>
              <div>
                <div className={timetableData ? 'text-green-600 font-semibold' : 'text-gray-400 font-semibold'}>
                  Clash Report
                </div>
                <div className="text-sm text-gray-600">Optional</div>
              </div>
            </label>
          </div>

          {/* Quick test buttons */}
          <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
            <p className="text-sm text-gray-700 font-semibold mb-2">🧪 Quick Test:</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={generateSampleTimetable}
                className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition"
              >
                Generate Sample Timetable
              </button>
              <button
                onClick={generateSampleClashReport}
                className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition"
              >
                Generate Sample Clash Report
              </button>
            </div>
          </div>

          {timetableData && (
            <div className="mt-4 text-sm text-green-700 bg-green-50 p-3 rounded border border-green-200 flex items-center gap-2">
              <span>✓</span>
              <span><strong>Timetable loaded:</strong> {timetableData.days.length} days, {timetableData.batches.length} batches</span>
            </div>
          )}

          {clashMap && (
            <div className="mt-2 text-sm text-blue-700 bg-blue-50 p-3 rounded border border-blue-200 flex items-center gap-2">
              <span>✓</span>
              <span><strong>Clash report loaded:</strong> {clashMap.size} entries</span>
              {clashMap.size > 0 && mergedData && (() => {
                // Count how many cells actually have clash counts
                let clashCount = 0;
                mergedData.days.forEach(day => {
                  day.rooms.forEach(room => {
                    Object.values(room.slots).forEach(slot => {
                      if (slot.clashCount !== null && slot.clashCount > 0) clashCount++;
                    });
                  });
                });
                
                if (clashCount === 0) {
                  return <div className="text-xs text-amber-600 mt-2">⚠️ No matching clashes found. The timetable and clash report may be for different semester/batch combinations. Check console for details.</div>;
                }
                return null;
              })()}
            </div>
          )}

          {error && (
            <div className="mt-2 text-sm text-red-700 bg-red-50 p-3 rounded border border-red-200 flex items-center gap-2">
              <span>✗</span>
              <span><strong>Error:</strong> {error}</span>
            </div>
          )}
        </div>

        {/* Filters */}
        {timetableData && (
          <div className="bg-white shadow-md rounded-lg p-6 mb-6 border-l-4 border-purple-600">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              🔍 Filters
            </h2>

            {/* Day Filter */}
            <div className="mb-6 p-4 bg-gray-50 rounded">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-800">Filter by Day</h3>
                <div className="flex gap-2">
                  <button
                    onClick={selectAllDays}
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition"
                  >
                    Select All
                  </button>
                  <button
                    onClick={deselectAllDays}
                    className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 transition"
                  >
                    Deselect All
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {DAYS.map(day => (
                  <label key={day} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedDays.includes(day)}
                      onChange={() => toggleDay(day)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-gray-700 font-medium">{day}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Batch Filter */}
            <div className="p-4 bg-gray-50 rounded">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-800">Filter by Batch</h3>
                <div className="flex gap-2">
                  <button
                    onClick={selectAllBatches}
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition"
                  >
                    Select All
                  </button>
                  <button
                    onClick={deselectAllBatches}
                    className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 transition"
                  >
                    Deselect All
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {timetableData.batches.map(batch => (
                  <label key={batch} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedBatches.includes(batch)}
                      onChange={() => toggleBatch(batch)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span
                      className="px-2 py-1 rounded text-xs font-bold text-white"
                      style={{ backgroundColor: BATCH_COLORS[batch]?.header }}
                    >
                      {batch}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Legend */}
        {timetableData && (
          <div className="bg-white shadow-md rounded-lg p-6 mb-6 border-l-4 border-green-600">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              🎨 Batch Color Legend
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {timetableData.batches.map(batch => (
                <div key={batch} className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 transition">
                  <div
                    className="w-8 h-8 rounded border-2 border-gray-200 shadow-sm"
                    style={{ backgroundColor: BATCH_COLORS[batch]?.header }}
                  />
                  <span className="text-gray-700 font-medium text-sm">{batch}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Timetable Grid */}
      {mergedData && (
        <div className="max-w-full px-4 py-6 bg-gradient-to-b from-gray-50 to-white">
          <div className="bg-white shadow-xl rounded-lg overflow-hidden border border-gray-200">
            <div className="p-4 bg-blue-50 border-b border-blue-200">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                📅 Timetable Schedule
              </h2>
              <p className="text-sm text-gray-600 mt-1">Scroll horizontally to see all batches • Hover over classes for full details</p>
            </div>
            <TimetableGrid
              data={mergedData}
              filters={{
                selectedDays,
                selectedBatches
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
