
export type LocalizedString = {
  en: string;
  zh: string;
  ar: string;
};

export interface Category {
  name: string;
  cost: number;
  color: string;
  tabName: string;
}

export const VAT_RATE = 0.13;
export const OEM_FEE_RATE = 0.30;
export const PACKAGING_COST = 500;

export type ShippingMethod = 'sea' | 'air' | 'land';
export type ShippingDestination = 'us' | 'me' | 'cis';

export const SHIPPING_COSTS: Record<ShippingMethod, Partial<Record<ShippingDestination, number>>> = {
    sea: {
        us: 2200,
        me: 2000,
    },
    air: {
        us: 4500,
        me: 4000,
        cis: 4200,
    },
    land: {
        me: 1500,
        cis: 1200,
    }
};


export const TABS = ['Overview', 'Electrical', 'Sheet Metal', 'Refrigeration', 'Oil & Gas', 'Labor'];

export interface Currency {
  name: 'USD' | 'CNY' | 'INR' | 'EUR' | 'JPY';
  symbol: '$' | '¥' | '₹' | '€';
  rate: number;
}

export const CURRENCIES: Currency[] = [
    { name: 'USD', symbol: '$', rate: 1 },
    { name: 'CNY', symbol: '¥', rate: 7.3 },
    { name: 'INR', symbol: '₹', rate: 83.5 },
    { name: 'EUR', symbol: '€', rate: 0.93 },
    { name: 'JPY', symbol: '¥', rate: 156.8 },
];

export type Language = 'en' | 'zh' | 'ar';

export interface LanguageOption {
  code: Language;
  name: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English' },
  { code: 'zh', name: '中文 (Chinese)' },
  { code: 'ar', name: 'العربية (Arabic)' },
];

export interface ElectricalPart {
  "Category": LocalizedString;
  "Material Name": LocalizedString | null;
  "Material Model": string | null;
  "Material Specifications": LocalizedString | null;
  "Quantity": string | null;
  "Unit": LocalizedString | null;
  "Brand": string | null;
  "Total Price ($)": number;
}

export interface LaborPart {
  "Project Name": "Labor";
  "Product name": LocalizedString;
  "Job Description": LocalizedString;
  "Output per day": string | null;
  "Staffing": LocalizedString | null;
  "Quantity": string;
  "unit": LocalizedString;
  "Monthly output value/unit": string;
  "Salary ($)": number;
  "Cost per Machine ($)": number;
}

export interface OilAndGasPart {
    "Category": LocalizedString;
    "Product name": LocalizedString | null;
    "Specifications": LocalizedString | null;
    "Supplier name": string | null;
    "Unit": LocalizedString | null;
    "Quantity": string | number;
    "Total ($)": number;
    "Notes": LocalizedString | null;
}

export interface RefrigerationPart {
  "Project name": LocalizedString;
  "Product name": LocalizedString | null;
  "Specifications"?: LocalizedString | null;
  "Unit"?: LocalizedString | null;
  "Quantity"?: string | number | null;
  "Remark"?: LocalizedString | null;
  "Supplier name"?: string | null;
  "Total Price": number;
}

export interface SheetMetalPart {
    "Product name": LocalizedString;
    "Product Code": string | null;
    "Quantity": string | number;
    "Unit": LocalizedString | null;
    "Average Price ()": number;
    "Related Components": LocalizedString | null;
    "Low Price": number | null;
    "High Price": number | null;
    "Notes": LocalizedString | null;
}