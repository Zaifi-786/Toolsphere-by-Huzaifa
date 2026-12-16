import { useState } from 'react';
import QRCode from 'qrcode';
import { Alert, Button, Field, Input, Panel, Select } from '../ui.jsx';
import { copyText, downloadFile, DownloadButton, toCsv } from './common.jsx';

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

export function QrGenerator() {
  const [text, setText] = useState('');
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(4);
  const [level, setLevel] = useState('M');
  const [dark, setDark] = useState('#0d1330');
  const [light, setLight] = useState('#ffffff');
  const [format, setFormat] = useState('png');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    if (!text.trim()) {
      setError('Enter text or a URL to generate a QR code.');
      setOutput('');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const options = { errorCorrectionLevel: level, margin: Number(margin), width: Number(size), color: { dark, light } };
      setOutput(format === 'png'
        ? await QRCode.toDataURL(text, options)
        : await QRCode.toString(text, { ...options, type: 'svg' }));
    } catch (e) {
      setError(`Could not create the QR code: ${e.message}`);
      setOutput('');
    } finally {
      setBusy(false);
    }
  };
  const download = () => {
    if (!output) return;
    if (format === 'png') downloadFile(output, 'qr-code.png');
    else downloadFile(new Blob([output], { type: 'image/svg+xml' }), 'qr-code.svg');
  };

  return (
    <Panel>
      <div className="grid gap-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <Field label="Text or URL">{p => <textarea {...p} value={text} onChange={e => setText(e.target.value)} placeholder="example.com" className="min-h-24 w-full rounded-md border border-line bg-surface px-3 py-2.5 text-base sm:text-sm" />}</Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`Image size: ${size}px`}>{p => <input {...p} type="range" min="128" max="1024" step="32" value={size} onChange={e => setSize(Number(e.target.value))} className="min-h-11 w-full" />}</Field>
            <Field label={`Margin: ${margin} modules`}>{p => <input {...p} type="range" min="0" max="10" value={margin} onChange={e => setMargin(Number(e.target.value))} className="min-h-11 w-full" />}</Field>
            <Field label="Error correction">{p => <Select {...p} value={level} onChange={e => setLevel(e.target.value)}><option value="L">Low (about 7%)</option><option value="M">Medium (about 15%)</option><option value="Q">Quartile (about 25%)</option><option value="H">High (about 30%)</option></Select>}</Field>
            <Field label="Output format">{p => <Select {...p} value={format} onChange={e => setFormat(e.target.value)}><option value="png">PNG</option><option value="svg">SVG</option></Select>}</Field>
            <div className="flex gap-4">
              <Field label="Dark">{p => <input {...p} type="color" value={dark} onChange={e => setDark(e.target.value)} className="h-11 w-16 rounded-md border border-line bg-surface p-1" />}</Field>
              <Field label="Light">{p => <input {...p} type="color" value={light} onChange={e => setLight(e.target.value)} className="h-11 w-16 rounded-md border border-line bg-surface p-1" />}</Field>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" disabled={busy} onClick={generate}>{busy ? 'Generating…' : 'Generate QR code'}</Button>
            <Button disabled={!output} onClick={download}>Download {format.toUpperCase()}</Button>
          </div>
          {error && <Alert tone="warn">{error}</Alert>}
        </div>
        <div className="grid min-h-56 w-full max-w-72 place-items-center overflow-hidden rounded-lg border border-dashed border-line bg-sunken p-4 text-center text-sm text-ink3">
          {output && <img src={format === 'png' ? output : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(output)}`} alt="Generated QR code" className="max-w-full" />}
          {!output && 'Your QR code will appear here.'}
        </div>
      </div>
    </Panel>
  );
}

const charSets = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/|~',
};
const randomIndex = max => {
  const limit = 256 - (256 % max);
  const bytes = new Uint8Array(1);
  do {
    crypto.getRandomValues(bytes);
  } while (bytes[0] >= limit);
  return bytes[0] % max;
};
const secureShuffle = value => {
  const chars = Array.from(value);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
};

export function PasswordGenerator() {
  const [length, setLength] = useState(20);
  const [enabled, setEnabled] = useState({ lowercase: true, uppercase: true, digits: true, symbols: true });
  const [skipSimilar, setSkipSimilar] = useState(false);
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const generate = () => {
    const selected = Object.entries(enabled).filter(([, active]) => active).map(([key]) => key);
    if (!selected.length) {
      setError('Select at least one character type.');
      return;
    }
    if (length < selected.length) {
      setError(`Choose a length of at least ${selected.length} for the selected character types.`);
      return;
    }
    if (!globalThis.crypto?.getRandomValues) {
      setError('Secure random number generation is unavailable in this browser.');
      return;
    }
    const sets = selected.map(key => skipSimilar ? charSets[key].replace(/[Il1O0o]/gu, '') : charSets[key]).filter(Boolean);
    if (sets.length !== selected.length) {
      setError('The selected character set is empty after skipping look-alikes.');
      return;
    }
    const pool = sets.join('');
    const result = sets.map(set => set[randomIndex(set.length)]);
    while (result.length < length) result.push(pool[randomIndex(pool.length)]);
    setPassword(secureShuffle(result.join('')));
    setVisible(false);
    setError('');
  };

  return (
    <Panel>
      <div className="flex min-h-12 items-center rounded-md border border-line bg-sunken px-4 font-mono text-lg text-ink">
        <input aria-label="Generated password" readOnly type={visible ? 'text' : 'password'} value={password} placeholder="Generate a password" className="w-full bg-transparent outline-none" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="primary" onClick={generate}>Generate new</Button>
        <CopyButton value={password} />
        <DownloadButton data={password} filename="generated-password.txt" />
        <Button variant="ghost" disabled={!password} onClick={() => setVisible(value => !value)}>{visible ? 'Hide' : 'Show'}</Button>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label={`Length: ${length}`}>{p => <input {...p} type="range" min="4" max="64" value={length} onChange={e => setLength(Number(e.target.value))} className="min-h-11 w-full" />}</Field>
        <div className="space-y-1">
          {Object.entries({ lowercase: 'Lowercase (a–z)', uppercase: 'Uppercase (A–Z)', digits: 'Digits (0–9)', symbols: 'Symbols (!@#…)' }).map(([key, label]) => (
            <label key={key} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" checked={enabled[key]} onChange={e => setEnabled(value => ({ ...value, [key]: e.target.checked }))} className="size-4" />{label}</label>
          ))}
          <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" checked={skipSimilar} onChange={e => setSkipSimilar(e.target.checked)} className="size-4" />Skip look-alikes (I l 1 O 0 o)</label>
        </div>
      </div>
      {error && <div className="mt-4"><Alert tone="warn">{error}</Alert></div>}
    </Panel>
  );
}

const makeUuid = () => {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};
const formatUuid = (uuid, format) => {
  const result = format === 'upper' ? uuid.toUpperCase() : format === 'nodash' ? uuid.replace(/-/gu, '') : uuid;
  return format === 'braces' ? `{${uuid}}` : result;
};

export function UuidGenerator() {
  const [amount, setAmount] = useState('5');
  const [format, setFormat] = useState('lower');
  const [uuids, setUuids] = useState([]);
  const [error, setError] = useState('');
  const generate = () => {
    const count = Number(amount);
    if (!Number.isInteger(count) || count < 1 || count > 100) {
      setError('Choose a whole number from 1 to 100.');
      setUuids([]);
      return;
    }
    if (!globalThis.crypto?.getRandomValues) {
      setError('Secure random number generation is unavailable in this browser.');
      return;
    }
    setUuids(Array.from({ length: count }, () => formatUuid(makeUuid(), format)));
    setError('');
  };
  const output = uuids.join('\n');

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="How many (1–100)">{p => <Input {...p} type="number" min="1" max="100" step="1" value={amount} onChange={e => setAmount(e.target.value)} />}</Field>
        <Field label="Format">{p => <Select {...p} value={format} onChange={e => setFormat(e.target.value)}><option value="lower">lowercase</option><option value="upper">UPPERCASE</option><option value="nodash">No hyphens</option><option value="braces">In braces</option></Select>}</Field>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="primary" onClick={generate}>Generate</Button>
        <CopyButton value={output} label="Copy all" />
        <Button disabled={!output} onClick={() => downloadFile(new Blob([output], { type: 'text/plain' }), 'uuids.txt')}>Download</Button>
      </div>
      {error && <div className="mt-4"><Alert tone="warn">{error}</Alert></div>}
      {output && <pre className="mt-4 max-h-80 overflow-auto rounded-md border border-line bg-sunken p-3 font-mono text-sm text-ink">{output}</pre>}
    </Panel>
  );
}

const loremWords = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure dolor reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');
const randomWord = () => loremWords[Math.floor(Math.random() * loremWords.length)];
const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

export function LoremGenerator() {
  const [mode, setMode] = useState('paragraphs');
  const [amount, setAmount] = useState('3');
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const generate = () => {
    const count = Number(amount);
    if (!Number.isInteger(count) || count < 1 || count > 20) {
      setError('Choose a whole number from 1 to 20.');
      setOutput('');
      return;
    }
    const sentence = () => `${capitalize(Array.from({ length: 8 + Math.floor(Math.random() * 8) }, randomWord).join(' '))}.`;
    let result;
    if (mode === 'words') {
      const words = Array.from({ length: count }, randomWord);
      if (startWithLorem) ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'].slice(0, count).forEach((word, index) => { words[index] = word; });
      result = words.join(' ');
    } else if (mode === 'sentences') {
      const sentences = Array.from({ length: count }, sentence);
      if (startWithLorem && count) sentences[0] = 'Lorem ipsum dolor sit amet.';
      result = sentences.join(' ');
    } else {
      result = Array.from({ length: count }, (_, index) => {
        const sentences = Array.from({ length: 4 }, sentence);
        if (startWithLorem && index === 0) sentences[0] = 'Lorem ipsum dolor sit amet.';
        return sentences.join(' ');
      }).join('\n\n');
    }
    setOutput(result);
    setError('');
  };

  return (
    <Panel>
      <div className="grid items-end gap-4 sm:grid-cols-2">
        <Field label="Generate">{p => <Select {...p} value={mode} onChange={e => setMode(e.target.value)}><option value="paragraphs">Paragraphs</option><option value="sentences">Sentences</option><option value="words">Words</option></Select>}</Field>
        <Field label="Amount (1–20)">{p => <Input {...p} type="number" min="1" max="20" step="1" value={amount} onChange={e => setAmount(e.target.value)} />}</Field>
      </div>
      <label className="mt-3 flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" checked={startWithLorem} onChange={e => setStartWithLorem(e.target.checked)} className="size-4" />Start with “Lorem ipsum dolor sit amet”</label>
      <div className="mt-3 flex flex-wrap gap-2"><Button variant="primary" onClick={generate}>Generate</Button><CopyButton value={output} /><Button disabled={!output} onClick={() => downloadFile(new Blob([output], { type: 'text/plain' }), 'lorem-ipsum.txt')}>Download</Button></div>
      {error && <div className="mt-4"><Alert tone="warn">{error}</Alert></div>}
      {output && <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-md border border-line bg-sunken p-4 text-sm leading-relaxed text-ink">{output}</pre>}
    </Panel>
  );
}

const harmonies = [['analogous', 'Analogous'], ['complementary', 'Complementary'], ['triadic', 'Triadic'], ['split', 'Split'], ['tetradic', 'Tetradic'], ['mono', 'Shades']];
const hexToHsl = hex => {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let hue = 0;
  if (delta) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }
  hue = (hue * 60 + 360) % 360;
  const lightness = (max + min) / 2;
  const saturation = delta ? delta / (1 - Math.abs(2 * lightness - 1)) : 0;
  return [hue, saturation * 100, lightness * 100];
};
const hslToHex = (hue, saturation, lightness) => {
  const h = ((hue % 360) + 360) % 360;
  const s = saturation / 100;
  const l = lightness / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  const values = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return `#${values.map(value => Math.round((value + m) * 255).toString(16).padStart(2, '0')).join('')}`;
};
const luminance = hex => {
  const rgb = hex.match(/[0-9a-f]{2}/giu).map(value => parseInt(value, 16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
};
const contrast = (one, two) => {
  const values = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return `${((values[0] + 0.05) / (values[1] + 0.05)).toFixed(2)}:1`;
};

export function ColorPalette() {
  const [base, setBase] = useState('#3f3fd9');
  const [harmony, setHarmony] = useState('analogous');
  const [copyError, setCopyError] = useState('');
  const [hue, saturation, lightness] = hexToHsl(base);
  const offsets = {
    analogous: [-60, -30, 0, 30, 60],
    complementary: [-20, 0, 180, 200],
    triadic: [0, 120, 240],
    split: [0, 150, 210],
    tetradic: [0, 90, 180, 270],
    mono: [0, 0, 0, 0, 0],
  }[harmony];
  const colors = harmony === 'mono'
    ? [25, 40, 55, 70, 85].map(value => hslToHex(hue, saturation, value))
    : offsets.map(offset => hslToHex(hue + offset, saturation, lightness));
  const palette = colors.join('\n');
  const copyAll = async () => {
    try {
      await copyText(palette);
      setCopyError('');
    } catch (e) {
      setCopyError(e.message);
    }
  };

  return (
    <Panel>
      <div className="grid items-end gap-4 sm:grid-cols-[auto_1fr_1fr]">
        <Field label="Base colour">{p => <input {...p} type="color" value={base} onChange={e => setBase(e.target.value)} className="h-11 w-20 rounded-md border border-line bg-surface p-1" />}</Field>
        <Field label="HEX value">{p => <Input {...p} value={base} onChange={e => /^#[0-9a-f]{6}$/iu.test(e.target.value) && setBase(e.target.value)} className="font-mono" />}</Field>
        <Field label="Harmony">{p => <Select {...p} value={harmony} onChange={e => setHarmony(e.target.value)}>{harmonies.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</Select>}</Field>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {colors.map(color => (
          <button key={color} type="button" onClick={async () => { try { await copyText(color); setCopyError(''); } catch (e) { setCopyError(e.message); } }} className="overflow-hidden rounded-md border border-line text-left">
            <span className="block h-20" style={{ backgroundColor: color }} />
            <span className="block p-3 font-mono text-sm text-ink">{color.toUpperCase()}</span>
            <span className="block px-3 pb-3 text-xs text-ink3">Contrast: {contrast(color, '#ffffff')} on white · {contrast(color, '#000000')} on black</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2"><Button onClick={copyAll}>Copy all HEX codes</Button><DownloadButton data={toCsv([['Color', 'HEX', 'Contrast on white', 'Contrast on black'], ...colors.map((color, index) => [`Color ${index + 1}`, color.toUpperCase(), contrast(color, '#ffffff'), contrast(color, '#000000')])])} filename="color-palette.csv" />{copyError && <span role="alert" className="self-center text-sm text-warn">{copyError}</span>}</div>
    </Panel>
  );
}
