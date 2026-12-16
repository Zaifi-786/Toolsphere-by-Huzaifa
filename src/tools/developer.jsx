import { useState } from 'react';
import { Alert, Button, Field, Panel, Select, Stats, Stat, Textarea } from '../ui.jsx';
import { copyText, DownloadButton } from './common.jsx';

function CopyButton({ value }) {
  const [error, setError] = useState('');
  const copy = async () => {
    try {
      await copyText(value);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };
  return <><Button onClick={copy} disabled={!value}>Copy</Button>{error && <span role="alert" className="text-sm text-warn">{error}</span>}</>;
}

function parseErrorDetails(error, input) {
  const match = error.message.match(/position\s+(\d+)/iu);
  if (!match) return error.message;
  const position = Number(match[1]);
  const before = input.slice(0, position);
  const line = before.split('\n').length;
  const column = position - before.lastIndexOf('\n');
  return `${error.message} (line ${line}, column ${column})`;
}

export function JsonFormatter() {
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState('2');
  let output = '';
  let error = '';
  if (input.trim()) {
    try {
      const value = JSON.parse(input);
      output = indent === 'min' ? JSON.stringify(value) : JSON.stringify(value, null, indent === 'tab' ? '\t' : Number(indent));
    } catch (e) {
      error = parseErrorDetails(e, input);
    }
  }

  return (
    <Panel>
      <Field label="JSON input">{p => <Textarea {...p} value={input} onChange={e => setInput(e.target.value)} placeholder='{"name":"ToolSphere","tools":30}' spellCheck={false} className="min-h-[26rem]" />}</Field>
      <div className="mt-3 max-w-xs">
        <Field label="Indentation">{p => <Select {...p} value={indent} onChange={e => setIndent(e.target.value)}><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option><option value="min">Minified</option></Select>}</Field>
      </div>
      {error && <div className="mt-4"><Alert tone="warn">{error}</Alert></div>}
      <div className="mt-4"><Field label="Formatted JSON">{p => <Textarea {...p} value={output} readOnly spellCheck={false} className="min-h-[26rem]" />}</Field></div>
      <div className="mt-3 flex justify-end gap-2"><CopyButton value={output} /><DownloadButton data={output} filename="formatted.json" type="application/json;charset=utf-8" /><Button variant="ghost" onClick={() => setInput('')}>Clear</Button></div>
    </Panel>
  );
}

export function JsonValidator() {
  const [input, setInput] = useState('');
  let error = '';
  if (input.trim()) {
    try {
      JSON.parse(input);
    } catch (e) {
      error = parseErrorDetails(e, input);
    }
  }

  return (
    <Panel>
      <Field label="JSON input">{p => <Textarea {...p} value={input} onChange={e => setInput(e.target.value)} placeholder='{"valid": true}' spellCheck={false} className="min-h-52" />}</Field>
      <div className="mt-4" aria-live="polite">
        {!input.trim() ? <Alert>Enter JSON to validate it.</Alert> : error ? <Alert tone="warn">{error}</Alert> : <Alert>Valid JSON.</Alert>}
      </div>
      <div className="mt-3 flex justify-end gap-2">{!error && input.trim() && <DownloadButton data={input} filename="validated.json" type="application/json;charset=utf-8" />}<Button variant="ghost" onClick={() => setInput('')}>Clear</Button></div>
    </Panel>
  );
}

const encodeBase64 = text => {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
};
const decodeBase64 = text => {
  const normalized = text.trim().replace(/-/gu, '+').replace(/_/gu, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/u.test(normalized) || normalized.replace(/=/gu, '').length % 4 === 1) {
    throw new Error('Enter valid Base64 text.');
  }
  const binary = atob(normalized.replace(/=+$/u, '') + '='.repeat((4 - normalized.replace(/=+$/u, '').length % 4) % 4));
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, char => char.charCodeAt(0)));
};

export function Base64Tool() {
  const [direction, setDirection] = useState('encode');
  const [input, setInput] = useState('');
  let output = '';
  let error = '';
  if (input) {
    try {
      output = direction === 'encode' ? encodeBase64(input) : decodeBase64(input);
    } catch (e) {
      error = e.message;
    }
  }

  return (
    <Panel>
      <Field label="Direction">{p => <Select {...p} value={direction} onChange={e => setDirection(e.target.value)}><option value="encode">Encode</option><option value="decode">Decode</option></Select>}</Field>
      <div className="mt-4"><Field label="Text">{p => <Textarea {...p} value={input} onChange={e => setInput(e.target.value)} spellCheck={false} className="min-h-40" />}</Field></div>
      {error && <div className="mt-4"><Alert tone="warn">{error}</Alert></div>}
      <div className="mt-4"><Field label="Base64 output">{p => <Textarea {...p} value={output} readOnly spellCheck={false} className="min-h-40" />}</Field></div>
      <div className="mt-3 flex justify-end gap-2"><CopyButton value={output} /><DownloadButton data={output} filename="base64-output.txt" /><Button variant="ghost" onClick={() => setInput('')}>Clear</Button></div>
    </Panel>
  );
}

