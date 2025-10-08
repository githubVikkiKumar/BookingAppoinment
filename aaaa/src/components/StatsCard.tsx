import React from 'react';

interface StatsCardProps {
  title: string;
  value: number | string;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, color }) => {
  return (
    <div className={`p-4 rounded-lg shadow-md bg-white border-l-4 ${color}`}>
      <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
};

export default StatsCard;