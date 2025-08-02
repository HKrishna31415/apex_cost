
import React from 'react';
import { type Category } from '../types';
import { type Translation } from '../i18n';

interface CategoryCardsProps {
  data: Category[];
  currencySymbol: string;
  t: Translation;
  setActiveTab: (tab: string) => void;
}

const CategoryCards: React.FC<CategoryCardsProps> = ({ data, currencySymbol, t, setActiveTab }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
      {data.map((item) => (
        <div 
          key={item.name} 
          className="bg-[#161b22] p-6 rounded-lg border border-gray-700 hover:border-blue-600 transition-colors duration-200 cursor-pointer"
          onClick={() => setActiveTab(item.tabName)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab(item.tabName)}
        >
          <h3 className="font-bold text-lg text-white">{item.name}</h3>
          <p className="text-gray-400 mt-2 text-sm">{t.manufacturingCost}</p>
          <p className="text-3xl font-bold text-white mt-1">
            {currencySymbol}{item.cost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </p>
        </div>
      ))}
    </div>
  );
};

export default CategoryCards;