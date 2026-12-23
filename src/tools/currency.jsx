import { useEffect, useMemo, useState } from 'react';
import { getCountryDataList } from 'countries-list';
import { Alert, Button, Field, Input, Panel, Select, Stat, Stats } from '../ui.jsx';
import { getCurrencies, getRate, getRates } from '../lib/frankfurter.js';
import { DownloadButton, toCsv } from './common.jsx';

const currencyLabel = currency => `${currency.iso_code} — ${currency.name}`;
const formatNumber = value => value.toLocaleString(undefined, { maximumFractionDigits: 6 });
const getErrorMessage = error => error instanceof Error ? error.message : 'The currency service returned an unexpected response.';
const countryCurrencies = getCountryDataList().reduce((aliases, country) => {
  for (const code of country.currency || []) {
    if (!aliases[code]) aliases[code] = [];
    aliases[code].push(country.name);
  }
  return aliases;
}, {});

const currencyMatches = (currency, query) =>
  (countryCurrencies[currency.iso_code] || []).some(country => country.toLocaleLowerCase().includes(query));

function CurrencyPicker({ id, 'aria-describedby': describedBy, currencies, value, onSelect, disabled, label }) {
  const [query, setQuery] = useState('');
  const matchingCurrencies = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return currencies.filter(currency => !normalizedQuery || currencyMatches(currency, normalizedQuery));
  }, [currencies, query]);
  const options = matchingCurrencies.some(currency => currency.iso_code === value)
    ? matchingCurrencies
    : [...currencies.filter(currency => currency.iso_code === value), ...matchingCurrencies];

  const search = event => {
    const nextQuery = event.target.value;
    const normalizedQuery = nextQuery.trim().toLocaleLowerCase();
    setQuery(nextQuery);
    if (!normalizedQuery) return;
    const exactMatches = currencies.filter(currency =>
      (countryCurrencies[currency.iso_code] || []).some(country => country.toLocaleLowerCase() === normalizedQuery)
    );
    if (exactMatches.length === 1) onSelect(exactMatches[0].iso_code);
  };

  return (
    <div className="space-y-2">
      <Input
        id={id}
        aria-describedby={describedBy}
        type="search"
        value={query}
        onChange={search}
        placeholder="Search by country name"
        autoComplete="off"
        disabled={disabled}
      />
      <Select aria-label={`${label} currency`} value={value} onChange={event => onSelect(event.target.value)} disabled={disabled}>
        {options.map(currency => <option key={currency.iso_code} value={currency.iso_code}>{currencyLabel(currency)}</option>)}
      </Select>
      {query && matchingCurrencies.length === 0 && (
        <p className="text-xs text-ink3" role="status">No matching currencies.</p>
      )}
    </div>
  );
}

