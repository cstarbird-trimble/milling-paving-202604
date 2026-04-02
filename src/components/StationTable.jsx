import { useState, useEffect } from 'react';

const FIXED_START = '1 + 600.00';
const FIXED_END = '1 + 620.00';

function randomCurrent() {
  return (Math.random() * 1.5 + 1.0).toFixed(3);
}

// ── Icons ────────────────────────────────────────────────────────────────────

const SlopeIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 14 14"
    fill="none"
    className="text-[#171C1E] opacity-40 flex-shrink-0"
  >
    <path d="M1 13L13 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M1 9L9 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path
      d="M10.5 12.5H13V10"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const UndoIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 0 1 0 12h-3" />
  </svg>
);

const PlusIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

// ── Cell ─────────────────────────────────────────────────────────────────────

function Cell({ value, onChange, onBlur, onKeyDown, readOnly, highlighted, showIcon, locked, compact }) {
  return (
    <div
      className={[
        `flex items-center gap-1.5 px-2 py-1.5 ${compact ? 'w-[80px]' : 'w-[118px]'} transition-all duration-150`,
        locked
          ? 'border-0 bg-transparent'
          : [
              'rounded-md border',
              highlighted
                ? 'border-[3px] border-[#368FC7] bg-[#368FC7]/5 shadow-sm shadow-[#368FC7]/20'
                : readOnly
                ? 'border-[#A8A29E] bg-gray-50'
                : 'border-[#A8A29E] bg-white hover:border-[#8a847f]',
            ].join(' '),
      ].join(' ')}
    >
      {showIcon && <SlopeIcon />}
      <input
        className={[
          'flex-1 min-w-0 text-sm outline-none bg-transparent',
          readOnly || locked ? 'text-[#171C1E] cursor-default select-none' : 'text-[#171C1E]',
        ].join(' ')}
        value={value ?? ''}
        readOnly={readOnly || locked}
        onChange={e => onChange?.(e.target.value)}
        onBlur={e => onBlur?.(e.target.value)}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}

// ── DesiredCell ───────────────────────────────────────────────────────────────
// Manages its own draft so onChange doesn't pollute the undo history.
// Only commits on blur when the value has actually changed.

function DesiredCell({ value, onCommit }) {
  const [draft, setDraft] = useState(value ?? '');

  useEffect(() => {
    setDraft(value ?? '');
  }, [value]);

  return (
    <Cell
      value={draft}
      readOnly={false}
      highlighted={false}
      showIcon={false}
      compact
      onChange={setDraft}
      onBlur={v => {
        if (v !== (value ?? '')) onCommit(v);
      }}
    />
  );
}

// ── StationTable ──────────────────────────────────────────────────────────────

export default function StationTable() {
  const [rows, setRows] = useState([
    { id: 1, start: FIXED_START, end: FIXED_END, current: '0.009', desired: '' },
  ]);

  // Index of the row whose End is the open junction (linked with next row's Start).
  // null when no junction is pending.
  const [junctionIdx, setJunctionIdx] = useState(null);

  // Value being typed into the junction input pair (shared by both linked boxes).
  const [pendingVal, setPendingVal] = useState('');

  // Full-state snapshots for undo. Each entry = { rows, junctionIdx }.
  const [history, setHistory] = useState([]);

  // Save the current state to history before any mutating action.
  function snapshot() {
    setHistory(h => [
      ...h,
      { rows: rows.map(r => ({ ...r })), junctionIdx },
    ]);
  }

  // ── Actions ──────────────────────────────────────────────────────────────

  function handleAdd() {
    snapshot();
    const lastIdx = rows.length - 1;
    setRows(prev => [
      ...prev.slice(0, lastIdx),
      { ...prev[lastIdx], end: '', current: '' },
      { id: Date.now(), start: '', end: FIXED_END, current: '', desired: '' },
    ]);
    setJunctionIdx(lastIdx);
    setPendingVal('');
  }

  function handleUndo() {
    if (!history.length) return;
    const last = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setRows(last.rows);
    setJunctionIdx(last.junctionIdx);
    setPendingVal('');
  }

  // Called when the user commits a value into either junction input box.
  function handleJunctionCommit(val) {
    if (!val?.trim() || junctionIdx === null) return;
    snapshot();
    setRows(prev =>
      prev.map((r, i) => {
        if (i === junctionIdx) return { ...r, end: val, current: randomCurrent() };
        if (i === junctionIdx + 1) return { ...r, start: val, current: randomCurrent() };
        return r;
      })
    );
    setJunctionIdx(null);
    setPendingVal('');
  }

  function handleDesiredCommit(rowId, val) {
    snapshot();
    setRows(prev => prev.map(r => (r.id === rowId ? { ...r, desired: val } : r)));
  }

  // ── Render ────────────────────────────────────────────────────────────────

  const lastIdx = rows.length - 1;

  const enterToCommit = e => {
    if (e.key === 'Enter') handleJunctionCommit(pendingVal);
  };

  return (
    <div className="bg-white rounded-2xl shadow border border-[#A8A29E]/40 p-6 inline-block">
      {/* ── Toolbar ───────────────────────────────────────────────────────── */}
      <div className="flex justify-end gap-2 mb-6">
        <button
          onClick={handleUndo}
          disabled={!history.length}
          title="Undo"
          className="flex items-center justify-center w-9 h-9 rounded-lg border bg-white shadow-sm transition-colors
            border-[#171C1E] text-[#171C1E]
            hover:bg-gray-50
            disabled:border-[#A8A29E] disabled:text-[#A8A29E] disabled:cursor-not-allowed"
        >
          <UndoIcon />
        </button>
        <button
          onClick={handleAdd}
          disabled={junctionIdx !== null}
          title="Add row"
          className="flex items-center justify-center w-9 h-9 rounded-lg border bg-white shadow-sm transition-colors
            border-[#171C1E] text-[#171C1E]
            hover:bg-gray-50
            disabled:border-[#A8A29E] disabled:text-[#A8A29E] disabled:cursor-not-allowed"
        >
          <PlusIcon />
        </button>
      </div>

      {/* ── Section headers ───────────────────────────────────────────────── */}
      <div className="flex gap-6 mb-1">
        <div className="w-[248px] text-center text-sm font-semibold text-[#171C1E] border-b-2 border-[#171C1E] pb-1">
          Stations
        </div>
        <div className="w-[172px] text-center text-sm font-semibold text-[#171C1E] border-b-2 border-[#171C1E] pb-1">
          Cross-slope (%)
        </div>
      </div>

      {/* ── Column headers ────────────────────────────────────────────────── */}
      <div className="flex gap-6 mb-2 mt-1">
        <div className="flex gap-3">
          {['Start', 'End'].map(h => (
            <div key={h} className="w-[118px] text-sm font-medium text-[#171C1E]">
              {h}
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          {['Current', 'Desired'].map(h => (
            <div key={h} className="w-[80px] text-sm font-medium text-[#171C1E]">
              {h}
            </div>
          ))}
        </div>
      </div>

      {/* ── Data rows ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-2">
        {rows.map((row, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === lastIdx;
          const isJEnd = junctionIdx !== null && idx === junctionIdx;
          const isJStart = junctionIdx !== null && idx === junctionIdx + 1;

          return (
            <div key={row.id} className="flex gap-6">
              {/* Stations */}
              <div className="flex gap-3">
                <Cell
                  value={isJStart ? pendingVal : row.start}
                  readOnly={isFirst}
                  locked={isFirst}
                  highlighted={isJStart}
                  showIcon
                  onChange={isJStart ? setPendingVal : undefined}
                  onBlur={isJStart ? handleJunctionCommit : undefined}
                  onKeyDown={isJStart ? enterToCommit : undefined}
                />
                <Cell
                  value={isJEnd ? pendingVal : row.end}
                  readOnly={isLast}
                  locked={isLast}
                  highlighted={isJEnd}
                  showIcon
                  onChange={isJEnd ? setPendingVal : undefined}
                  onBlur={isJEnd ? handleJunctionCommit : undefined}
                  onKeyDown={isJEnd ? enterToCommit : undefined}
                />
              </div>

              {/* Cross-slope */}
              <div className="flex gap-3">
                <Cell value={row.current} readOnly showIcon={false} compact />
                <DesiredCell
                  value={row.desired}
                  onCommit={val => handleDesiredCommit(row.id, val)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
