import React, { useMemo } from 'react';
import { BATCH_COLORS } from './parseUtils';

const TimetableGrid = ({ data, filters }) => {
  const { days, batches, periods, columnMap, batchStartCol, batchEndCol } = data;
  const { selectedDays, selectedBatches } = filters;

  // Filter visible columns based on selected batches
  const visibleColumns = useMemo(() => {
    const cols = [];
    for (let col = batchStartCol; col <= batchEndCol; col++) {
      const batch = columnMap[col]?.batch;
      if (batch && selectedBatches.includes(batch)) {
        cols.push(col);
      }
    }
    return cols;
  }, [columnMap, batchStartCol, batchEndCol, selectedBatches]);

  // Filter visible days
  const visibleDays = useMemo(() => {
    return days.filter(d => selectedDays.includes(d.day));
  }, [days, selectedDays]);

  // Get unique batches and periods for the header rows
  const visibleBatchesOrdered = useMemo(() => {
    const seen = new Set();
    const result = [];
    visibleColumns.forEach(col => {
      const batch = columnMap[col]?.batch;
      if (batch && !seen.has(batch)) {
        seen.add(batch);
        result.push(batch);
      }
    });
    return result;
  }, [visibleColumns, columnMap]);

  const visiblePeriodsOrdered = useMemo(() => {
    const batchPeriodMap = new Map();
    visibleColumns.forEach(col => {
      const { batch, period } = columnMap[col];
      if (!batchPeriodMap.has(batch)) {
        batchPeriodMap.set(batch, new Set());
      }
      batchPeriodMap.get(batch).add(period);
    });

    const result = {};
    visibleBatchesOrdered.forEach(batch => {
      result[batch] = Array.from(batchPeriodMap.get(batch) || new Set()).sort();
    });
    return result;
  }, [visibleColumns, columnMap, visibleBatchesOrdered]);

  if (visibleDays.length === 0 || visibleColumns.length === 0) {
    return <div className="p-4 text-gray-600">No data to display. Please check your filters.</div>;
  }

  return (
    <div className="overflow-x-auto bg-white shadow-lg rounded border border-gray-200">
      <table className="border-collapse text-xs" style={{ fontSize: '11px' }}>
        <thead>
          {/* Batch Headers */}
          <tr>
            <th
              colSpan="2"
              className="sticky left-0 top-0 z-50 bg-white border border-gray-200"
              style={{ width: '130px', height: '32px' }}
            />
            {visibleBatchesOrdered.map(batch => {
              const batchCols = visibleColumns.filter(col => columnMap[col]?.batch === batch);
              return (
                <th
                  key={`batch-${batch}`}
                  colSpan={batchCols.length}
                  className="border border-gray-200 font-bold text-white text-center"
                  style={{
                    backgroundColor: BATCH_COLORS[batch]?.header,
                    minWidth: `${batchCols.length * 220}px`,
                    height: '32px',
                    padding: '8px 4px'
                  }}
                >
                  {batch}
                </th>
              );
            })}
          </tr>

          {/* Period Headers */}
          <tr>
            <th
              colSpan="2"
              className="sticky left-0 z-50 bg-white border border-gray-200"
              style={{ width: '130px', height: '28px', top: '32px' }}
            />
            {visibleColumns.map(col => {
              const { batch, period } = columnMap[col];
              const isFirstOfBatch = visibleColumns.filter(c => columnMap[c]?.batch === batch)[0] === col;

              if (isFirstOfBatch) {
                const batchCols = visibleColumns.filter(c => columnMap[c]?.batch === batch);
                return (
                  <th
                    key={`period-${col}`}
                    colSpan={batchCols.length}
                    className="border border-gray-200 text-center font-semibold"
                    style={{
                      backgroundColor: BATCH_COLORS[batch]?.bg,
                      color: BATCH_COLORS[batch]?.text,
                      minWidth: `${batchCols.length * 220}px`,
                      height: '28px',
                      padding: '4px 8px',
                      fontSize: '12px'
                    }}
                  >
                    {period}
                  </th>
                );
              }
              return null;
            })}
          </tr>

          {/* Sub-slot Markers */}
          <tr>
            <th
              colSpan="2"
              className="sticky left-0 z-50 bg-white border border-gray-200"
              style={{ width: '130px', height: '24px', top: '60px' }}
            />
            {visibleColumns.map(col => {
              const { batch, slot } = columnMap[col];
              return (
                <th
                  key={`slot-${col}`}
                  className="border border-gray-200 text-center text-gray-600"
                  style={{
                    backgroundColor: BATCH_COLORS[batch]?.bg,
                    minWidth: '220px',
                    height: '24px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    fontWeight: 'bold'
                  }}
                >
                  {slot}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {visibleDays.flatMap(day =>
            day.rooms.flatMap(room => (
              <tr key={`${day.day}-${room.room}`}>
                {/* Day Column */}
                <td
                  className="sticky left-0 z-40 bg-white border border-gray-200 font-semibold text-center"
                  style={{
                    width: '60px',
                    minHeight: '50px',
                    padding: '8px 4px',
                    verticalAlign: 'top',
                    fontSize: '12px'
                  }}
                >
                  {day.day}
                </td>

                {/* Room Column */}
                <td
                  className="sticky z-40 bg-white border border-gray-200 text-center"
                  style={{
                    left: '60px',
                    width: '70px',
                    minHeight: '50px',
                    padding: '8px 4px',
                    fontSize: '12px',
                    verticalAlign: 'top',
                    fontWeight: '600'
                  }}
                >
                  {room.room}
                </td>

                {/* Class Cells */}
                {visibleColumns.map(col => {
                  const classEntry = room.slots[col];
                  const batch = columnMap[col]?.batch;
                  const bgColor = BATCH_COLORS[batch]?.bg;
                  const textColor = BATCH_COLORS[batch]?.text;

                  if (classEntry) {
                    const displayText = classEntry.text;
                    const clashCount = classEntry.clashCount;
                    const hasClash = clashCount !== null && clashCount > 0;

                    return (
                      <td
                        key={`${day.day}-${room.room}-${col}`}
                        className="border border-gray-200"
                        style={{
                          backgroundColor: bgColor,
                          color: textColor,
                          minWidth: '220px',
                          padding: '6px 8px',
                          fontSize: '12px',
                          verticalAlign: 'top',
                          wordWrap: 'break-word',
                          whiteSpace: 'normal'
                        }}
                        title={`${displayText}${hasClash ? ` [${clashCount} students]` : ''}`}
                      >
                        <div className="text-sm font-semibold">
                          {displayText}
                          {hasClash && (
                            <span className="ml-2 font-bold text-red-600 text-base">
                              [{clashCount}]
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  }

                  // Empty cell with striped pattern
                  return (
                    <td
                      key={`${day.day}-${room.room}-${col}`}
                      className="border border-gray-200"
                      style={{
                        backgroundColor: bgColor,
                        backgroundImage: `repeating-linear-gradient(
                          45deg,
                          transparent,
                          transparent 8px,
                          rgba(255, 255, 255, 0.4) 8px,
                          rgba(255, 255, 255, 0.4) 16px
                        )`,
                        minWidth: '220px',
                        height: '40px'
                      }}
                    />
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TimetableGrid;
