import type {ProductUnit, UnitCategory} from '../types/upi';
import {formatINR} from './upi';

export interface UnitDefinition {
  id: ProductUnit;
  category: UnitCategory;
  label: string;
  shortLabel: string;
  pluralLabel: string;
  /** Factor relative to the smallest unit in its category (g for weight, ml for volume, cm for length, pc for dozen). */
  toSmallestFactor: number;
  subUnitLabel?: string;
  subUnitFactor?: number;
  step: number;
}

export const UNIT_CATEGORIES: Array<{
  id: UnitCategory;
  label: string;
  defaultRateUnit: ProductUnit;
  defaultInputUnit: ProductUnit;
}> = [
  {id: 'weight', label: 'Weight', defaultRateUnit: 'kg', defaultInputUnit: 'g'},
  {id: 'volume', label: 'Volume', defaultRateUnit: 'liter', defaultInputUnit: 'ml'},
  {id: 'length', label: 'Length', defaultRateUnit: 'meter', defaultInputUnit: 'cm'},
  {id: 'dozen', label: 'Darzan', defaultRateUnit: 'dozen', defaultInputUnit: 'pc'},
];

export const PRODUCT_UNITS: UnitDefinition[] = [
  // Weight (common dukaan & mandi units)
  {
    id: 'kg',
    category: 'weight',
    label: 'Kilogram (kg)',
    shortLabel: 'kg',
    pluralLabel: 'kg',
    toSmallestFactor: 1000,
    subUnitLabel: 'g',
    subUnitFactor: 1000,
    step: 0.25,
  },
  {
    id: 'g',
    category: 'weight',
    label: 'Gram (g)',
    shortLabel: 'g',
    pluralLabel: 'g',
    toSmallestFactor: 1,
    step: 50,
  },
  {
    id: 'pao',
    category: 'weight',
    label: 'Pao (250 g)',
    shortLabel: 'pao',
    pluralLabel: 'pao',
    toSmallestFactor: 250,
    subUnitLabel: 'g',
    subUnitFactor: 250,
    step: 1,
  },
  {
    id: 'quintal',
    category: 'weight',
    label: 'Quintal (100 kg)',
    shortLabel: 'quintal',
    pluralLabel: 'quintal',
    toSmallestFactor: 100000,
    subUnitLabel: 'kg',
    subUnitFactor: 100,
    step: 1,
  },

  // Volume
  {
    id: 'liter',
    category: 'volume',
    label: 'Liter (L)',
    shortLabel: 'L',
    pluralLabel: 'L',
    toSmallestFactor: 1000,
    subUnitLabel: 'ml',
    subUnitFactor: 1000,
    step: 0.25,
  },
  {
    id: 'ml',
    category: 'volume',
    label: 'Milliliter (ml)',
    shortLabel: 'ml',
    pluralLabel: 'ml',
    toSmallestFactor: 1,
    step: 100,
  },

  // Length (cloth, hardware, pipe, rope dukaan units)
  {
    id: 'meter',
    category: 'length',
    label: 'Meter (m)',
    shortLabel: 'm',
    pluralLabel: 'm',
    toSmallestFactor: 100,
    subUnitLabel: 'cm',
    subUnitFactor: 100,
    step: 0.5,
  },
  {
    id: 'cm',
    category: 'length',
    label: 'Centimeter (cm)',
    shortLabel: 'cm',
    pluralLabel: 'cm',
    toSmallestFactor: 1,
    step: 10,
  },
  {
    id: 'ft',
    category: 'length',
    label: 'Foot (ft)',
    shortLabel: 'ft',
    pluralLabel: 'ft',
    toSmallestFactor: 30.48,
    subUnitLabel: 'in',
    subUnitFactor: 12,
    step: 1,
  },
  {
    id: 'inch',
    category: 'length',
    label: 'Inch (in)',
    shortLabel: 'in',
    pluralLabel: 'in',
    toSmallestFactor: 2.54,
    step: 1,
  },
  {
    id: 'gaj',
    category: 'length',
    label: 'Gaj / Yard (gaj)',
    shortLabel: 'gaj',
    pluralLabel: 'gaj',
    toSmallestFactor: 91.44,
    subUnitLabel: 'ft',
    subUnitFactor: 3,
    step: 1,
  },
  {
    id: 'km',
    category: 'length',
    label: 'Kilometer (km)',
    shortLabel: 'km',
    pluralLabel: 'km',
    toSmallestFactor: 100000,
    subUnitLabel: 'm',
    subUnitFactor: 1000,
    step: 0.5,
  },

  // Dozen / Darzan & wholesale count units
  {
    id: 'dozen',
    category: 'dozen',
    label: 'Darzan (12 pcs)',
    shortLabel: 'darzan',
    pluralLabel: 'darzan',
    toSmallestFactor: 12,
    subUnitLabel: 'pcs',
    subUnitFactor: 12,
    step: 1,
  },
  {
    id: 'half_dozen',
    category: 'dozen',
    label: 'Adha Darzan (6 pcs)',
    shortLabel: '½ darzan',
    pluralLabel: '½ darzan',
    toSmallestFactor: 6,
    subUnitLabel: 'pcs',
    subUnitFactor: 6,
    step: 1,
  },
  {
    id: 'pc',
    category: 'dozen',
    label: 'Piece (nag)',
    shortLabel: 'pc',
    pluralLabel: 'pcs',
    toSmallestFactor: 1,
    step: 1,
  },
  {
    id: 'gross',
    category: 'dozen',
    label: 'Gross (144 pcs)',
    shortLabel: 'gross',
    pluralLabel: 'gross',
    toSmallestFactor: 144,
    subUnitLabel: 'darzan',
    subUnitFactor: 12,
    step: 1,
  },
];

