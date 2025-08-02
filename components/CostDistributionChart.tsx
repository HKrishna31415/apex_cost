import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { type Category } from '../types';
import { type Translation } from '../i18n';

interface CostDistributionChartProps {
  data: Category[];
  t: Translation;
}

const CustomTooltip: React.FC<any> = ({ active, payload, t }) => {
  if (active && payload && payload.length) {
    const { name, percentage } = payload[0].payload;
    return (
      <div className="bg-gray-800 text-white p-3 rounded-md border border-gray-600 shadow-lg">
        <p className="font-bold">{`${name}`}</p>
        <p>{`${t.percentage}: ${percentage.toFixed(1)}%`}</p>
      </div>
    );
  }
  return null;
};

const CostDistributionChart: React.FC<CostDistributionChartProps> = ({ data, t }) => {
    const totalCost = data.reduce((sum, item) => sum + item.cost, 0);
    const chartData = data.map(item => ({...item, percentage: totalCost > 0 ? (item.cost / totalCost) * 100 : 0}));

    return (
        <div className="bg-[#161b22] p-6 rounded-lg border border-gray-700 h-full">
            <h2 className="text-xl font-bold text-white">{t.costDistribution}</h2>
            <p className="text-gray-400 mt-1 text-sm">{t.percentageBreakdown}</p>
            <div className="w-full h-80 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Tooltip content={<CustomTooltip t={t} />} cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }}/>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius="90%"
                            innerRadius="40%"
                            fill="#8884d8"
                            dataKey="cost"
                            nameKey="name"
                            stroke="none"
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default CostDistributionChart;
