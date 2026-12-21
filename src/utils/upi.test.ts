import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUpiPaymentUri,
  formatINR,
  parseUpiPaymentUri,
  validateAmount,
  validateUpiId,
} from './upi';
import {loadToolSettings, saveToolSettings, type StorageBackend} from './storage';
import {
  calculateQtyFromTargetPrice,
  calculateStandaloneUnitConversion,
  calculateSubtotalFromQty,
  convertQuantityBetweenUnits,
  formatCompactQuantity,
  formatQuantityWithUnit,
  formatRateWithUnit,
  isValidProductUnit,
} from './units';

function createMemoryStorage(): StorageBackend {
  const map = new Map<string, string>();
  return {
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test('validateUpiId accepts valid Indian UPI VPAs and normalizes case', () => {
  const validIds = [
    'shop@okaxis',
    'Kaveri.Mart@OKHDFCBANK',
    'rahul_98-store@ybl',
    '9876543210@paytm',
    'merchant.pos@oksbi',
    'chaiwala@ibl',
  ];
  for (const id of validIds) {
    const result = validateUpiId(id);
    assert.equal(result.valid, true, `Expected ${id} to be valid`);
    assert.equal(result.normalized, id.trim().toLowerCase());
  }
});

test('validateUpiId rejects malformed UPI IDs', () => {
  const invalidIds = [
    '',
    '   ',
    'shopname',
    '@okaxis',
    'a@okaxis',
    'shop@a',
    'shop name@okaxis',
    'shop..mart@okaxis',
    '.shop@okaxis',
    'shop.@okaxis',
    'shop@1234',
    'shop@ok_axis',
    'shop@@okaxis',
    'shop@okaxis.com',
  ];
  for (const id of invalidIds) {
    const result = validateUpiId(id);
    assert.equal(result.valid, false, `Expected "${id}" to be invalid`);
    assert.ok(result.error && result.error.length > 0);
  }
});

test('validateAmount handles integers, decimals, boundaries, and invalid inputs', () => {
  assert.deepEqual(validateAmount('1'), {valid: true, value: 1, formattedForUri: '1.00'});
  assert.deepEqual(validateAmount('49.5'), {valid: true, value: 49.5, formattedForUri: '49.50'});
  assert.deepEqual(validateAmount('199.99'), {valid: true, value: 199.99, formattedForUri: '199.99'});
  assert.deepEqual(validateAmount('100000'), {
    valid: true,
    value: 100000,
    formattedForUri: '100000.00',
  });
  assert.deepEqual(validateAmount('0.01'), {valid: true, value: 0.01, formattedForUri: '0.01'});

  assert.equal(validateAmount('').valid, false);
  assert.equal(validateAmount('0').valid, false);
  assert.equal(validateAmount('-50').valid, false);
  assert.equal(validateAmount('100000.01').valid, false);
  assert.equal(validateAmount('12.345').valid, false);
  assert.equal(validateAmount('abc').valid, false);
});

test('buildUpiPaymentUri encodes strictly pa, am, and cu (no name or note)', () => {
  const uri = buildUpiPaymentUri({
    upiId: 'MyShop.Pos@OKHDFCBANK',
    amount: 245.5,
  });

  assert.equal(uri, 'upi://pay?pa=myshop.pos%40okhdfcbank&am=245.50&cu=INR');
  assert.equal(uri.includes('pn='), false);
  assert.equal(uri.includes('tn='), false);

  const parsed = parseUpiPaymentUri(uri);
  assert.equal(parsed.pa, 'myshop.pos@okhdfcbank');
  assert.equal(parsed.am, '245.50');
  assert.equal(parsed.cu, 'INR');
});

test('formatINR uses Indian numbering system', () => {
  assert.equal(formatINR(125450.5), '₹1,25,450.50');
  assert.equal(formatINR(15), '₹15.00');
});

test('unit helpers support Indian shop units (Weight, Volume, Length, Darzan)', () => {
  for (const unit of [
    'kg',
    'g',
    'pao',
    'quintal',
    'liter',
    'ml',
    'meter',
    'cm',
    'ft',
    'inch',
    'gaj',
    'km',
    'dozen',
    'half_dozen',
    'pc',
    'gross',
  ]) {
    assert.equal(isValidProductUnit(unit), true, `Expected ${unit} to be valid`);
  }
  assert.equal(isValidProductUnit('box'), false);

  // Weight: pao & quintal
  assert.equal(convertQuantityBetweenUnits(2, 'pao', 'kg'), 0.5);
  assert.equal(convertQuantityBetweenUnits(5, 'kg', 'quintal'), 0.05);
  const paoCost = calculateStandaloneUnitConversion({
    category: 'weight',
    baseRate: 80,
    rateUnit: 'kg',
    mode: 'by_quantity',
    inputValue: 1,
    inputUnit: 'pao',
  });
  assert.equal(paoCost.payableAmount, 20);
  const quintalByPrice = calculateStandaloneUnitConversion({
    category: 'weight',
    baseRate: 2400,
    rateUnit: 'quintal',
    mode: 'by_price',
    inputValue: 120,
  });
  assert.equal(quintalByPrice.primaryReadout, '5 kg');

  // Length: gaj, foot, inch
  assert.equal(convertQuantityBetweenUnits(1, 'ft', 'inch'), 12);
  assert.equal(convertQuantityBetweenUnits(1, 'gaj', 'ft'), 3);
  const gajCost = calculateStandaloneUnitConversion({
    category: 'length',
    baseRate: 180,
    rateUnit: 'gaj',
    mode: 'by_quantity',
    inputValue: 1.5,
    inputUnit: 'ft',
  });
  assert.equal(gajCost.payableAmount, 90);

  // Volume
  const vByQty = calculateStandaloneUnitConversion({
    category: 'volume',
    baseRate: 80,
    rateUnit: 'liter',
    mode: 'by_quantity',
    inputValue: 500,
    inputUnit: 'ml',
  });
  assert.equal(vByQty.payableAmount, 40);

  // Darzan (Dozen) — By Price always returns whole countable pieces!
  const darzan20 = calculateStandaloneUnitConversion({
    category: 'dozen',
    baseRate: 60,
    rateUnit: 'dozen',
    mode: 'by_price',
    inputValue: 20,
  });
  assert.equal(darzan20.primaryReadout, '4 pcs');
  assert.equal(darzan20.payableAmount, 20);

  const darzan12WithChange = calculateStandaloneUnitConversion({
    category: 'dozen',
    baseRate: 60,
    rateUnit: 'dozen',
    mode: 'by_price',
    inputValue: 12,
  });
  assert.equal(darzan12WithChange.primaryReadout, '2 pcs');
  assert.equal(darzan12WithChange.payableAmount, 10);
  assert.match(darzan12WithChange.secondaryReadout, /₹2\.00 left/);

  const darzanUnderOne = calculateStandaloneUnitConversion({
    category: 'dozen',
    baseRate: 60,
    rateUnit: 'dozen',
    mode: 'by_price',
    inputValue: 4,
  });
  assert.equal(darzanUnderOne.primaryReadout, '0 pcs');
  assert.equal(darzanUnderOne.payableAmount, 0);

  const darzanExact = calculateStandaloneUnitConversion({
    category: 'dozen',
    baseRate: 60,
    rateUnit: 'dozen',
    mode: 'by_price',
    inputValue: 60,
  });
  assert.equal(darzanExact.primaryReadout, '1 darzan');

  const darzan15 = calculateStandaloneUnitConversion({
    category: 'dozen',
    baseRate: 60,
    rateUnit: 'dozen',
    mode: 'by_price',
    inputValue: 75,
  });
  assert.equal(darzan15.primaryReadout, '15 pcs');
  assert.match(darzan15.secondaryReadout, /1 darzan \+ 3 pcs/);

  // Darzan — By Quantity (half_dozen, pc, gross)
  const halfDozCost = calculateStandaloneUnitConversion({
    category: 'dozen',
    baseRate: 60,
    rateUnit: 'dozen',
    mode: 'by_quantity',
    inputValue: 1,
    inputUnit: 'half_dozen',
  });
  assert.equal(halfDozCost.payableAmount, 30);

  const grossCost = calculateStandaloneUnitConversion({
    category: 'dozen',
    baseRate: 60,
    rateUnit: 'dozen',
    mode: 'by_quantity',
    inputValue: 1,
    inputUnit: 'gross',
  });
  assert.equal(grossCost.payableAmount, 720);

  const pcDecimalRejected = calculateStandaloneUnitConversion({
    category: 'dozen',
    baseRate: 60,
    rateUnit: 'dozen',
    mode: 'by_quantity',
    inputValue: 1.5,
    inputUnit: 'pc',
  });
  assert.equal(pcDecimalRejected.valid, false);
});

test('tool storage starts empty with no fake UPI ID and persists user UPI ID only', () => {
  const mem = createMemoryStorage();

  // Starts empty (no hardcoded demo name or UPI ID)
  const initial = loadToolSettings(mem);
  assert.equal(initial.upiId, '');

  // Ignores old demo profile during migration
  const demoMem = createMemoryStorage();
  demoMem.setItem(
    'payqr_profile_v1',
    JSON.stringify({
      upiId: 'kaverimart@okaxis',
      shopName: 'Kaveri Fresh Mart',
      isDemoProfile: true,
    })
  );
  assert.equal(loadToolSettings(demoMem).upiId, '');

  // Migrates non-demo user UPI ID only
  const userMem = createMemoryStorage();
  userMem.setItem(
    'payqr_profile_v1',
    JSON.stringify({
      upiId: 'MyRealShop@YBL',
      shopName: 'Ignored Name',
      isDemoProfile: false,
      updatedAt: '2026-12-01T00:00:00.000Z',
    })
  );
  assert.equal(loadToolSettings(userMem).upiId, 'myrealshop@ybl');

  // Save & reload
  saveToolSettings({upiId: 'fastupi@okaxis', updatedAt: '2026-12-21T10:00:00.000Z'}, mem);
  assert.equal(loadToolSettings(mem).upiId, 'fastupi@okaxis');
});
