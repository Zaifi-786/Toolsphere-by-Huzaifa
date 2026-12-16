import { useEffect, useState } from 'react';
import { Alert, Button, Field, Input, Panel, Stat, Stats } from '../ui.jsx';
import { DownloadButton, toCsv } from './common.jsx';

const DAY_MS = 86400000;
const parseDate = value => {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};
const addMonths = (date, months) => {
  const index = date.getUTCMonth() + months;
  const year = date.getUTCFullYear() + Math.floor(index / 12);
  const month = (index % 12 + 12) % 12;
  const endOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), endOfMonth)));
};
const plural = (value, label) => `${value} ${label}${value === 1 ? '' : 's'}`;

export function DateDifference() {
  const [startValue, setStartValue] = useState('');
  const [endValue, setEndValue] = useState('');
  const [includeEnd, setIncludeEnd] = useState(false);
  const start = parseDate(startValue);
  const end = parseDate(endValue);
  let result = null;
  if (start && end) {
    const first = start <= end ? start : end;
    const last = start <= end ? end : start;
    const rawDays = Math.round((last - first) / DAY_MS);
    const totalDays = rawDays + (includeEnd ? 1 : 0);
    let years = last.getUTCFullYear() - first.getUTCFullYear();
    let cursor = new Date(Date.UTC(first.getUTCFullYear() + years, first.getUTCMonth(), first.getUTCDate()));
    if (cursor > last) years -= 1;
    cursor = new Date(Date.UTC(first.getUTCFullYear() + years, first.getUTCMonth(), first.getUTCDate()));
    let months = (last.getUTCFullYear() - cursor.getUTCFullYear()) * 12 + last.getUTCMonth() - cursor.getUTCMonth();
    if (last.getUTCDate() < cursor.getUTCDate()) months -= 1;
    cursor = addMonths(cursor, months);
    const days = Math.round((last - cursor) / DAY_MS);
    result = { totalDays, weeks: totalDays / 7, years, months: months % 12, days };
  }

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date">{p => <Input type="date" {...p} value={startValue} onChange={e => setStartValue(e.target.value)} />}</Field>
        <Field label="End date">{p => <Input type="date" {...p} value={endValue} onChange={e => setEndValue(e.target.value)} />}</Field>
      </div>
      <label className="mt-3 flex min-h-10 items-center gap-2.5 text-sm text-ink"><input type="checkbox" checked={includeEnd} onChange={e => setIncludeEnd(e.target.checked)} className="size-4" />Include the end date (adds one day)</label>
      {result && (
        <div className="mt-5">
          <Stats>
            <Stat label="Days" value={result.totalDays.toLocaleString()} />
            <Stat label="Weeks" value={result.weeks.toLocaleString(undefined, { maximumFractionDigits: 2 })} />
            <Stat wide label="Calendar difference" value={`${plural(result.years, 'year')}, ${plural(result.months, 'month')}, ${plural(result.days, 'day')}`} />
          </Stats>
          {start > end && <p className="mt-2 text-sm text-ink3">Dates were reversed; the absolute difference is shown.</p>}
        </div>
      )}
      {result && <div className="mt-4 flex justify-end"><DownloadButton data={toCsv([['Metric', 'Value'], ['Start date', startValue], ['End date', endValue], ['End date included', includeEnd ? 'Yes' : 'No'], ['Days', result.totalDays], ['Weeks', result.weeks], ['Calendar difference', `${result.years} years, ${result.months} months, ${result.days} days`]])} filename="date-difference.csv" /></div>}
    </Panel>
  );
}

const countdownParts = seconds => {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return [days, hours, minutes, seconds % 60];
};

