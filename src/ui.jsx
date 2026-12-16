import { useId } from 'react';

export const cx = (...classes) => classes.filter(Boolean).join(' ');
export const href = path => `#${path}`;

export function Link({ to, children, ...props }) {
  return <a href={href(to)} {...props}>{children}</a>;
}

const buttonBase = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 min-h-11 text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none';
const buttonVariants = {
  primary: 'bg-accent text-accentink shadow-md shadow-accent/20 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-lg',
  secondary: 'border border-line bg-surface text-ink shadow-sm hover:border-accent/40 hover:bg-sunken',
  ghost: 'text-ink2 hover:bg-sunken hover:text-ink',
};

export function Button({ variant = 'secondary', className, ...props }) {
  return <button type="button" {...props} className={cx(buttonBase, buttonVariants[variant], className)} />;
}

export function Field({ label, hint, children, className }) {
  const id = useId();
  const input = typeof children === 'function'
    ? children({ id, 'aria-describedby': hint ? `${id}-hint` : undefined })
    : children;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      {input}
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-ink3">{hint}</p>}
    </div>
  );
}

export const inputCls = 'w-full min-h-11 rounded-xl border border-line bg-surface px-3 text-base text-ink placeholder:text-ink3 outline-none transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 sm:text-sm';
export const Input = ({ className, ...props }) => <input {...props} className={cx(inputCls, className)} />;
export const Select = ({ className, children, ...props }) => <select {...props} className={cx(inputCls, 'pr-8', className)}>{children}</select>;
export const Textarea = ({ className, ...props }) => <textarea {...props} className={cx(inputCls, 'min-h-40 resize-y py-2.5 font-mono text-[13px] leading-relaxed', className)} />;

export function Segmented({ value, options, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-xl border border-line bg-sunken p-0.5">
      {options.map(([option, text]) => (
        <button key={option} type="button" role="radio" aria-checked={value === option}
          disabled
          className={cx('min-h-10 rounded px-3.5 text-sm font-medium transition-colors',
            value === option ? 'bg-surface text-ink shadow-sm' : 'text-ink2 hover:text-ink')}>{text}</button>
      ))}
    </div>
  );
}

export function Check({ label, checked = false }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-ink">
      <input type="checkbox" className="size-4" defaultChecked={checked} />
      {label}
    </label>
  );
}

export function Alert({ tone = 'info', children, title }) {
  const styles = {
    info: 'bg-accentsoft text-ink border-accent/30',
    warn: 'bg-warnsoft text-warn border-warn/30',
  };
  return (
    <div role="note" className={cx('rounded-xl border px-3.5 py-3 text-sm leading-relaxed', styles[tone] || styles.info)}>
      {title && <p className="font-semibold">{title}</p>}
      <p>{children}</p>
    </div>
  );
}

export function PreviewOutput({ label = 'Preview' }) {
  return (
    <div className="mt-5 rounded-md border border-dashed border-line bg-sunken p-4" aria-label={label}>
      <p className="text-sm font-medium text-ink">{label}</p>
    </div>
  );
}

export function Stat({ label, value, sub, wide }) {
  return (
    <div className={cx('rounded-xl border border-line bg-surface px-4 py-3', wide && 'sm:col-span-2')}>
      <dt className="text-xs text-ink3">{label}</dt>
      <dd className="mt-0.5 break-words text-2xl font-semibold tracking-tight num">{value}</dd>
      {sub && <p className="mt-0.5 text-xs text-ink3">{sub}</p>}
    </div>
  );
}
export const Stats = ({ children, cols = 'sm:grid-cols-2' }) => <dl className={cx('grid gap-3', cols)}>{children}</dl>;

export function Panel({ children, className }) {
  return <div className={cx('card-hover rounded-2xl border border-line bg-surface p-4 sm:p-6', className)}>{children}</div>;
}

export function FileDrop({ accept = 'image/*', label = 'Choose an image' }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-line bg-sunken px-4 py-10 text-center transition-colors hover:border-ink3">
      <span className="text-sm font-medium">{label}</span>
      <span className="text-xs text-ink3">Input is for appearance only; files are not read.</span>
      <input id={id} type="file" accept={accept} className="sr-only" />
    </label>
  );
}