export const DEFAULT_PRODUCT_UNIT: ProductUnit = 'kg';

const VALID_UNITS = new Set<ProductUnit>(PRODUCT_UNITS.map((u) => u.id));

export function isValidProductUnit(value: unknown): value is ProductUnit {
  return typeof value === 'string' && VALID_UNITS.has(value as ProductUnit);
}

export function getUnitDefinition(unit?: ProductUnit): UnitDefinition {
  return (
    PRODUCT_UNITS.find((u) => u.id === unit) ??
    PRODUCT_UNITS.find((u) => u.id === DEFAULT_PRODUCT_UNIT)!
  );
}

export function getUnitsByCategory(category: UnitCategory): UnitDefinition[] {
  return PRODUCT_UNITS.filter((u) => u.category === category);
}

export function getCompatibleUnits(unit: ProductUnit): UnitDefinition[] {
  const def = getUnitDefinition(unit);
  return getUnitsByCategory(def.category);
}

export function roundQuantity(qty: number): number {
  if (!Number.isFinite(qty) || qty <= 0) return 0;
  return Math.round(qty * 10000) / 10000;
}

export function roundCurrency(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount * 100) / 100;
}

export function convertQuantityBetweenUnits(
  quantity: number,
  fromUnit: ProductUnit,
  toUnit: ProductUnit
): number {
  if (!Number.isFinite(quantity) || quantity <= 0) return 0;
  if (fromUnit === toUnit) return roundQuantity(quantity);

  const fromDef = getUnitDefinition(fromUnit);
  const toDef = getUnitDefinition(toUnit);
  if (fromDef.category !== toDef.category) {
    return roundQuantity(quantity);
  }

  const inSmallest = quantity * fromDef.toSmallestFactor;
  return roundQuantity(inSmallest / toDef.toSmallestFactor);
}

export function calculateSubtotalFromQty(unitPrice: number, quantity: number): number {
  if (!Number.isFinite(unitPrice) || unitPrice <= 0 || !Number.isFinite(quantity) || quantity <= 0) {
    return 0;
  }
  return roundCurrency(unitPrice * quantity);
}

export function calculateQtyFromTargetPrice(unitPrice: number, targetPrice: number): number {
  if (
    !Number.isFinite(unitPrice) ||
    unitPrice <= 0 ||
    !Number.isFinite(targetPrice) ||
    targetPrice <= 0
  ) {
    return 0;
  }
  return roundQuantity(targetPrice / unitPrice);
}

export function formatTrimmedNumber(num: number, maxDecimals = 2): string {
  if (!Number.isFinite(num)) return '0';
  const fixed = num.toFixed(maxDecimals);
  return fixed.replace(/\.?0+$/, '');
}

export function formatRateWithUnit(price: number, unit: ProductUnit): string {
  const def = getUnitDefinition(unit);
  return `${formatINR(price)} / ${def.shortLabel}`;
}

