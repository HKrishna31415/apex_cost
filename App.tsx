
import React, { useState, useMemo, useEffect } from 'react';
import { TABS, CURRENCIES, type Currency, type Language, VAT_RATE, OEM_FEE_RATE, PACKAGING_COST, type ShippingMethod, type ShippingDestination, SHIPPING_COSTS } from './types';
import { translations } from './i18n';
import { ELECTRICAL_DATA } from './data/electrical';
import { LABOR_DATA } from './data/labor';
import { OIL_AND_GAS_DATA } from './data/oilAndGas';
import { REFRIGERATION_DATA } from './data/refrigeration';
import { SHEET_METAL_DATA } from './data/sheetMetal';

import Header from './components/Header';
import CostSummary from './components/CostSummary';
import CostDistributionChart from './components/CostDistributionChart';
import CategoryCards from './components/CategoryCards';
import ElectricalDetailView from './components/ElectricalDetailView';
import LaborDetailView from './components/LaborDetailView';
import OilAndGasDetailView from './components/OilAndGasDetailView';
import RefrigerationDetailView from './components/RefrigerationDetailView';
import SheetMetalDetailView from './components/SheetMetalDetailView';


const CATEGORY_DEFINITIONS = [
  { nameKey: 'oilAndGas', tabName: 'Oil & Gas', color: '#4338ca', data: OIL_AND_GAS_DATA, costKey: 'Total ($)' as const },
  { nameKey: 'sheetMetal', tabName: 'Sheet Metal', color: '#6d28d9', data: SHEET_METAL_DATA, costKey: 'Average Price ()' as const },
  { nameKey: 'refrigeration', tabName: 'Refrigeration', color: '#c026d3', data: REFRIGERATION_DATA, costKey: 'Total Price' as const },
  { nameKey: 'electrical', tabName: 'Electrical', color: '#db2777', data: ELECTRICAL_DATA, costKey: 'Total Price ($)' as const },
  { nameKey: 'labor', tabName: 'Labor', color: '#14b8a6', data: LABOR_DATA, costKey: 'Cost per Machine ($)' as const },
];

const getFromStorage = <T,>(key: string, defaultValue: T): T => {
    try {
        const saved = localStorage.getItem(key);
        if (saved !== null) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.error("Failed to parse from localStorage", e);
    }
    return defaultValue;
};

const setToStorage = (key: string, value: any) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error("Failed to save to localStorage", e);
    }
};


