export type UnitCategory = 'weight' | 'volume' | 'length' | 'dozen';

export type ProductUnit =
  | 'kg'
  | 'g'
  | 'pao'
  | 'quintal'
  | 'liter'
  | 'ml'
  | 'meter'
  | 'cm'
  | 'ft'
  | 'inch'
  | 'gaj'
  | 'km'
  | 'dozen'
  | 'half_dozen'
  | 'pc'
  | 'gross';

export type ActiveToolTab = 'qr' | 'calculator';

export interface ToolSettings {
  upiId: string;
  updatedAt: string;
}

export interface GeneratedQRPayload {
  upiId: string;
  amount: number;
  upiUri: string;
}

export interface UpiValidationResult {
  valid: boolean;
  normalized?: string;
  error?: string;
}

export interface AmountValidationResult {
  valid: boolean;
  value?: number;
  formattedForUri?: string;
  error?: string;
}