export function formatQuantityWithUnit(quantity: number, unit: ProductUnit): string {
  const safeQty = roundQuantity(quantity);
  const def = getUnitDefinition(unit);
  const baseText = `${formatTrimmedNumber(safeQty, 3)} ${def.shortLabel}`;

  if (safeQty > 0 && safeQty < 1 && def.subUnitLabel && def.subUnitFactor) {
    const subVal = Math.round(safeQty * def.subUnitFactor * 100) / 100;
    return `${baseText} (${formatTrimmedNumber(subVal, 2)} ${def.subUnitLabel})`;
  }

  if (unit === 'g' && safeQty >= 1000) {
    return `${baseText} (${formatTrimmedNumber(safeQty / 1000, 3)} kg)`;
  }
  if (unit === 'ml' && safeQty >= 1000) {
    return `${baseText} (${formatTrimmedNumber(safeQty / 1000, 3)} L)`;
  }
  if (unit === 'cm' && safeQty >= 100) {
    return `${baseText} (${formatTrimmedNumber(safeQty / 100, 3)} m)`;
  }

  return baseText;
}

export function formatCompactQuantity(quantity: number, unit: ProductUnit): string {
  const safeQty = roundQuantity(quantity);
  const def = getUnitDefinition(unit);

  if (safeQty > 0 && safeQty < 1 && def.subUnitLabel && def.subUnitFactor) {
    const subVal = Math.round(safeQty * def.subUnitFactor * 100) / 100;
    return `${formatTrimmedNumber(subVal, 2)} ${def.subUnitLabel}`;
  }

  return `${formatTrimmedNumber(safeQty, 3)} ${def.shortLabel}`;
}

export interface StandaloneUnitCalcInput {
  category: UnitCategory;
  baseRate: number;
  rateUnit: ProductUnit;
  mode: 'by_price' | 'by_quantity';
  inputValue: number;
  inputUnit?: ProductUnit;
}

export interface StandaloneUnitCalcResult {
  valid: boolean;
  quantityInRateUnit: number;
  payableAmount: number;
  primaryReadout: string;
  secondaryReadout: string;
}

/**
 * Pure two-way calculation engine for the standalone Unit Calculator.
 * Supports Weight (kg, g, pao, quintal), Volume (L, ml), Length (m, cm, ft, in, gaj, km),
 * and Darzan (dozen, half_dozen, pc, gross — always whole pieces in By Price mode!).
 */
