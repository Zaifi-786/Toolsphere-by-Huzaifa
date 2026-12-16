import { useState } from 'react';
import { Alert, Button, Field, Input, Panel, Select, Stat, Stats } from '../ui.jsx';
import { DownloadButton, toCsv } from './common.jsx';

const fmt = value => value.toLocaleString(undefined, { maximumFractionDigits: 6 });
const fmtMoney = value => value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const plural = (value, unit) => `${value} ${unit}${value === 1 ? '' : 's'}`;
const dateFromInput = value => value ? new Date(`${value}T00:00:00Z`) : null;
const dateInputValue = date => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
const isValidDate = date => date instanceof Date && Number.isFinite(date.getTime());
const utcDate = (year, month, day) => new Date(Date.UTC(year, month, day));
const addMonthsClamped = (date, months) => {
  const monthIndex = date.getUTCMonth() + months;
  const year = date.getUTCFullYear() + Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return utcDate(year, month, Math.min(date.getUTCDate(), lastDay));
};
const birthdayInYear = (birth, year) => (
  birth.getUTCMonth() === 1 && birth.getUTCDate() === 29 && new Date(Date.UTC(year, 1, 29)).getUTCMonth() !== 1
    ? utcDate(year, 2, 1)
    : utcDate(year, birth.getUTCMonth(), birth.getUTCDate())
);

export function AgeCalculator() {
  const [birthValue, setBirthValue] = useState('');
  const [ageOnValue, setAgeOnValue] = useState(() => dateInputValue(new Date()));
  const birth = dateFromInput(birthValue);
  const ageOn = dateFromInput(ageOnValue);
  let result = null;
  let error = '';

  if (birthValue && ageOnValue) {
    if (!isValidDate(birth) || !isValidDate(ageOn)) error = 'Enter valid dates.';
    else if (birth > ageOn) error = 'Date of birth cannot be after the age-on date.';
    else {
      let years = ageOn.getUTCFullYear() - birth.getUTCFullYear();
      if (ageOn < birthdayInYear(birth, ageOn.getUTCFullYear())) years -= 1;
      const yearCursor = birthdayInYear(birth, birth.getUTCFullYear() + years);
      let months = (ageOn.getUTCFullYear() - yearCursor.getUTCFullYear()) * 12
        + ageOn.getUTCMonth() - yearCursor.getUTCMonth();
      if (ageOn.getUTCDate() < yearCursor.getUTCDate()) months -= 1;
      const monthCursor = addMonthsClamped(yearCursor, months);
      const days = Math.round((ageOn - monthCursor) / 86400000);
      let nextBirthday = birthdayInYear(birth, ageOn.getUTCFullYear());
      if (nextBirthday <= ageOn) nextBirthday = birthdayInYear(birth, ageOn.getUTCFullYear() + 1);
      const daysUntilBirthday = Math.round((nextBirthday - ageOn) / 86400000);
      result = { years, months, days, daysUntilBirthday };
    }
  }

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of birth">{p => <Input {...p} type="date" value={birthValue} onChange={e => setBirthValue(e.target.value)} />}</Field>
        <Field label="Age on">{p => <Input {...p} type="date" value={ageOnValue} onChange={e => setAgeOnValue(e.target.value)} />}</Field>
      </div>
      <div className="mt-5" aria-live="polite">
        {error && <Alert tone="warn">{error}</Alert>}
        {result && (
          <Stats>
            <Stat wide label="Age" value={`${plural(result.years, 'year')}, ${plural(result.months, 'month')}, ${plural(result.days, 'day')}`} />
            <Stat wide label="Days until next birthday" value={fmt(result.daysUntilBirthday)} />
          </Stats>
        )}
      </div>
      {result && <div className="mt-4 flex justify-end"><DownloadButton data={toCsv([['Metric', 'Value'], ['Date of birth', birthValue], ['Age on', ageOnValue], ['Age', `${result.years} years, ${result.months} months, ${result.days} days`], ['Days until next birthday', result.daysUntilBirthday]])} filename="age-calculation.csv" /></div>}
    </Panel>
  );
}