export function Countdown() {
  const [eventName, setEventName] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [active, setActive] = useState(false);
  const [seconds, setSeconds] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!active || !targetValue) return undefined;
    const tick = () => {
      const difference = Math.ceil((new Date(targetValue).getTime() - Date.now()) / 1000);
      if (difference <= 0) {
        setSeconds(0);
        setActive(false);
      } else {
        setSeconds(difference);
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [active, targetValue]);
  const start = () => {
    const target = new Date(targetValue).getTime();
    if (!targetValue || !Number.isFinite(target)) {
      setError('Choose a valid date and time.');
      return;
    }
    if (target <= Date.now()) {
      setError('Choose a time in the future.');
      return;
    }
    setSeconds(Math.ceil((target - Date.now()) / 1000));
    setActive(true);
    setError('');
  };
  const parts = seconds === null ? [null, null, null, null] : countdownParts(seconds);

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Event name (optional)">{p => <Input {...p} value={eventName} onChange={e => setEventName(e.target.value)} placeholder="Launch day" maxLength={60} />}</Field>
        <Field label="Date and time" hint="In your device's time zone.">{p => <Input {...p} type="datetime-local" value={targetValue} onChange={e => { setTargetValue(e.target.value); setActive(false); setSeconds(null); }} />}</Field>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button variant="primary" onClick={start} disabled={active}>Start</Button>
        <Button onClick={() => setActive(false)} disabled={!active}>Pause</Button>
        <Button variant="ghost" onClick={() => { setActive(false); setSeconds(null); setError(''); }}>Reset</Button>
      </div>
      {error && <div className="mt-4"><Alert tone="warn">{error}</Alert></div>}
      {eventName && <p className="mt-4 text-sm font-medium text-ink">{eventName}</p>}
      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3" aria-label="Countdown">
        {['Days', 'Hours', 'Minutes', 'Seconds'].map((label, index) => (
          <div key={label} className="rounded-md border border-line bg-surface px-2 py-4 text-center">
            <div className="text-3xl font-semibold tracking-tight num text-ink sm:text-5xl">{parts[index] === null ? '—' : String(parts[index]).padStart(index === 0 ? 1 : 2, '0')}</div>
            <div className="mt-1 text-xs text-ink3">{label}</div>
          </div>
        ))}
      </div>
      {seconds === 0 && <div className="mt-4"><Alert>Countdown complete.</Alert></div>}
      {seconds !== null && <div className="mt-4 flex justify-end"><DownloadButton data={toCsv([['Metric', 'Value'], ['Event', eventName || 'Unnamed event'], ['Target date and time', targetValue], ['Remaining days', parts[0]], ['Remaining hours', parts[1]], ['Remaining minutes', parts[2]], ['Remaining seconds', parts[3]], ['Total remaining seconds', seconds]])} filename="countdown.csv" /></div>}
    </Panel>
  );
}

const parseDuration = value => {
  const match = value.trim().match(/^(\d+):([0-5]?\d)$/u);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};
const formatDuration = minutes => {
  const sign = minutes < 0 ? '-' : '';
  const absolute = Math.abs(minutes);
  return `${sign}${Math.floor(absolute / 60)}:${String(absolute % 60).padStart(2, '0')}`;
};

export function DurationCalculator() {
  const [rows, setRows] = useState([{ id: 1, operation: 1, value: '' }, { id: 2, operation: 1, value: '' }]);
  const [nextId, setNextId] = useState(3);
  const parsed = rows.map(row => ({ ...row, minutes: row.value.trim() ? parseDuration(row.value) : 0 }));
  const invalid = parsed.some(row => row.minutes === null);
  const total = invalid ? 0 : parsed.reduce((sum, row) => sum + row.minutes * row.operation, 0);
  const updateRow = (id, patch) => setRows(current => current.map(row => row.id === id ? { ...row, ...patch } : row));
  const addRow = () => {
    setRows(current => [...current, { id: nextId, operation: 1, value: '' }]);
    setNextId(value => value + 1);
  };
  const reset = () => setRows([{ id: 1, operation: 1, value: '' }, { id: 2, operation: 1, value: '' }]);

  return (
    <Panel>
      <ul className="space-y-3">
        {rows.map((row, index) => (
          <li key={row.id} className="flex items-start gap-2">
            <div className="w-32 shrink-0">
              <Field label={`Row ${index + 1} operation`} className="[&>label]:sr-only">
                {p => <select {...p} value={row.operation} onChange={e => updateRow(row.id, { operation: Number(e.target.value) })} className="min-h-11 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink">
                  <option value="1">Add</option><option value="-1">Subtract</option>
                </select>}
              </Field>
            </div>
            <div className="flex-1">
              <Field label={`Row ${index + 1} duration`} hint="Use hours:minutes, for example 2:45." className="[&>label]:sr-only">
                {p => <Input {...p} value={row.value} onChange={e => updateRow(row.id, { value: e.target.value })} placeholder="h:mm (e.g. 2:45)" inputMode="numeric" className="num" />}
              </Field>
            </div>
            <Button variant="ghost" disabled={rows.length <= 1} aria-label={`Remove row ${index + 1}`} onClick={() => setRows(current => current.filter(item => item.id !== row.id))}>Remove</Button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2"><Button onClick={addRow}>Add row</Button><Button variant="ghost" onClick={reset}>Reset</Button></div>
      <div className="mt-5" aria-live="polite">
        {invalid
          ? <Alert tone="warn">Enter each duration as hours:minutes, with minutes from 00 to 59.</Alert>
          : <Stats><Stat wide label="Total duration" value={formatDuration(total)} sub={`${total.toLocaleString()} total minutes`} /></Stats>}
      </div>
      {!invalid && <div className="mt-4 flex justify-end"><DownloadButton data={toCsv([['Operation', 'Duration'], ...rows.map(row => [row.operation === 1 ? 'Add' : 'Subtract', row.value]), ['Total duration', formatDuration(total)], ['Total minutes', total]])} filename="duration-calculation.csv" /></div>}
    </Panel>
  );
}