export function calculateStandaloneUnitConversion(
  input: StandaloneUnitCalcInput
): StandaloneUnitCalcResult {
  const {category, baseRate, rateUnit, mode, inputValue} = input;
  if (
    !Number.isFinite(baseRate) ||
    baseRate <= 0 ||
    !Number.isFinite(inputValue) ||
    inputValue <= 0
  ) {
    return {
      valid: false,
      quantityInRateUnit: 0,
      payableAmount: 0,
      primaryReadout: '—',
      secondaryReadout: '',
    };
  }

  const rateDef = getUnitDefinition(rateUnit);

  if (mode === 'by_price') {
    // Darzan / count units must always output whole countable pieces (never 0.33 darzan or 2.4 pcs)
    if (category === 'dozen') {
      const perPieceRate = baseRate / rateDef.toSmallestFactor;
      const wholePieces = Math.floor(inputValue / perPieceRate + 1e-9);
      const exactCost = roundCurrency(wholePieces * perPieceRate);
      const remaining = roundCurrency(Math.max(0, inputValue - exactCost));

      if (wholePieces === 0) {
        return {
          valid: true,
          quantityInRateUnit: 0,
          payableAmount: 0,
          primaryReadout: '0 pcs',
          secondaryReadout: `Min 1 pc is ${formatINR(roundCurrency(perPieceRate))} (${formatINR(inputValue)} is short by ${formatINR(roundCurrency(perPieceRate - inputValue))})`,
        };
      }

      const dozens = Math.floor(wholePieces / 12);
      const extraPcs = wholePieces % 12;
      const pieceWord = wholePieces === 1 ? 'pc' : 'pcs';

      let primaryReadout = `${wholePieces} ${pieceWord}`;
      let breakdownParts: string[] = [];

      if (dozens > 0 && extraPcs === 0) {
        primaryReadout = `${dozens} darzan`;
        breakdownParts.push(`${wholePieces} ${pieceWord}`);
      } else if (dozens > 0 && extraPcs > 0) {
        breakdownParts.push(`${dozens} darzan + ${extraPcs} ${extraPcs === 1 ? 'pc' : 'pcs'}`);
      } else if (wholePieces === 6) {
        breakdownParts.push('Adha darzan');
      }

      breakdownParts.push(`${formatINR(exactCost)} (${formatINR(roundCurrency(perPieceRate))}/pc)`);
      if (remaining > 0) {
        breakdownParts.push(`${formatINR(remaining)} left`);
      }

      return {
        valid: true,
        quantityInRateUnit: roundQuantity(wholePieces / rateDef.toSmallestFactor),
        payableAmount: exactCost,
        primaryReadout,
        secondaryReadout: breakdownParts.join(' · '),
      };
    }

    const rawQtyInRateUnit = inputValue / baseRate;
    const qtyInRateUnit = roundQuantity(rawQtyInRateUnit);
    const payableAmount = roundCurrency(inputValue);

    let primaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit, 2)} ${rateDef.shortLabel}`;
    let secondaryReadout = '';

    if (rateUnit === 'quintal' && rawQtyInRateUnit < 1) {
      const kgVal = rawQtyInRateUnit * 100;
      primaryReadout = `${formatTrimmedNumber(kgVal, 2)} kg`;
      secondaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit, 4)} quintal`;
    } else if (rateUnit === 'pao') {
      const grams = rawQtyInRateUnit * 250;
      secondaryReadout =
        grams >= 1000
          ? `${formatTrimmedNumber(grams / 1000, 3)} kg (${formatTrimmedNumber(grams, 0)} g)`
          : `${formatTrimmedNumber(grams, 2)} g`;
    } else if (rawQtyInRateUnit < 1 && rateDef.subUnitLabel && rateDef.subUnitFactor) {
      const subVal = rawQtyInRateUnit * rateDef.subUnitFactor;
      primaryReadout = `${formatTrimmedNumber(subVal, 2)} ${rateDef.subUnitLabel}`;
      secondaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit, 4)} ${rateDef.shortLabel}`;
    } else if (rateUnit === 'g' && rawQtyInRateUnit >= 1000) {
      primaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit / 1000, 3)} kg`;
      secondaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit, 2)} g`;
    } else if (rateUnit === 'ml' && rawQtyInRateUnit >= 1000) {
      primaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit / 1000, 3)} L`;
      secondaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit, 2)} ml`;
    } else if (rateUnit === 'cm' && rawQtyInRateUnit >= 100) {
      primaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit / 100, 3)} m`;
      secondaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit, 2)} cm`;
    } else if (rateUnit === 'inch' && rawQtyInRateUnit >= 12) {
      primaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit / 12, 2)} ft`;
      secondaryReadout = `${formatTrimmedNumber(rawQtyInRateUnit, 2)} in`;
    } else if (rateDef.subUnitLabel && rateDef.subUnitFactor) {
      const subVal = rawQtyInRateUnit * rateDef.subUnitFactor;
      secondaryReadout = `${formatTrimmedNumber(subVal, 2)} ${rateDef.subUnitLabel}`;
    }

    return {
      valid: true,
      quantityInRateUnit: qtyInRateUnit,
      payableAmount,
      primaryReadout,
      secondaryReadout,
    };
  }

  // mode === 'by_quantity'
  const chosenInputUnit = input.inputUnit ?? rateUnit;
  if (chosenInputUnit === 'pc' && !Number.isInteger(inputValue)) {
    return {
      valid: false,
      quantityInRateUnit: 0,
      payableAmount: 0,
      primaryReadout: '—',
      secondaryReadout: 'Enter a whole number for pieces (1, 2, 3...).',
    };
  }

  const fromDef = getUnitDefinition(chosenInputUnit);
  const exactInRateUnit =
    fromDef.category === rateDef.category
      ? (inputValue * fromDef.toSmallestFactor) / rateDef.toSmallestFactor
      : inputValue;
  const convertedQty = convertQuantityBetweenUnits(inputValue, chosenInputUnit, rateUnit);
  const payableAmount = roundCurrency(exactInRateUnit * baseRate);

  const unitText =
    chosenInputUnit === 'pc' ? (inputValue === 1 ? 'pc' : 'pcs') : fromDef.shortLabel;
  const inputLabel = `${formatTrimmedNumber(inputValue, 3)} ${unitText}`;

  let conversionHint = '';
  if (category === 'dozen' && chosenInputUnit !== 'pc') {
    const pcsTotal = roundQuantity(inputValue * fromDef.toSmallestFactor);
    conversionHint = ` (${formatTrimmedNumber(pcsTotal, 2)} pcs)`;
  } else if (chosenInputUnit !== rateUnit) {
    conversionHint = ` (${formatTrimmedNumber(exactInRateUnit, 4)} ${rateDef.shortLabel})`;
  }

  const secondaryReadout = `${inputLabel}${conversionHint} @ ${formatRateWithUnit(baseRate, rateUnit)}`;

  return {
    valid: true,
    quantityInRateUnit: convertedQty,
    payableAmount,
    primaryReadout: formatINR(payableAmount),
    secondaryReadout,
  };
}
