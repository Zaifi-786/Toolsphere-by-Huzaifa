import { Button } from '../ui.jsx';

export async function copyText(value) {
  if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable in this browser.');
  await navigator.clipboard.writeText(value);
}

export function toCsv(rows) {
  return rows.map(row => row.map(value => `"${String(value ?? '').replace(/"/gu, '""')}"`).join(',')).join('\r\n');
}

export function downloadFile(data, filename) {
  const url = typeof data === 'string' ? data : URL.createObjectURL(data);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  if (typeof data !== 'string') setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DownloadButton({ data, filename, label = 'Download', type = 'text/plain;charset=utf-8', disabled = false }) {
  const isBlob = data instanceof Blob;
  const hasData = data !== null && data !== undefined && (isBlob || data !== '');
  return (
    <Button
      variant="secondary"
      disabled={disabled || !hasData}
      onClick={() => downloadFile(isBlob ? data : new Blob([data], { type }), filename)}
    >
      {label}
    </Button>
  );
}