export function BmiCalculator() {
  const [units, setUnits] = useState('metric');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  let bmi = null;
  let error = '';

  if (height !== '' && weight !== '') {
    const heightValue = Number(height);
    const weightValue = Number(weight);
    if (!Number.isFinite(heightValue) || !Number.isFinite(weightValue) || heightValue <= 0 || weightValue <= 0) {
      error = 'Enter a height and weight greater than zero.';
    } else {
      bmi = units === 'metric'
        ? weightValue / ((heightValue / 100) ** 2)
        : (703.06957964 * weightValue) / (heightValue ** 2);
      if (!Number.isFinite(bmi)) {
        bmi = null;
        error = 'These values are outside the calculation range.';
      }
    }
  }

  const range = bmi === null ? '' : bmi < 18.5 ? 'Underweight'
    : bmi < 25 ? 'Healthy weight'
      : bmi < 30 ? 'Overweight' : 'Obesity';

  const changeUnits = nextUnits => {
    if (nextUnits !== units) {
      const factor = nextUnits === 'imperial' ? 1 / 2.54 : 2.54;
      if (height !== '' && Number.isFinite(Number(height))) setHeight(fmt(Number(height) * factor));
      if (weight !== '' && Number.isFinite(Number(weight))) {
        setWeight(fmt(Number(weight) * (nextUnits === 'imperial' ? 2.2046226218 : 1 / 2.2046226218)));
      }
      setUnits(nextUnits);
    }
  };

  return (
    <Panel>
      <Field label="Units">
        {p => (
          <Select {...p} value={units} onChange={e => changeUnits(e.target.value)}>
            <option value="metric">Metric (cm, kg)</option>
            <option value="imperial">Imperial (in, lb)</option>
          </Select>
        )}
      </Field>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label={`Height (${units === 'metric' ? 'cm' : 'in'})`}>{p => <Input {...p} type="number" min="0" step="any" value={height} onChange={e => setHeight(e.target.value)} />}</Field>
        <Field label={`Weight (${units === 'metric' ? 'kg' : 'lb'})`}>{p => <Input {...p} type="number" min="0" step="any" value={weight} onChange={e => setWeight(e.target.value)} />}</Field>
      </div>
      <div className="mt-5" aria-live="polite">
        {error && <Alert tone="warn">{error}</Alert>}
        {bmi !== null && <Stats><Stat label="BMI" value={fmt(bmi)} /><Stat label="Adult category" value={range} /></Stats>}
      </div>
      {bmi !== null && <div className="mt-4 flex justify-end"><DownloadButton data={toCsv([['Metric', 'Value'], ['Units', units], ['Height', height], ['Weight', weight], ['BMI', fmt(bmi)], ['Adult category', range]])} filename="bmi-results.csv" /></div>}
      <div className="mt-4"><Alert tone="warn">BMI is a screening number, not a diagnosis. Adult categories may not apply to children.</Alert></div>
    </Panel>
  );
}

export function PercentageCalculator() {
  const [mode, setMode] = useState('of');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const labels = {
    of: ['Percentage (%)', 'Number'],
    change: ['Old value', 'New value'],
    percent: ['Value', 'Total'],
  };
  const [labelA, labelB] = labels[mode];
  let result = null;
  let error = '';
  let formula = '';

  if (a !== '' && b !== '') {
    const x = Number(a);
    const y = Number(b);
    if (!Number.isFinite(x) || !Number.isFinite(y)) error = 'Enter valid numbers.';
    else if (mode === 'of') {
      result = (x / 100) * y;
      formula = `${fmt(x)} ÷ 100 × ${fmt(y)}`;
    } else if (mode === 'change') {
      if (x === 0) error = 'Percentage change from zero is undefined.';
      else {
        result = ((y - x) / Math.abs(x)) * 100;
        formula = `(${fmt(y)} − ${fmt(x)}) ÷ |${fmt(x)}| × 100`;
      }
    } else if (y === 0) error = 'Total cannot be zero.';
    else {
      result = (x / y) * 100;
      formula = `${fmt(x)} ÷ ${fmt(y)} × 100`;
    }
    if (result !== null && !Number.isFinite(result)) {
      result = null;
      error = 'The result is outside the calculation range.';
    }
  }

  return (
    <Panel>
      <Field label="What do you want to find?">
        {p => (
          <Select {...p} value={mode} onChange={e => { setMode(e.target.value); setA(''); setB(''); }}>
            <option value="of">X% of a number</option>
            <option value="change">Percentage change</option>
            <option value="percent">X is what % of Y</option>
          </Select>
        )}
      </Field>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label={labelA}>{p => <Input {...p} type="number" step="any" value={a} onChange={e => setA(e.target.value)} />}</Field>
        <Field label={labelB}>{p => <Input {...p} type="number" step="any" value={b} onChange={e => setB(e.target.value)} />}</Field>
      </div>
      <div className="mt-4"><Button onClick={() => { setA(''); setB(''); }}>Reset</Button></div>
      <div className="mt-5" aria-live="polite">
        {error && <Alert tone="warn">{error}</Alert>}
        {result !== null && <Stats><Stat wide label="Result" value={`${fmt(result)}${mode === 'of' ? '' : '%'}`} sub={`Formula: ${formula}`} /></Stats>}
      </div>
      {result !== null && <div className="mt-4 flex justify-end"><DownloadButton data={toCsv([['Metric', 'Value'], [labelA, a], [labelB, b], ['Formula', formula], ['Result', `${fmt(result)}${mode === 'of' ? '' : '%'}`]])} filename="percentage-calculation.csv" /></div>}
    </Panel>
  );
}

