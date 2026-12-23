import { API } from '../config.jsx';

async function get(path) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), API.timeoutMs);
  try {
    const res = await fetch(API.frankfurter.replace(/\/+$/u, '') + path, { signal: ctrl.signal });
    if (!res.ok) throw new Error(res.status === 404 ? 'No rate for this pair or date.' : 'Rate service error. Try again.');
    return await res.json();
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('The rate service took too long.');
    if (e instanceof TypeError) throw new Error('Could not reach the rate service. Check your connection.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export const getRate = async (base, quote, date) => {
  const invertRate = quote === 'EUR' && base !== 'EUR';
  const lookupBase = invertRate ? quote : base;
  const lookupQuote = invertRate ? base : quote;
  const result = await get(`/rate/${lookupBase}/${lookupQuote}` + (date ? `?date=${date}` : ''));
  return invertRate ? { ...result, base, quote, rate: 1 / result.rate } : result;
};

export const getCurrencies = async () =>
  (await get('/currencies')).filter(c => c.type === 'currency');

export const getRates = (base, date) => {
  const params = new URLSearchParams({ base });
  if (date) params.set('date', date);
  return get(`/rates?${params.toString()}`);
};