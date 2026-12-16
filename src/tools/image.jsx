import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Field, Input, Panel, Select } from '../ui.jsx';
import { copyText, downloadFile } from './common.jsx';

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_DIMENSION = 12000;
const fileSize = size => size < 1024 * 1024 ? `${(size / 1024).toFixed(1)} KB` : `${(size / (1024 * 1024)).toFixed(2)} MB`;
const extension = type => type === 'image/jpeg' ? 'jpg' : type.split('/')[1];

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

function ImageInput({ label = 'Choose an image', file, onChange }) {
  return (
    <Field label={label}>
      {p => <Input {...p} type="file" accept="image/*" onChange={e => onChange(e.target.files?.[0] || null)} />}
    </Field>
  );
}

function useLoadedImage(file) {
  const [state, setState] = useState({ image: null, error: '' });
  useEffect(() => {
    if (!file) {
      setState({ image: null, error: '' });
      return undefined;
    }
    if (!file.type.startsWith('image/')) {
      setState({ image: null, error: 'Choose a supported image file.' });
      return undefined;
    }
    if (file.size > MAX_FILE_SIZE) {
      setState({ image: null, error: 'Images must be 25 MB or smaller.' });
      return undefined;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      if (image.naturalWidth > MAX_DIMENSION || image.naturalHeight > MAX_DIMENSION) {
        setState({ image: null, error: 'Image dimensions must be 12,000 pixels or smaller on each side.' });
      } else {
        setState({ image, error: '' });
      }
    };
    image.onerror = () => setState({ image: null, error: 'The browser could not decode this image.' });
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return state;
}

function useCanvasOutput(image, config) {
  const [result, setResult] = useState(null);
  const urlRef = useRef('');
  const { width, height, type, quality, background, crop } = config;
  const x = crop?.x ?? 0;
  const y = crop?.y ?? 0;
  const sourceWidth = crop?.width ?? image?.naturalWidth ?? 0;
  const sourceHeight = crop?.height ?? image?.naturalHeight ?? 0;

  useEffect(() => {
    setResult(null);
    if (!image || !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1
      || width > MAX_DIMENSION || height > MAX_DIMENSION || !sourceWidth || !sourceHeight
      || x < 0 || y < 0 || x + sourceWidth > image.naturalWidth || y + sourceHeight > image.naturalHeight) return undefined;

    let cancelled = false;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      setResult({ error: 'Canvas processing is not available in this browser.' });
      return undefined;
    }
    if (type === 'image/jpeg') {
      context.fillStyle = background || '#ffffff';
      context.fillRect(0, 0, width, height);
    }
    context.drawImage(image, x, y, sourceWidth, sourceHeight, 0, 0, width, height);
    canvas.toBlob(blob => {
      if (cancelled) return;
      if (!blob) {
        setResult({ error: `The browser could not encode this image as ${extension(type).toUpperCase()}.` });
        return;
      }
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setResult({ blob, url });
    }, type, quality);

    return () => {
      cancelled = true;
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = '';
      }
    };
  }, [image, width, height, type, quality, background, x, y, sourceWidth, sourceHeight]);

  return result;
}

function OutputPreview({ result, width, height, label = 'Processed image' }) {
  if (result?.error) return <div className="mt-4"><Alert tone="warn">{result.error}</Alert></div>;
  if (!result?.url) return null;
  return (
    <div className="mt-4 rounded-md border border-line bg-sunken p-3">
      <p className="mb-2 text-sm font-medium">{label} — {width} × {height}, {fileSize(result.blob.size)}</p>
      <img src={result.url} alt={label} className="mx-auto max-h-80 max-w-full object-contain" />
    </div>
  );
}

