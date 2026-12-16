import { useState } from 'react';
import { Alert, Button, Field, Input, Panel, Stat, Stats, Textarea } from '../ui.jsx';
import { copyText, DownloadButton, toCsv } from './common.jsx';

const graphemeCount = value => {
  if (typeof Intl.Segmenter === 'function') {
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)].length;
  }
  return Array.from(value).length;
};

function CopyButton({ value, label = 'Copy' }) {
  const [error, setError] = useState('');
  const copy = async () => {
    try {
      await copyText(value);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };
  return <><Button onClick={copy} disabled={!value}>{label}</Button>{error && <span role="alert" className="text-sm text-warn">{error}</span>}</>;
}

export function WordCounter() {
  const [text, setText] = useState('');
  const content = text.trim();
  const words = content ? content.split(/\s+/u).length : 0;
  const sentences = content ? content.split(/[.!?]+(?:\s+|$)/u).filter(Boolean).length : 0;
  const paragraphs = content ? content.split(/\n\s*\n/u).filter(part => part.trim()).length : 0;

  return (
    <Panel>
      <Field label="Your text">{p => <Textarea {...p} value={text} onChange={e => setText(e.target.value)} placeholder="Type or paste here…" className="min-h-56" />}</Field>
      <div className="mt-5">
        <Stats>
          <Stat label="Words" value={words.toLocaleString()} />
          <Stat label="Characters" value={text.length.toLocaleString()} />
          <Stat label="Sentences" value={sentences.toLocaleString()} />
          <Stat label="Paragraphs" value={paragraphs.toLocaleString()} />
          <Stat wide label="Estimated reading time" value={`${Math.ceil(words / 200)} min`} sub="Estimated at 200 words per minute" />
        </Stats>
      </div>
      <div className="mt-4 flex justify-end gap-2"><CopyButton value={text} /><DownloadButton data={toCsv([['Metric', 'Value'], ['Text', text], ['Words', words], ['Characters', text.length], ['Sentences', sentences], ['Paragraphs', paragraphs], ['Estimated reading time (minutes)', Math.ceil(words / 200)]])} filename="word-count.csv" /><Button variant="ghost" onClick={() => setText('')}>Clear</Button></div>
    </Panel>
  );
}

export function CharacterCounter() {
  const [text, setText] = useState('');
  const [limit, setLimit] = useState('');
  const limitValue = limit === '' ? null : Number(limit);
  const exceeded = limitValue !== null && Number.isFinite(limitValue) && graphemeCount(text) > limitValue;

  return (
    <Panel>
      <Field label="Your text">{p => <Textarea {...p} value={text} onChange={e => setText(e.target.value)} placeholder="Type or paste here…" className="min-h-48" />}</Field>
      <div className="mt-5">
        <Stats>
          <Stat label="Characters (code points)" value={Array.from(text).length.toLocaleString()} />
          <Stat label="UTF-16 units" value={text.length.toLocaleString()} />
          <Stat label="Visible characters" value={graphemeCount(text).toLocaleString()} />
        </Stats>
      </div>
      <div className="mt-4 grid items-end gap-4 sm:grid-cols-2">
        <Field label="Character limit (optional)">{p => <Input {...p} type="number" min="0" step="1" value={limit} onChange={e => setLimit(e.target.value)} placeholder="280" />}</Field>
        <p aria-live="polite" className={`text-sm ${exceeded ? 'text-warn' : 'text-ink3'}`}>
          {limitValue === null || !Number.isFinite(limitValue)
            ? 'Enter a limit to see remaining characters.'
            : exceeded
              ? `${(graphemeCount(text) - limitValue).toLocaleString()} over the limit`
              : `${(limitValue - graphemeCount(text)).toLocaleString()} remaining`}
        </p>
      </div>
      <div className="mt-3 flex justify-end gap-2"><CopyButton value={text} /><DownloadButton data={toCsv([['Metric', 'Value'], ['Text', text], ['Characters (code points)', Array.from(text).length], ['UTF-16 units', text.length], ['Visible characters', graphemeCount(text)], ['Character limit', limitValue ?? 'Not set']])} filename="character-count.csv" /><Button variant="ghost" onClick={() => { setText(''); setLimit(''); }}>Clear</Button></div>
    </Panel>
  );
}

const caseStyles = ['UPPERCASE', 'lowercase', 'Title Case', 'Sentence case', 'aLtErNaTiNg'];
const minorWords = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to']);
const transformCase = (text, style) => {
  if (style === 'UPPERCASE') return text.toLocaleUpperCase();
  if (style === 'lowercase') return text.toLocaleLowerCase();
  if (style === 'Sentence case') return text.toLocaleLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, match => match.toLocaleUpperCase());
  if (style === 'Title Case') {
    const words = text.toLocaleLowerCase().split(/(\s+)/u);
    const wordPositions = words.map((part, index) => /\S/u.test(part) ? index : -1).filter(index => index >= 0);
    return words.map((part, index) => {
      if (!/\S/u.test(part)) return part;
      const clean = part.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
      const position = wordPositions.indexOf(index);
      if (position > 0 && position < wordPositions.length - 1 && minorWords.has(clean)) return part;
      return part.replace(/(^[^\p{L}\p{N}]*)([\p{L}\p{N}])/u, (_, prefix, first) => prefix + first.toLocaleUpperCase());
    }).join('');
  }
  let upperNext = true;
  return Array.from(text.toLocaleLowerCase()).map(char => {
    if (!/\p{L}/u.test(char)) return char;
    const result = upperNext ? char.toLocaleUpperCase() : char;
    upperNext = !upperNext;
    return result;
  }).join('');
};

