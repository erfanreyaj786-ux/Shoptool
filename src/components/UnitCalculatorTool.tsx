import React, {useMemo, useState} from 'react';
import {RotateCcw} from 'lucide-react';
import type {ProductUnit, UnitCategory} from '../types/upi';
import {
  calculateStandaloneUnitConversion,
  getUnitDefinition,
  getUnitsByCategory,
  UNIT_CATEGORIES,
} from '../utils/units';

export const UnitCalculatorTool: React.FC = () => {
  const [category, setCategory] = useState<UnitCategory>('weight');
  const [rateUnit, setRateUnit] = useState<ProductUnit>('kg');
  const [baseRate, setBaseRate] = useState('');
  const [mode, setMode] = useState<'by_price' | 'by_quantity'>('by_price');
  const [inputValue, setInputValue] = useState('');
  const [inputUnit, setInputUnit] = useState<ProductUnit>('g');

  const categoryUnits = useMemo(() => getUnitsByCategory(category), [category]);
  const activeRateUnitDef = getUnitDefinition(rateUnit);

  const handleSelectCategory = (nextCat: UnitCategory) => {
    setCategory(nextCat);
    const meta = UNIT_CATEGORIES.find((c) => c.id === nextCat) ?? UNIT_CATEGORIES[0];
    setRateUnit(meta.defaultRateUnit);
    setInputUnit(meta.defaultInputUnit);
    setInputValue('');
  };

  const result = useMemo(
    () =>
      calculateStandaloneUnitConversion({
        category,
        baseRate: Number(baseRate),
        rateUnit,
        mode,
        inputValue: Number(inputValue),
        inputUnit,
      }),
    [category, baseRate, rateUnit, mode, inputValue, inputUnit]
  );

  const handleReset = () => {
    setBaseRate('');
    setInputValue('');
  };

  const isWholePieceInput = category === 'dozen' && mode === 'by_quantity' && inputUnit === 'pc';

  const ratePlaceholder =
    category === 'dozen'
      ? 'e.g., 60'
      : category === 'weight'
        ? 'e.g., 60'
        : category === 'volume'
          ? 'e.g., 80'
          : 'e.g., 120';

  const inputPlaceholder =
    mode === 'by_price'
      ? 'e.g., 20'
      : category === 'dozen'
        ? inputUnit === 'pc'
          ? 'e.g., 4'
          : 'e.g., 2'
        : inputUnit === 'g' || inputUnit === 'ml'
          ? 'e.g., 250'
          : 'e.g., 1.5';

  return (
    <section
      aria-labelledby="unit-calc-heading"
      data-testid="unit-calculator-tool"
      className="card-float rounded-[28px] p-6 sm:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="unit-calc-heading"
            className="font-display text-xl font-bold tracking-[-0.025em] text-[#111827] dark:text-white"
          >
            Unit Calculator
          </h2>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#8DA2BA]">
            Weight, volume, length &amp; darzan calculator.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F7FB] text-[#0A2342] hover:bg-[#DCEEFF] dark:bg-[#09182B] dark:text-[#DCEEFF] dark:hover:bg-[#132C4D] transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Category Tabs (Weight, Volume, Length, Darzan) — pill track */}
      <div
        role="tablist"
        aria-label="Measurement category"
        className="mt-5 grid grid-cols-4 gap-1 rounded-full bg-[#F4F7FB] p-1.5 dark:bg-[#09182B]"
      >
        {UNIT_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectCategory(cat.id)}
              className={`min-h-[40px] rounded-full px-2 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2342]/30 ${
                active
                  ? 'bg-[#0A2342] text-white shadow-sm dark:bg-[#DCEEFF] dark:text-[#0A2342]'
                  : 'text-[#6B7280] hover:text-[#111827] dark:text-[#8DA2BA] dark:hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Direction Switch */}
      <div className="mt-5 flex items-center justify-between gap-2">
        <span className="pl-1 text-xs font-semibold text-[#111827] dark:text-[#DCEEFF]">Mode</span>
        <div
          role="group"
          aria-label="Calculator direction"
          className="inline-flex gap-1 rounded-full bg-[#F4F7FB] p-1 dark:bg-[#09182B]"
        >
          <button
            type="button"
            onClick={() => {
              setMode('by_price');
              setInputValue('');
            }}
            className={`min-h-[36px] rounded-full px-4 py-1 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              mode === 'by_price'
                ? 'bg-[#DCEEFF] text-[#0A2342]'
                : 'text-[#6B7280] hover:text-[#111827] dark:text-[#8DA2BA]'
            }`}
          >
            By Price (₹)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('by_quantity');
              setInputValue('');
            }}
            className={`min-h-[36px] rounded-full px-4 py-1 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              mode === 'by_quantity'
                ? 'bg-[#DCEEFF] text-[#0A2342]'
                : 'text-[#6B7280] hover:text-[#111827] dark:text-[#8DA2BA]'
            }`}
          >
            By Quantity
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="calc-base-rate"
            className="block pl-1 text-xs font-semibold text-[#111827] dark:text-[#DCEEFF]"
          >
            Base Rate (₹ per unit)
          </label>
          <div className="mt-2 flex gap-2.5">
            <div className="relative flex-1">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-bold text-[#0A2342] dark:text-[#DCEEFF]"
              >
                ₹
              </span>
              <input
                id="calc-base-rate"
                type="text"
                inputMode="decimal"
                value={baseRate}
                onChange={(e) => setBaseRate(e.target.value)}
                placeholder={ratePlaceholder}
                className="soft-input block w-full min-h-[50px] rounded-full pl-9 pr-4 py-2 font-mono text-sm font-semibold text-[#111827] placeholder:text-[#9CA3AF] tabular-nums dark:text-white dark:placeholder:text-[#6B829E]"
              />
            </div>

            <select
              id="calc-rate-unit"
              aria-label="Base rate unit"
              value={rateUnit}
              onChange={(e) => setRateUnit(e.target.value as ProductUnit)}
              className="min-h-[50px] min-w-[122px] rounded-full bg-[#F4F7FB] pl-4 pr-6 py-2 text-xs sm:text-sm font-semibold text-[#0A2342] focus:outline-none focus:ring-2 focus:ring-[#0A2342]/20 dark:bg-[#09182B] dark:text-[#DCEEFF] cursor-pointer"
            >
              {categoryUnits.map((u) => (
                <option
                  key={u.id}
                  value={u.id}
                  className="bg-white text-[#111827] dark:bg-[#0E213B] dark:text-white"
                >
                  per {u.shortLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="calc-input-value"
            className="block pl-1 text-xs font-semibold text-[#111827] dark:text-[#DCEEFF]"
          >
            {mode === 'by_price' ? 'Asked Amount (₹)' : 'Desired Quantity'}
          </label>

          {mode === 'by_price' ? (
            <div className="relative mt-2">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-bold text-[#0A2342] dark:text-[#DCEEFF]"
              >
                ₹
              </span>
              <input
                id="calc-input-value"
                type="text"
                inputMode="decimal"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={inputPlaceholder}
                className="soft-input block w-full min-h-[50px] rounded-full pl-9 pr-5 py-2 font-mono text-sm font-semibold text-[#111827] placeholder:text-[#9CA3AF] tabular-nums dark:text-white dark:placeholder:text-[#6B829E]"
              />
            </div>
          ) : (
            <div className="mt-2 flex gap-2.5">
              <input
                id="calc-input-value"
                type="text"
                inputMode={isWholePieceInput ? 'numeric' : 'decimal'}
                value={inputValue}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (isWholePieceInput) {
                    if (raw === '' || /^\d+$/.test(raw)) {
                      setInputValue(raw);
                    }
                  } else {
                    setInputValue(raw);
                  }
                }}
                placeholder={inputPlaceholder}
                className="soft-input block flex-1 min-h-[50px] rounded-full px-5 py-2 font-mono text-sm font-semibold text-[#111827] placeholder:text-[#9CA3AF] tabular-nums dark:text-white dark:placeholder:text-[#6B829E]"
              />
              <select
                id="calc-input-unit"
                aria-label="Quantity unit"
                value={inputUnit}
                onChange={(e) => {
                  const nextUnit = e.target.value as ProductUnit;
                  setInputUnit(nextUnit);
                  if (nextUnit === 'pc' && inputValue && !/^\d+$/.test(inputValue)) {
                    setInputValue('');
                  }
                }}
                className="min-h-[50px] min-w-[106px] rounded-full bg-[#F4F7FB] pl-4 pr-6 py-2 text-xs sm:text-sm font-semibold text-[#0A2342] focus:outline-none focus:ring-2 focus:ring-[#0A2342]/20 dark:bg-[#09182B] dark:text-[#DCEEFF] cursor-pointer"
              >
                {categoryUnits.map((u) => (
                  <option
                    key={u.id}
                    value={u.id}
                    className="bg-white text-[#111827] dark:bg-[#0E213B] dark:text-white"
                  >
                    {u.shortLabel}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Soft Sky Blue Result Card (#DCEEFF) */}
      <div
        data-testid="calc-result"
        className="mt-6 rounded-[24px] bg-[#DCEEFF] p-5 dark:bg-[#132C4D]"
      >
        <p className="text-xs font-medium text-[#0A2342]/75 dark:text-[#DCEEFF]/75">
          {mode === 'by_price' ? 'Quantity to Give' : 'Payable Amount'}
        </p>
        <p
          data-testid="calc-primary-value"
          className="mt-1 font-display text-3xl font-extrabold tracking-[-0.03em] text-[#0A2342] dark:text-white tabular-nums"
        >
          {result.primaryReadout}
        </p>
        {result.valid ? (
          <p className="mt-1 text-xs font-medium text-[#0A2342]/80 dark:text-[#DCEEFF] tabular-nums">
            {result.secondaryReadout}
          </p>
        ) : (
          <p className="mt-1 text-xs text-[#0A2342]/65 dark:text-[#B6CFE8]">
            {result.secondaryReadout ||
              `Enter a rate per ${activeRateUnitDef.shortLabel} and ${
                mode === 'by_price' ? 'rupee amount' : 'quantity'
              }.`}
          </p>
        )}
      </div>
    </section>
  );
};