const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>(() => getFromStorage('activeTab', 'Overview'));
  const [currentCurrency, setCurrentCurrency] = useState<Currency>(() => {
    const savedCurrencyName = getFromStorage<string>('currencyName', 'USD');
    return CURRENCIES.find(c => c.name === savedCurrencyName) || CURRENCIES[0];
  });
  const [language, setLanguage] = useState<Language>(() => getFromStorage('language', 'en'));
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>(() => getFromStorage('shippingMethod', 'sea'));
  const [shippingDestination, setShippingDestination] = useState<ShippingDestination>(() => getFromStorage('shippingDestination', 'me'));

  const t = useMemo(() => translations[language], [language]);
  
  const TABS_TRANSLATED = useMemo(() => ({
    'Overview': t.overview,
    'Electrical': t.electrical,
    'Sheet Metal': t.sheetMetal,
    'Refrigeration': t.refrigeration,
    'Oil & Gas': t.oilAndGas,
    'Labor': t.labor,
  }), [t]);

  useEffect(() => {
    setToStorage('activeTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    setToStorage('currencyName', currentCurrency.name);
  }, [currentCurrency]);

  useEffect(() => {
    setToStorage('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    setToStorage('shippingMethod', shippingMethod);
    setToStorage('shippingDestination', shippingDestination);

    const availableDestinations = Object.keys(SHIPPING_COSTS[shippingMethod]);
    if (!availableDestinations.includes(shippingDestination)) {
        setShippingDestination(availableDestinations[0] as ShippingDestination);
    }
  }, [shippingMethod, shippingDestination]);

  const costDetails = useMemo(() => {
    const categories = CATEGORY_DEFINITIONS.map(cat => {
        const cost = (cat.data as any[]).reduce((sum, item) => sum + (item[cat.costKey] || 0), 0);
        return {
            name: t[cat.nameKey as keyof typeof t] as string,
            cost: cost,
            color: cat.color,
            tabName: cat.tabName,
        };
    });

    const subtotal = categories.reduce((sum, cat) => sum + cat.cost, 0);
    const vat = subtotal * VAT_RATE;
    const fobTotal = subtotal + vat;
    const oemFee = fobTotal * OEM_FEE_RATE;
    const currentShippingCost = SHIPPING_COSTS[shippingMethod][shippingDestination] || 0;
    const cifTotal = fobTotal + oemFee + PACKAGING_COST + currentShippingCost;

    return {
      categories,
      subtotal,
      vat,
      fobTotal,
      oemFee,
      packaging: PACKAGING_COST,
      shipping: currentShippingCost,
      cifTotal,
    };
  }, [t, shippingMethod, shippingDestination]);

  const convertedCostDetails = useMemo(() => {
      const convertedCategories = costDetails.categories.map(category => ({
          ...category,
          cost: category.cost * currentCurrency.rate,
      }));

      return {
        categories: convertedCategories,
        subtotal: costDetails.subtotal * currentCurrency.rate,
        vat: costDetails.vat * currentCurrency.rate,
        fobTotal: costDetails.fobTotal * currentCurrency.rate,
        oemFee: costDetails.oemFee * currentCurrency.rate,
        packaging: costDetails.packaging * currentCurrency.rate,
        shipping: costDetails.shipping * currentCurrency.rate,
        cifTotal: costDetails.cifTotal * currentCurrency.rate,
      }
  }, [costDetails, currentCurrency]);
  
  const activeDetailViews: { [key: string]: boolean } = {
    'Electrical': true,
    'Labor': true,
    'Oil & Gas': true,
    'Refrigeration': true,
    'Sheet Metal': true,
  };

  return (
    <div className="bg-[#0d1117] min-h-screen text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <Header 
          currentCurrency={currentCurrency}
          setCurrentCurrency={setCurrentCurrency}
          language={language}
          setLanguage={setLanguage}
          t={t}
        />

        <nav className="mt-8 border-b border-gray-700">
          <div className="flex space-x-4 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-2 text-sm font-medium rounded-t-md transition-colors duration-200 focus:outline-none whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {TABS_TRANSLATED[tab as keyof typeof TABS_TRANSLATED]}
              </button>
            ))}
          </div>
        </nav>

        <main className="mt-8">
          {activeTab === 'Overview' && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-2">
                  <CostSummary 
                    costDetails={convertedCostDetails}
                    currencySymbol={currentCurrency.symbol}
                    t={t}
                    shippingMethod={shippingMethod}
                    setShippingMethod={setShippingMethod}
                    shippingDestination={shippingDestination}
                    setShippingDestination={setShippingDestination}
                  />
                </div>
                <div className="lg:col-span-3">
                  <CostDistributionChart data={convertedCostDetails.categories} t={t} />
                </div>
              </div>

              <div className="mt-12">
                <h2 className="text-xl font-bold text-white">{t.costCategories}</h2>
                <p className="text-gray-400 mt-1">{t.clickCategoryToView}</p>
                <CategoryCards 
                  data={convertedCostDetails.categories}
                  currencySymbol={currentCurrency.symbol}
                  t={t}
                  setActiveTab={setActiveTab}
                />
              </div>
            </>
          )}
          {activeTab === 'Electrical' && (
            <ElectricalDetailView 
              data={ELECTRICAL_DATA}
              currency={currentCurrency}
              t={t}
              language={language}
            />
          )}
           {activeTab === 'Labor' && (
            <LaborDetailView 
              data={LABOR_DATA}
              currency={currentCurrency}
              t={t}
              language={language}
            />
          )}
          {activeTab === 'Oil & Gas' && (
            <OilAndGasDetailView
              data={OIL_AND_GAS_DATA}
              currency={currentCurrency}
              t={t}
              language={language}
            />
          )}
          {activeTab === 'Refrigeration' && (
            <RefrigerationDetailView
              data={REFRIGERATION_DATA}
              currency={currentCurrency}
              t={t}
              language={language}
            />
          )}
          {activeTab === 'Sheet Metal' && (
            <SheetMetalDetailView
              data={SHEET_METAL_DATA}
              currency={currentCurrency}
              t={t}
              language={language}
            />
          )}
          {activeTab !== 'Overview' && !activeDetailViews[activeTab] && (
             <div className="flex items-center justify-center h-96 bg-[#161b22] rounded-lg border border-gray-700">
                <p className="text-gray-400">{t.detailedViewComingSoon(TABS_TRANSLATED[activeTab as keyof typeof TABS_TRANSLATED])}</p>
             </div>
          )}
        </main>
      </div>
    </div>
  );
};

export { App };