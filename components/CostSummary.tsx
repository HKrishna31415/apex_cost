
import React from 'react';
import { type Category, type ShippingMethod, type ShippingDestination, SHIPPING_COSTS } from '../types';
import { type Translation } from '../i18n';

interface CostDetails {
  categories: Category[];
  subtotal: number;
  vat: number;
  fobTotal: number;
  oemFee: number;
  packaging: number;
  shipping: number;
  cifTotal: number;
}

interface CostSummaryProps {
  costDetails: CostDetails;
  currencySymbol: string;
  t: Translation;
  shippingMethod: ShippingMethod;
  setShippingMethod: (method: ShippingMethod) => void;
  shippingDestination: ShippingDestination;
  setShippingDestination: (destination: ShippingDestination) => void;
}

const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const CostSummary: React.FC<CostSummaryProps> = ({ costDetails, currencySymbol, t, shippingMethod, setShippingMethod, shippingDestination, setShippingDestination }) => {
  const { categories, subtotal, vat, fobTotal, oemFee, packaging, shipping, cifTotal } = costDetails;

  const breakdownItems = [
    { label: t.subtotal, value: subtotal },
    { label: t.vat13, value: vat },
    { label: t.fobTotal, value: fobTotal, isBold: true },
    { label: t.oemFee30, value: oemFee },
    { label: t.packaging, value: packaging },
    { label: t.shippingCIF, value: shipping },
  ];

  const availableDestinations = Object.keys(SHIPPING_COSTS[shippingMethod]) as ShippingDestination[];
  const destinationMap: Record<ShippingDestination, string> = {
    us: t.unitedStates,
    me: t.middleEast,
    cis: t.cis
  };

  return (
    <div className="bg-[#161b22] p-6 rounded-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-xl font-bold text-white">{t.cifTotal}</h2>
      <p className="text-gray-400 mt-1 text-sm">{t.finalCostBreakdown}</p>

      <div className="my-6">
        <p className="text-4xl font-bold text-white mt-1">
            {currencySymbol}{formatPrice(cifTotal)}
        </p>
      </div>
      
      <div className="space-y-2 text-sm mb-6">
        {breakdownItems.map((item) => (
          <div key={item.label} className={`flex justify-between items-center ${item.isBold ? 'text-white font-semibold' : 'text-gray-300'}`}>
            <span>{item.label}</span>
            <span>{currencySymbol}{formatPrice(item.value)}</span>
          </div>
        ))}
      </div>

      <div className="space-y-4 my-6">
        <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-2">{t.shippingMethod}</h4>
            <div className="flex space-x-2 rtl:space-x-reverse">
                {(Object.keys(SHIPPING_COSTS) as ShippingMethod[]).map(method => (
                    <button 
                        key={method} 
                        onClick={() => setShippingMethod(method)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                            shippingMethod === method 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-gray-700/50 hover:bg-gray-600/50 text-gray-300'
                        }`}
                    >
                        {t[method]}
                    </button>
                ))}
            </div>
        </div>
        <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-2">{t.destination}</h4>
            <div className="flex flex-wrap gap-2">
                 {availableDestinations.map(dest => (
                    <button 
                        key={dest} 
                        onClick={() => setShippingDestination(dest)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                            shippingDestination === dest
                            ? 'bg-blue-600 text-white' 
                            : 'bg-gray-700/50 hover:bg-gray-600/50 text-gray-300'
                        }`}
                    >
                        {destinationMap[dest]}
                    </button>
                 ))}
            </div>
        </div>
      </div>

      <div className="border-t border-gray-700 pt-4 mt-auto">
        <h3 className="font-semibold text-white mb-3">{t.manufacturingCostBreakdown}</h3>
        <ul className="space-y-3">
          {categories.map((item) => {
              const percentage = subtotal > 0 ? (item.cost / subtotal) * 100 : 0;
              return (
                  <li key={item.name} className="flex justify-between items-center text-sm">
                      <div className="flex items-center">
                          <span className="h-3 w-3 rounded-full me-3 flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                          <span className="text-gray-300 truncate">{item.name}</span>
                      </div>
                      <div className="text-right flex-shrink-0">
                          <span className="font-semibold text-white">
                              {currencySymbol}{formatPrice(item.cost)}
                          </span>
                          <span className="text-gray-400 ms-2">({percentage.toFixed(1)}%)</span>
                      </div>
                  </li>
              )
          })}
        </ul>
      </div>
    </div>
  );
};

export default CostSummary;