export function ImageCompressor() {
  const [file, setFile] = useState(null);
  const [type, setType] = useState('image/jpeg');
  const [quality, setQuality] = useState(75);
  const { image, error } = useLoadedImage(file);
  const result = useCanvasOutput(image, { width: image?.naturalWidth, height: image?.naturalHeight, type, quality: quality / 100, background: '#ffffff' });

  return (
    <Panel>
      <ImageInput file={file} onChange={setFile} />
      {file && <p className="mt-2 text-sm text-ink3">Original: {fileSize(file.size)}</p>}
      {error && <div className="mt-3"><Alert tone="warn">{error}</Alert></div>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Output format">{p => <Select {...p} value={type} onChange={e => setType(e.target.value)}><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option><option value="image/png">PNG (lossless)</option></Select>}</Field>
        <Field label={`Quality: ${quality}%`}>{p => <input {...p} type="range" min="10" max="100" value={quality} onChange={e => setQuality(Number(e.target.value))} className="min-h-11 w-full" />}</Field>
      </div>
      {result?.error && <div className="mt-4"><Alert tone="warn">{result.error}</Alert></div>}
      <OutputPreview result={result} width={image?.naturalWidth} height={image?.naturalHeight} label="Compressed image" />
      <div className="mt-4"><Button variant="primary" disabled={!result?.blob} onClick={() => downloadFile(result.blob, `compressed.${extension(type)}`)}>Download</Button></div>
    </Panel>
  );
}

export function ImageResizer() {
  const [file, setFile] = useState(null);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [type, setType] = useState('image/png');
  const [keepRatio, setKeepRatio] = useState(true);
  const { image, error } = useLoadedImage(file);
  useEffect(() => {
    if (image) {
      setWidth(String(image.naturalWidth));
      setHeight(String(image.naturalHeight));
    } else {
      setWidth('');
      setHeight('');
    }
  }, [image]);
  const w = Number(width);
  const h = Number(height);
  const validDimensions = Number.isInteger(w) && Number.isInteger(h) && w > 0 && h > 0 && w <= MAX_DIMENSION && h <= MAX_DIMENSION;
  const result = useCanvasOutput(validDimensions ? image : null, { width: w, height: h, type, quality: 0.92, background: '#ffffff' });

  const changeWidth = value => {
    setWidth(value);
    if (keepRatio && image && Number(value) > 0) setHeight(String(Math.max(1, Math.round(Number(value) * image.naturalHeight / image.naturalWidth))));
  };
  const changeHeight = value => {
    setHeight(value);
    if (keepRatio && image && Number(value) > 0) setWidth(String(Math.max(1, Math.round(Number(value) * image.naturalWidth / image.naturalHeight))));
  };
  const scale = amount => {
    if (!image) return;
    setWidth(String(Math.max(1, Math.round(image.naturalWidth * amount))));
    setHeight(String(Math.max(1, Math.round(image.naturalHeight * amount))));
  };

  return (
    <Panel>
      <ImageInput file={file} onChange={setFile} />
      {error && <div className="mt-3"><Alert tone="warn">{error}</Alert></div>}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Field label="Width (px)">{p => <Input {...p} type="number" min="1" max={MAX_DIMENSION} value={width} onChange={e => changeWidth(e.target.value)} />}</Field>
        <Field label="Height (px)">{p => <Input {...p} type="number" min="1" max={MAX_DIMENSION} value={height} onChange={e => changeHeight(e.target.value)} />}</Field>
        <Field label="Save as">{p => <Select {...p} value={type} onChange={e => setType(e.target.value)}><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></Select>}</Field>
      </div>
      <label className="mt-3 flex min-h-10 items-center gap-2.5 text-sm text-ink"><input type="checkbox" checked={keepRatio} onChange={e => setKeepRatio(e.target.checked)} className="size-4" />Keep aspect ratio</label>
      <div className="mt-2 flex flex-wrap gap-2">
        {[25, 50, 75].map(percent => <Button key={percent} disabled={!image} onClick={() => scale(percent / 100)}>{percent}%</Button>)}
        <Button variant="ghost" disabled={!image} onClick={() => scale(1)}>Original size</Button>
      </div>
      {image && !validDimensions && <div className="mt-4"><Alert tone="warn">Enter whole-number dimensions from 1 to {MAX_DIMENSION} pixels.</Alert></div>}
      {result?.error && <div className="mt-4"><Alert tone="warn">{result.error}</Alert></div>}
      <OutputPreview result={result} width={w} height={h} label="Resized image" />
      <div className="mt-4"><Button variant="primary" disabled={!result?.blob} onClick={() => downloadFile(result.blob, `resized.${extension(type)}`)}>Download</Button></div>
    </Panel>
  );
}

export function ImageConverter() {
  const [file, setFile] = useState(null);
  const [type, setType] = useState('image/webp');
  const [quality, setQuality] = useState(90);
  const [background, setBackground] = useState('#ffffff');
  const { image, error } = useLoadedImage(file);
  const result = useCanvasOutput(image, { width: image?.naturalWidth, height: image?.naturalHeight, type, quality: quality / 100, background });

  return (
    <Panel>
      <ImageInput label="Choose an image to convert" file={file} onChange={setFile} />
      {error && <div className="mt-3"><Alert tone="warn">{error}</Alert></div>}
      <div className="mt-3 grid gap-4 sm:grid-cols-3">
        <Field label="Convert to">{p => <Select {...p} value={type} onChange={e => setType(e.target.value)}><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></Select>}</Field>
        <Field label={`Quality: ${quality}%`}>{p => <input {...p} type="range" min="10" max="100" value={quality} onChange={e => setQuality(Number(e.target.value))} className="min-h-11 w-full" />}</Field>
        <Field label="Background for JPEG">{p => <input {...p} type="color" value={background} onChange={e => setBackground(e.target.value)} className="h-11 w-20 rounded-md border border-line bg-surface p-1" />}</Field>
      </div>
      {result?.error && <div className="mt-4"><Alert tone="warn">{result.error}</Alert></div>}
      <OutputPreview result={result} width={image?.naturalWidth} height={image?.naturalHeight} label="Converted image" />
      <div className="mt-4"><Button variant="primary" disabled={!result?.blob} onClick={() => downloadFile(result.blob, `converted.${extension(type)}`)}>Download</Button></div>
    </Panel>
  );
}

export function ImageCropper() {
  const [file, setFile] = useState(null);
  const [coords, setCoords] = useState({ x: '0', y: '0', width: '', height: '' });
  const [type, setType] = useState('image/png');
  const { image, error } = useLoadedImage(file);
  useEffect(() => {
    if (image) setCoords({ x: '0', y: '0', width: String(image.naturalWidth), height: String(image.naturalHeight) });
    else setCoords({ x: '0', y: '0', width: '', height: '' });
  }, [image]);
  const rect = Object.fromEntries(Object.entries(coords).map(([key, value]) => [key, Number(value)]));
  const valid = image && Number.isInteger(rect.x) && Number.isInteger(rect.y) && Number.isInteger(rect.width) && Number.isInteger(rect.height)
    && rect.x >= 0 && rect.y >= 0 && rect.width > 0 && rect.height > 0
    && rect.x + rect.width <= image.naturalWidth && rect.y + rect.height <= image.naturalHeight;
  const result = useCanvasOutput(valid ? image : null, { width: rect.width, height: rect.height, type, quality: 0.92, background: '#ffffff', crop: valid ? rect : null });
  const update = (key, value) => setCoords(current => ({ ...current, [key]: value }));

  return (
    <Panel>
      <ImageInput file={file} onChange={setFile} />
      {error && <div className="mt-3"><Alert tone="warn">{error}</Alert></div>}
      {image && (
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_16rem]">
          <div className="checker overflow-auto rounded-md border border-line bg-sunken p-2">
            <img src={image.src} alt="Image selected for cropping" className="mx-auto max-h-[32rem] max-w-full object-contain" />
            <p className="mt-2 text-center text-xs text-ink3">Source size: {image.naturalWidth} × {image.naturalHeight}px</p>
          </div>
          <div>
            <div className="grid grid-cols-2 gap-3">
              {['x', 'y', 'width', 'height'].map(key => (
                <Field key={key} label={`${key[0].toUpperCase()}${key.slice(1)} (px)`}>
                  {p => <Input {...p} type="number" min={key === 'width' || key === 'height' ? 1 : 0} step="1" value={coords[key]} onChange={e => update(key, e.target.value)} />}
                </Field>
              ))}
            </div>
            <div className="mt-3"><Field label="Save as">{p => <Select {...p} value={type} onChange={e => setType(e.target.value)}><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></Select>}</Field></div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={() => { const side = Math.min(image.naturalWidth, image.naturalHeight); update('x', String(Math.floor((image.naturalWidth - side) / 2))); update('y', String(Math.floor((image.naturalHeight - side) / 2))); update('width', String(side)); update('height', String(side)); }}>Square</Button>
              <Button variant="ghost" onClick={() => setCoords({ x: '0', y: '0', width: String(image.naturalWidth), height: String(image.naturalHeight) })}>Whole image</Button>
            </div>
            {!valid && <p className="mt-3 text-sm text-warn">Enter a crop rectangle within the image dimensions.</p>}
            <div className="mt-4"><Button variant="primary" className="w-full" disabled={!result?.blob} onClick={() => downloadFile(result.blob, `crop.${extension(type)}`)}>Download crop</Button></div>
          </div>
        </div>
      )}
      {result?.error && <div className="mt-4"><Alert tone="warn">{result.error}</Alert></div>}
      {valid && <OutputPreview result={result} width={rect.width} height={rect.height} label="Cropped image" />}
    </Panel>
  );
}

