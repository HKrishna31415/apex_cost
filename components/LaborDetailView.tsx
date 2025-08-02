
import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { type LaborPart, type Currency, type LocalizedString, type Language } from '../types';
import { type Translation } from '../i18n';

interface LaborDetailViewProps {
  data: LaborPart[];
  currency: Currency;
  t: Translation;
  language: Language;
}

type SortKey = keyof LaborPart;

const StatCard: React.FC<{ title: string; value: string | number; currencySymbol?: string }> = ({ title, value, currencySymbol }) => (
    <div className="bg-[#0d1117] p-4 rounded-lg border border-gray-700">
        <p className="text-sm text-gray-400 truncate" title={String(value)}>{title}</p>
        <p className="text-2xl font-bold text-white mt-1 truncate">
            {currencySymbol && <span className="text-gray-400">{currencySymbol}</span>}
            {value}
        </p>
    </div>
);

const LaborDetailView: React.FC<LaborDetailViewProps> = ({ data, currency, t, language }) => {
  const [sortKey, setSortKey] = useState<SortKey>('Cost per Machine ($)');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const getLocalizedString = (field: LocalizedString | string | null | undefined, lang: Language): string => {
    if (!field) return t.na;
    if (typeof field === 'string') return field;
    return field[lang] || field.en;
  };

  const { stats, top5Expensive } = useMemo(() => {
    const sortedByPrice = [...data].sort((a, b) => b['Cost per Machine ($)'] - a['Cost per Machine ($)']);
    
    const totalCost = data.reduce((sum, item) => sum + item['Cost per Machine ($)'], 0);
    const mostExpensive = sortedByPrice[0];
    const uniqueStaffing = new Set(data.map(item => getLocalizedString(item.Staffing, language)).filter(Boolean));

    const stats = {
      totalTasks: data.length,
      totalCost: totalCost * currency.rate,
      mostExpensiveTask: mostExpensive ? getLocalizedString(mostExpensive['Product name'], language) : t.na,
      uniqueStaffing: uniqueStaffing.size,
    };

    const top5 = sortedByPrice.slice(0, 5).map(item => ({
        name: getLocalizedString(item['Product name'], language),
        cost: item['Cost per Machine ($)'] * currency.rate,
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
      { key: 'Product name', label: t.productName },
      { key: 'Job Description', label: t.jobDescription },
      { key: 'Output per day', label: t.outputPerDay },
      { key: 'Staffing', label: t.staffing },
      { key: 'Quantity', label: t.quantity },
      { key: 'unit', label: t.unit },
      { key: 'Monthly output value/unit', label: t.monthlyOutput },
      { key: 'Salary ($)', label: t.salary },
      { key: 'Cost per Machine ($)', label: t.costPerMachine },
  ];
  
  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return (
    <div className="bg-[#161b22] p-4 sm:p-6 rounded-lg border border-gray-700 space-y-8">
      <h2 className="text-xl font-bold text-white">{t.laborCostDetails}</h2>

      <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-lg text-sm text-gray-300">
        <h3 className="font-bold text-white mb-2">{t.laborNoteTitle}</h3>
        <p>{t.laborNoteText}</p>
      </div>
      
      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t.totalTasks} value={stats.totalTasks} />
        <StatCard title={t.totalCost} value={formatPrice(stats.totalCost)} currencySymbol={currency.symbol} />
        <StatCard title={t.mostExpensiveItem} value={stats.mostExpensiveTask} />
        <StatCard title={t.uniqueStaffing} value={stats.uniqueStaffing} />
      </div>

      {/* Chart Section */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4">{t.top5CostItems}</h3>
        <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={top5Expensive} margin={{ top: 5, right: 30, left: 150, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis type="number" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} tickFormatter={(value) => `${currency.symbol}${value.toLocaleString()}`} domain={[0, 'dataMax + 5']} />
                    <YAxis dataKey="name" type="category" width={150} stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <Tooltip 
                        cursor={{ fill: 'rgba(113, 113, 122, 0.2)' }}
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }}
                        labelStyle={{ color: '#f9fafb' }}
                        formatter={(value: number) => [`${currency.symbol}${formatPrice(value)}`, t.costPerMachine]}
                    />
                    <Bar dataKey="cost" name={t.costPerMachine} fill="#14b8a6" background={{ fill: '#374151', opacity: 0.2 }} />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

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
                <td className="px-6 py-4 text-white">{getLocalizedString(item['Product name'], language)}</td>
                <td className="px-6 py-4">{getLocalizedString(item['Job Description'], language)}</td>
                <td className="px-6 py-4">{item['Output per day'] || t.na}</td>
                <td className="px-6 py-4">{getLocalizedString(item.Staffing, language)}</td>
                <td className="px-6 py-4">{item.Quantity || t.na}</td>
                <td className="px-6 py-4">{getLocalizedString(item.unit, language)}</td>
                <td className="px-6 py-4">{item['Monthly output value/unit'] || t.na}</td>
                <td className="px-6 py-4 font-medium text-white">
                  {currency.symbol}{(item["Salary ($)"] * currency.rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 font-medium text-white">
                  {currency.symbol}{(item["Cost per Machine ($)"] * currency.rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LaborDetailView;
