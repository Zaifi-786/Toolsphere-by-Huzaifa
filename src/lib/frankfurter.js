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

export const getRate = (base, quote, date) =>
  get(`/rate/${base}/${quote}` + (date ? `?date=${date}` : ''));

export const getCurrencies = async () =>
  (await get('/currencies')).filter(c => c.type === 'currency');

export const getRates = (base, date) => {
  const params = new URLSearchParams({ base });
  if (date) params.set('date', date);
  return get(`/rates?${params.toString()}`);
};