export function ImageToBase64() {
  const [file, setFile] = useState(null);
  const [includePrefix, setIncludePrefix] = useState(true);
  const [dataUrl, setDataUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    setDataUrl('');
    setError('');
    if (!file) return undefined;
    if (file.size > MAX_FILE_SIZE) {
      setError('Images must be 25 MB or smaller.');
      return undefined;
    }
    let cancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (!cancelled) setDataUrl(String(reader.result));
    };
    reader.onerror = () => {
      if (!cancelled) setError('The selected image could not be read.');
    };
    reader.readAsDataURL(file);
    return () => {
      cancelled = true;
      reader.abort();
    };
  }, [file]);
  const output = includePrefix ? dataUrl : dataUrl.split(',')[1] || '';

  return (
    <Panel>
      <ImageInput file={file} onChange={setFile} />
      {error && <div className="mt-3"><Alert tone="warn">{error}</Alert></div>}
      <div className="mt-4 grid items-start gap-4 sm:grid-cols-2">
        {dataUrl ? <img src={dataUrl} alt="Selected image" className="checker mx-auto max-h-64 max-w-full rounded-md border border-line object-contain" /> : <div className="checker grid min-h-48 place-items-center rounded-md border border-line text-sm text-ink3">Image preview</div>}
        <div>
          <label className="flex min-h-10 items-center gap-2.5 text-sm text-ink"><input type="checkbox" checked={includePrefix} onChange={e => setIncludePrefix(e.target.checked)} className="size-4" />Include the data:image/…;base64, prefix</label>
          <p className="mt-2 text-sm text-ink3">{output ? `Encoded size: ${fileSize(new Blob([output]).size)}` : 'Encoded size will appear here.'}</p>
          <div className="mt-3 flex gap-2"><CopyButton value={output} /><Button disabled={!output} onClick={() => downloadFile(new Blob([output], { type: 'text/plain' }), 'image-base64.txt')}>Download .txt</Button></div>
        </div>
      </div>
      <Field label="Output">{p => <textarea {...p} value={output} readOnly placeholder="Base64 output" className="mt-4 h-40 w-full rounded-md border border-line bg-sunken p-3 font-mono text-xs break-all text-ink" />}</Field>
    </Panel>
  );
}
