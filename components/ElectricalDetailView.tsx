
import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { type ElectricalPart, type Currency, type LocalizedString, type Language } from '../types';
import { type Translation } from '../i18n';

interface ElectricalDetailViewProps {
  data: ElectricalPart[];
  currency: Currency;
  t: Translation;
  language: Language;
}

type SortKey = keyof ElectricalPart;

const StatCard: React.FC<{ title: string; value: string | number; currencySymbol?: string }> = ({ title, value, currencySymbol }) => (
    <div className="bg-[#0d1117] p-4 rounded-lg border border-gray-700">
        <p className="text-sm text-gray-400 truncate" title={String(value)}>{title}</p>
        <p className="text-2xl font-bold text-white mt-1 truncate">
            {currencySymbol && <span className="text-gray-400">{currencySymbol}</span>}
            {value}
        </p>
    </div>
);


const ElectricalDetailView: React.FC<ElectricalDetailViewProps> = ({ data, currency, t, language }) => {
  const [sortKey, setSortKey] = useState<SortKey>('Total Price ($)');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const getLocalizedString = (field: LocalizedString | string | null | undefined, lang: Language): string => {
    if (!field) return t.na;
    if (typeof field === 'string') return field;
    return field[lang] || field.en;
  };

  const { stats, top5Expensive } = useMemo(() => {
    const sortedByPrice = [...data].sort((a, b) => b['Total Price ($)'] - a['Total Price ($)']);
    
    const totalCost = data.reduce((sum, item) => sum + item['Total Price ($)'], 0);
    const mostExpensive = sortedByPrice[0];
    const uniqueBrands = new Set(data.map(item => item.Brand).filter(Boolean));

    const stats = {
      totalComponents: data.length,
      totalCost: totalCost * currency.rate,
      mostExpensiveItem: mostExpensive ? getLocalizedString(mostExpensive['Material Name'], language) : t.na,
      uniqueBrands: uniqueBrands.size,
    };

    const top5 = sortedByPrice.slice(0, 5).map(item => ({
        name: getLocalizedString(item['Material Name'], language),
        cost: item['Total Price ($)'] * currency.rate,
    })).reverse();

    return { stats, top5Expensive: top5 };
  }, [data, currency, t, language]);

  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];

      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;
      
      if (typeof valA === 'object' && valA !== null && 'en' in valA && typeof valB === 'object' && valB !== null && 'en' in valB) {
        const strA = getLocalizedString(valA as LocalizedString, language);
        const strB = getLocalizedString(valB as LocalizedString, language);
        return strA.localeCompare(strB);
      }

      if (typeof valA === 'number' && typeof valB === 'number') {
        return valA - valB;
      }
      
      if (typeof valA === 'string' && typeof valB === 'string') {
        return valA.localeCompare(valB);
      }
      
      return 0;
    });

    if (sortOrder === 'desc') {
      sorted.reverse();
    }
    
    return sorted;
  }, [data, sortKey, sortOrder, language]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const headers: { key: SortKey, label: string }[] = [
      { key: 'Category', label: t.category },
      { key: 'Material Name', label: t.materialName },
      { key: 'Material Model', label: t.materialModel },
      { key: 'Material Specifications', label: t.materialSpecifications },
      { key: 'Quantity', label: t.quantity },
      { key: 'Unit', label: t.unit },
      { key: 'Brand', label: t.brand },
      { key: 'Total Price ($)', label: t.totalPrice },
  ];
  
  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return (
    <div className="bg-[#161b22] p-4 sm:p-6 rounded-lg border border-gray-700 space-y-8">
      <h2 className="text-xl font-bold text-white">{t.electricalCostDetails}</h2>
      
      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t.totalComponents} value={stats.totalComponents} />
        <StatCard title={t.totalCost} value={formatPrice(stats.totalCost)} currencySymbol={currency.symbol} />
        <StatCard title={t.mostExpensiveItem} value={stats.mostExpensiveItem} />
        <StatCard title={t.uniqueBrands} value={stats.uniqueBrands} />
      </div>

      {/* Chart Section */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4">{t.top5CostItems}</h3>
        <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={top5Expensive} margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis type="number" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} tickFormatter={(value) => `${currency.symbol}${value.toLocaleString()}`} domain={[0, 'dataMax + 10']} />
                    <YAxis dataKey="name" type="category" width={120} stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <Tooltip 
                        cursor={{ fill: 'rgba(113, 113, 122, 0.2)' }}
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }}
                        labelStyle={{ color: '#f9fafb' }}
                        formatter={(value: number) => [`${currency.symbol}${formatPrice(value)}`, t.totalCost]}
                    />
                    <Bar dataKey="cost" name={t.totalCost} fill="#db2777" background={{ fill: '#374151', opacity: 0.2 }} />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1200px] text-sm text-left text-gray-400">
          <thead className="text-xs text-gray-300 uppercase bg-[#0d1117]">
            <tr>
              {headers.map(({ key, label }) => (
                <th key={key} scope="col" className="px-6 py-3" onClick={() => handleSort(key)} style={{ cursor: 'pointer' }}>
                  {label}
                  {sortKey === key && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((item, index) => (
              <tr key={index} className="bg-[#161b22] border-b border-gray-700 hover:bg-gray-800">
                <td className="px-6 py-4 text-white">{getLocalizedString(item.Category, language)}</td>
                <td className="px-6 py-4">{getLocalizedString(item["Material Name"], language)}</td>
                <td className="px-6 py-4">{item["Material Model"] || t.na}</td>
                <td className="px-6 py-4">{getLocalizedString(item["Material Specifications"], language)}</td>
                <td className="px-6 py-4">{item.Quantity || t.na}</td>
                <td className="px-6 py-4">{getLocalizedString(item.Unit, language)}</td>
                <td className="px-6 py-4">{item.Brand || t.na}</td>
                <td className="px-6 py-4 font-medium text-white">
                  {currency.symbol}{(item["Total Price ($)"] * currency.rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ElectricalDetailView;