export function UrlTool() {
  const [direction, setDirection] = useState('encode');
  const [scope, setScope] = useState('component');
  const [input, setInput] = useState('');
  let output = '';
  let error = '';
  try {
    if (input) {
      const operation = direction === 'encode'
        ? scope === 'component' ? encodeURIComponent : encodeURI
        : scope === 'component' ? decodeURIComponent : decodeURI;
      output = operation(input);
    }
  } catch (e) {
    error = `Could not decode this input: ${e.message}`;
  }

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Direction">{p => <Select {...p} value={direction} onChange={e => setDirection(e.target.value)}><option value="encode">Encode</option><option value="decode">Decode</option></Select>}</Field>
        <Field label="Scope">{p => <Select {...p} value={scope} onChange={e => setScope(e.target.value)}><option value="component">Component</option><option value="full">Full URL</option></Select>}</Field>
      </div>
      <div className="mt-4"><Field label="Text or URL">{p => <Textarea {...p} value={input} onChange={e => setInput(e.target.value)} spellCheck={false} className="min-h-32" />}</Field></div>
      {error && <div className="mt-4"><Alert tone="warn">{error}</Alert></div>}
      <div className="mt-4"><Field label="URL output">{p => <Textarea {...p} value={output} readOnly spellCheck={false} className="min-h-32" />}</Field></div>
      <div className="mt-3 flex justify-end gap-2"><CopyButton value={output} /><DownloadButton data={output} filename="url-output.txt" /><Button variant="ghost" onClick={() => setInput('')}>Clear</Button></div>
    </Panel>
  );
}

const decodeJwtPart = part => {
  const normalized = part.replace(/-/gu, '+').replace(/_/gu, '/');
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
};

export function JwtDecoder() {
  const [token, setToken] = useState('');
  let header = null;
  let payload = null;
  let error = '';
  if (token.trim()) {
    try {
      const parts = token.trim().split('.');
      if (parts.length !== 3 || parts.some(part => !part)) throw new Error('A JWT must contain three non-empty segments.');
      header = decodeJwtPart(parts[0]);
      payload = decodeJwtPart(parts[1]);
      if (!header || typeof header !== 'object' || Array.isArray(header) || !payload || typeof payload !== 'object' || Array.isArray(payload)) {
        throw new Error('JWT header and payload must be JSON objects.');
      }
    } catch (e) {
      error = `Could not decode token: ${e.message}`;
      header = null;
      payload = null;
    }
  }
  const claimDate = value => Number.isFinite(value) ? new Date(value * 1000).toLocaleString() : 'Invalid timestamp';
  const details = payload ? Object.entries(payload).filter(([key]) => ['exp', 'iat', 'nbf'].includes(key) && Number.isFinite(payload[key])) : [];

  return (
    <Panel>
      <Alert tone="warn">Decoding only reads the token. It does not verify its signature or trust the claims.</Alert>
      <div className="mt-4"><Field label="JWT">{p => <Textarea {...p} value={token} onChange={e => setToken(e.target.value)} spellCheck={false} placeholder="eyJhbGciOi…" className="min-h-28 break-all" />}</Field></div>
      {error && <div className="mt-4"><Alert tone="warn">{error}</Alert></div>}
      {header && payload && (
        <div className="mt-4 space-y-4">
          {details.length > 0 && <Stats>{details.map(([key, value]) => <Stat key={key} label={key} value={claimDate(value)} sub={`Unix timestamp: ${value}`} />)}</Stats>}
          <Field label="Header">{p => <Textarea {...p} value={JSON.stringify(header, null, 2)} readOnly className="min-h-32" />}</Field>
          <Field label="Payload">{p => <Textarea {...p} value={JSON.stringify(payload, null, 2)} readOnly className="min-h-40" />}</Field>
        </div>
      )}
      <div className="mt-3 flex justify-end gap-2">{header && payload && <DownloadButton data={JSON.stringify({ header, payload }, null, 2)} filename="jwt-decoded.json" type="application/json;charset=utf-8" />}<Button variant="ghost" onClick={() => setToken('')}>Clear</Button></div>
    </Panel>
  );
}