export function LoanCalculator() {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [term, setTerm] = useState('');
  const [termUnit, setTermUnit] = useState('years');
  const [currency, setCurrency] = useState('$');
  let result = null;
  let error = '';

  if (amount !== '' && rate !== '' && term !== '') {
    const principal = Number(amount);
    const annualRate = Number(rate);
    const termValue = Number(term);
    const months = termValue * (termUnit === 'years' ? 12 : 1);
    if (![principal, annualRate, termValue].every(Number.isFinite)) error = 'Enter valid numbers.';
    else if (principal <= 0 || annualRate < 0 || termValue <= 0 || !Number.isInteger(months)) {
      error = 'Enter a positive loan amount and term, a non-negative rate, and a whole number of months.';
    } else {
      const monthlyRate = annualRate / 1200;
      const payment = monthlyRate === 0
        ? principal / months
        : principal * monthlyRate / (1 - (1 + monthlyRate) ** -months);
      const total = payment * months;
      if (![payment, total].every(Number.isFinite)) error = 'These values are outside the calculation range.';
      else result = { payment, total, interest: total - principal };
    }
  }

  const currencyPrefix = currency.trim();
  const money = value => `${currencyPrefix}${fmtMoney(value)}`;

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Loan amount">{p => <Input {...p} type="number" min="0" step="any" placeholder="100000" value={amount} onChange={e => setAmount(e.target.value)} />}</Field>
        <Field label="Annual interest rate (%)">{p => <Input {...p} type="number" min="0" step="any" placeholder="8" value={rate} onChange={e => setRate(e.target.value)} />}</Field>
        <Field label="Term">{p => <Input {...p} type="number" min="1" step="any" placeholder={termUnit === 'years' ? '5' : '60'} value={term} onChange={e => setTerm(e.target.value)} />}</Field>
        <Field label="Term unit">
          {p => (
            <Select {...p} value={termUnit} onChange={e => setTermUnit(e.target.value)}>
              <option value="years">Years</option>
              <option value="months">Months</option>
            </Select>
          )}
        </Field>
        <Field label="Currency symbol (optional)">{p => <Input {...p} maxLength={4} value={currency} onChange={e => setCurrency(e.target.value)} placeholder="$" />}</Field>
      </div>
      <div className="mt-5" aria-live="polite">
        {error && <Alert tone="warn">{error}</Alert>}
        {result && (
          <Stats>
            <Stat label="Monthly payment" value={money(result.payment)} />
            <Stat label="Total interest" value={money(result.interest)} />
            <Stat wide label="Total repayment" value={money(result.total)} />
          </Stats>
        )}
      </div>
      {result && <div className="mt-4 flex justify-end"><DownloadButton data={toCsv([['Metric', 'Value'], ['Loan amount', amount], ['Annual interest rate (%)', rate], ['Term', `${term} ${termUnit}`], ['Monthly payment', money(result.payment)], ['Total interest', money(result.interest)], ['Total repayment', money(result.total)]])} filename="loan-calculation.csv" /></div>}
    </Panel>
  );
}

export function GstCalculator() {
  const [direction, setDirection] = useState('add');
  const [price, setPrice] = useState('');
  const [rate, setRate] = useState('');
  let result = null;
  let error = '';

  if (price !== '' && rate !== '') {
    const amount = Number(price);
    const taxRate = Number(rate);
    if (!Number.isFinite(amount) || !Number.isFinite(taxRate)) error = 'Enter valid numbers.';
    else if (amount < 0 || taxRate < 0) error = 'Price and tax rate cannot be negative.';
    else {
      const factor = taxRate / 100;
      const net = direction === 'add' ? amount : amount / (1 + factor);
      const gross = direction === 'add' ? amount * (1 + factor) : amount;
      const tax = gross - net;
      if (![net, tax, gross].every(Number.isFinite)) error = 'These values are outside the calculation range.';
      else result = { net, tax, gross };
    }
  }

  return (
    <Panel>
      <Field label="Direction">
        {p => (
          <Select {...p} value={direction} onChange={e => setDirection(e.target.value)}>
            <option value="add">Add tax</option>
            <option value="remove">Remove tax</option>
          </Select>
        )}
      </Field>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label={direction === 'add' ? 'Price before tax (net)' : 'Price including tax (gross)'}>
          {p => <Input {...p} type="number" min="0" step="any" placeholder="1000" value={price} onChange={e => setPrice(e.target.value)} />}
        </Field>
        <Field label="Tax rate (%)">{p => <Input {...p} type="number" min="0" step="any" placeholder="18" value={rate} onChange={e => setRate(e.target.value)} />}</Field>
      </div>
      <div className="mt-5" aria-live="polite">
        {error && <Alert tone="warn">{error}</Alert>}
        {result && (
          <Stats>
            <Stat label="Net price" value={fmtMoney(result.net)} />
            <Stat label="Tax amount" value={fmtMoney(result.tax)} />
            <Stat wide label="Gross price" value={fmtMoney(result.gross)} />
          </Stats>
        )}
      </div>
      {result && <div className="mt-4 flex justify-end"><DownloadButton data={toCsv([['Metric', 'Value'], ['Direction', direction === 'add' ? 'Add tax' : 'Remove tax'], ['Input price', price], ['Tax rate (%)', rate], ['Net price', fmtMoney(result.net)], ['Tax amount', fmtMoney(result.tax)], ['Gross price', fmtMoney(result.gross)]])} filename="tax-calculation.csv" /></div>}
    </Panel>
  );
}