export function CurrencyConverter() {
  const [currencies, setCurrencies] = useState([]);
  const [currencyError, setCurrencyError] = useState('');
  const [base, setBase] = useState('USD');
  const [quote, setQuote] = useState('EUR');
  const [amount, setAmount] = useState('1');
  const [date, setDate] = useState('');
  const [rate, setRate] = useState(null);
  const [loadingCurrencies, setLoadingCurrencies] = useState(true);
  const [loadingRate, setLoadingRate] = useState(false);
  const [rateError, setRateError] = useState('');

  useEffect(() => {
    let active = true;
    getCurrencies().then(items => {
      if (active) {
        setCurrencies(items.sort((a, b) => a.iso_code.localeCompare(b.iso_code)));
        setCurrencyError('');
      }
    }).catch(error => {
      if (active) setCurrencyError(getErrorMessage(error));
    }).finally(() => {
      if (active) setLoadingCurrencies(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setRate(null);
    setRateError('');
    if (!base || !quote) return () => { active = false; };
    if (base === quote) {
      setRate({ base, quote, date, rate: 1 });
      setLoadingRate(false);
      return () => { active = false; };
    }
    setLoadingRate(true);
    getRate(base, quote, date).then(result => {
      if (!Number.isFinite(result.rate)) throw new Error('The currency service did not return a valid rate.');
      if (active) setRate(result);
    }).catch(error => {
      if (active) setRateError(getErrorMessage(error));
    }).finally(() => {
      if (active) setLoadingRate(false);
    });
    return () => { active = false; };
  }, [base, quote, date]);

  const amountValue = amount === '' ? null : Number(amount);
  const converted = rate && amountValue !== null && Number.isFinite(amountValue) && amountValue >= 0 ? amountValue * rate.rate : null;
  const canFormatCurrency = code => {
    try {
      new Intl.NumberFormat(undefined, { style: 'currency', currency: code });
      return true;
    } catch {
      return false;
    }
  };
  const result = converted === null || !Number.isFinite(converted)
    ? null
    : canFormatCurrency(quote)
      ? new Intl.NumberFormat(undefined, { style: 'currency', currency: quote, maximumFractionDigits: 6 }).format(converted)
      : `${formatNumber(converted)} ${quote}`;

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Amount">{p => <Input {...p} type="number" min="0" step="any" value={amount} onChange={e => setAmount(e.target.value)} />}</Field>
        <Field label="Rate date" hint="Leave blank for the latest available rate.">{p => <Input {...p} type="date" value={date} onChange={e => setDate(e.target.value)} />}</Field>
        <Field label="From">{p => <CurrencyPicker {...p} currencies={currencies} value={base} onSelect={setBase} disabled={loadingCurrencies || currencies.length === 0} label="From" />}</Field>
        <Field label="To">{p => <CurrencyPicker {...p} currencies={currencies} value={quote} onSelect={setQuote} disabled={loadingCurrencies || currencies.length === 0} label="To" />}</Field>
      </div>
      {loadingCurrencies && <p className="mt-4 text-sm text-ink3">Loading supported currencies…</p>}
      {currencyError && <div className="mt-4"><Alert tone="warn">Could not load currencies: {currencyError}</Alert></div>}
      {rateError && <div className="mt-4"><Alert tone="warn">{rateError}</Alert></div>}
      {loadingRate && <p className="mt-4 text-sm text-ink3" role="status">Loading exchange rate…</p>}
      {result !== null && rate && (
        <div className="mt-5">
          <Stats>
            <Stat wide label="Converted amount" value={result} sub={`${formatNumber(amountValue)} ${base} × ${rate.rate} ${quote} per ${base}`} />
          </Stats>
          <p className="mt-2 text-xs text-ink3">{base === quote ? 'No external rate lookup was needed.' : `Rate date: ${rate.date}. Rates are provided by Frankfurter and may not be real-time.`}</p>
          <div className="mt-4 flex justify-end"><DownloadButton data={toCsv([['Metric', 'Value'], ['Amount', amountValue], ['From', base], ['To', quote], ['Exchange rate', rate.rate], ['Rate date', rate.date], ['Converted amount', converted]])} filename="currency-conversion.csv" /></div>
        </div>
      )}
      {amount !== '' && (!Number.isFinite(amountValue) || amountValue < 0) && <div className="mt-4"><Alert tone="warn">Enter a non-negative amount.</Alert></div>}
    </Panel>
  );
}

export function ExchangeRates() {
  const [currencies, setCurrencies] = useState([]);
  const [base, setBase] = useState('USD');
  const [date, setDate] = useState('');
  const [search, setSearch] = useState('');
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rateDate, setRateDate] = useState('');

  useEffect(() => {
    let active = true;
    getCurrencies().then(items => {
      if (active) setCurrencies(items.sort((a, b) => a.iso_code.localeCompare(b.iso_code)));
    }).catch(error => {
      if (active) setError(getErrorMessage(error));
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getRates(base, date).then(items => {
      if (!Array.isArray(items)) throw new Error('The currency service returned an unexpected rates response.');
      if (active) {
        setRates(items.filter(item => item.base === base && Number.isFinite(item.rate)));
        setRateDate(items[0]?.date || date || '');
      }
    }).catch(error => {
      if (active) {
        setRates([]);
        setError(getErrorMessage(error));
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [base, date]);

  const filteredRates = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return rates.filter(item => {
      if (item.quote === base) return false;
      if (!query) return true;
      const currency = currencies.find(value => value.iso_code === item.quote);
      return item.quote.toLocaleLowerCase().includes(query) || currency?.name.toLocaleLowerCase().includes(query);
    });
  }, [rates, currencies, base, search]);

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Base currency">{p => <CurrencyPicker {...p} currencies={currencies} value={base} onSelect={setBase} disabled={!currencies.length} label="Base" />}</Field>
        <Field label="Rate date" hint="Leave blank for the latest available rates.">{p => <Input {...p} type="date" value={date} onChange={e => setDate(e.target.value)} />}</Field>
        <Field label="Search currencies">{p => <Input {...p} type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by currency name or code" />}</Field>
      </div>
      {loading && <p className="mt-4 text-sm text-ink3" role="status">Loading exchange rates…</p>}
      {error && <div className="mt-4"><Alert tone="warn">{error}</Alert></div>}
      {!loading && !error && (
        <div className="mt-5">
          {rateDate && <p className="mb-3 text-sm text-ink3">Rates for {rateDate}, per 1 {base}.</p>}
          {filteredRates.length ? (
            <div>
              <div className="max-h-[32rem] overflow-auto rounded-md border border-line">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 bg-sunken text-ink2"><tr><th className="px-3 py-2 font-medium">Currency</th><th className="px-3 py-2 font-medium">Name</th><th className="px-3 py-2 text-right font-medium">Rate</th></tr></thead>
                  <tbody>
                    {filteredRates.map(item => (
                      <tr key={item.quote} className="border-t border-line">
                        <td className="px-3 py-2 font-mono">{item.quote}</td>
                        <td className="px-3 py-2">{currencies.find(currency => currency.iso_code === item.quote)?.name || item.quote}</td>
                        <td className="px-3 py-2 text-right font-mono">{formatNumber(item.rate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex justify-end"><DownloadButton data={toCsv([['Base', base], ['Rate date', rateDate], [], ['Currency', 'Name', 'Rate'], ...filteredRates.map(item => [item.quote, currencies.find(currency => currency.iso_code === item.quote)?.name || item.quote, item.rate])])} filename="exchange-rates.csv" /></div>
            </div>
          ) : <p className="text-sm text-ink3">{search ? 'No matching currencies.' : 'No rates are available for this base and date.'}</p>}
        </div>
      )}
      <p className="mt-4 text-xs text-ink3">Rates are supplied by Frankfurter. Historical availability and update times depend on the source.</p>
    </Panel>
  );
}
