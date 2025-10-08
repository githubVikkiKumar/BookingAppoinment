import React from 'react';
import { Check } from 'lucide-react';

interface ProductHighlightsProps {
  highlights: string[];
}

const ProductHighlights: React.FC<ProductHighlightsProps> = ({ highlights }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="font-medium text-gray-900 mb-4">Highlights</h3>
      <ul className="space-y-2">
        {highlights.map((highlight, index) => (
          <li key={index} className="flex items-start space-x-2">
            <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
            <span className="text-gray-700 text-sm">{highlight}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductHighlights;