export function CaseConverter() {
  const [text, setText] = useState('');
  const [style, setStyle] = useState(caseStyles[0]);
  const output = transformCase(text, style);

  return (
    <Panel>
      <Field label="Your text">{p => <Textarea {...p} value={text} onChange={e => setText(e.target.value)} placeholder="Paste text to convert…" />}</Field>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Case style">
        {caseStyles.map(option => <Button key={option} variant={style === option ? 'primary' : 'secondary'} aria-pressed={style === option} onClick={() => setStyle(option)}>{option}</Button>)}
      </div>
      <div className="mt-4"><Field label="Converted text">{p => <Textarea {...p} value={output} readOnly className="min-h-40" />}</Field></div>
      <div className="mt-3 flex justify-end gap-2"><CopyButton value={output} /><DownloadButton data={output} filename="converted-text.txt" /><Button variant="ghost" onClick={() => setText('')}>Clear</Button></div>
    </Panel>
  );
}

export function RemoveDuplicateLines() {
  const [text, setText] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimSpaces, setTrimSpaces] = useState(true);
  const [dropEmpty, setDropEmpty] = useState(false);
  const lines = text.split(/\r?\n/u);
  const seen = new Set();
  const output = lines.filter(line => {
    const value = trimSpaces ? line.trim() : line;
    if (dropEmpty && !value) return false;
    const key = caseSensitive ? value : value.toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).join('\n');

  return (
    <Panel>
      <Field label="One item per line">{p => <Textarea {...p} value={text} onChange={e => setText(e.target.value)} placeholder={'apple\nbanana\napple'} />}</Field>
      <div className="mt-3 grid gap-x-4 sm:grid-cols-3">
        <label className="flex min-h-10 items-center gap-2.5 text-sm text-ink"><input type="checkbox" checked={caseSensitive} onChange={e => setCaseSensitive(e.target.checked)} className="size-4" />Case sensitive</label>
        <label className="flex min-h-10 items-center gap-2.5 text-sm text-ink"><input type="checkbox" checked={trimSpaces} onChange={e => setTrimSpaces(e.target.checked)} className="size-4" />Trim spaces</label>
        <label className="flex min-h-10 items-center gap-2.5 text-sm text-ink"><input type="checkbox" checked={dropEmpty} onChange={e => setDropEmpty(e.target.checked)} className="size-4" />Drop empty lines</label>
      </div>
      <div className="mt-4"><Field label="Unique lines">{p => <Textarea {...p} value={output} readOnly className="min-h-40" />}</Field></div>
      <div className="mt-3 flex justify-end gap-2"><CopyButton value={output} /><DownloadButton data={output} filename="unique-lines.txt" /><Button variant="ghost" onClick={() => setText('')}>Clear</Button></div>
      {text && <p className="mt-2 text-sm text-ink3">{lines.length - output.split('\n').length} duplicate or empty lines removed.</p>}
    </Panel>
  );
}

export function TextReverser() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState('chars');
  const output = mode === 'lines'
    ? text.split(/\r?\n/u).reverse().join('\n')
    : mode === 'words'
      ? text.trim().split(/\s+/u).filter(Boolean).reverse().join(' ')
      : graphemeCount(text) > 0 && typeof Intl.Segmenter === 'function'
        ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map(part => part.segment).reverse().join('')
        : Array.from(text).reverse().join('');

  return (
    <Panel>
      <Field label="Your text">{p => <Textarea {...p} value={text} onChange={e => setText(e.target.value)} placeholder="Type or paste…" />}</Field>
      <div className="mt-4">
        <Field label="Reverse by">{p => <select {...p} value={mode} onChange={e => setMode(e.target.value)} className="w-full min-h-11 rounded-md border border-line bg-surface px-3 text-base sm:text-sm text-ink">
          <option value="chars">Characters</option>
          <option value="words">Words</option>
          <option value="lines">Lines</option>
        </select>}</Field>
      </div>
      <div className="mt-4"><Field label="Reversed text">{p => <Textarea {...p} value={output} readOnly className="min-h-40" />}</Field></div>
      <div className="mt-3 flex justify-end gap-2"><CopyButton value={output} /><DownloadButton data={output} filename="reversed-text.txt" /><Button variant="ghost" onClick={() => setText('')}>Clear</Button></div>
    </Panel>
  );
}
