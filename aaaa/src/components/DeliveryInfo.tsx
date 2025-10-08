import React from 'react';
import { Truck, RotateCcw, Shield } from 'lucide-react';

interface DeliveryInfoProps {
  pincode: string;
  onPincodeChange: (pincode: string) => void;
  onCheckDelivery: () => void;
}

const DeliveryInfo: React.FC<DeliveryInfoProps> = ({ 
  pincode, 
  onPincodeChange, 
  onCheckDelivery 
}) => {
  return (
    <div className="border-t pt-6">
      <h3 className="font-medium text-gray-900 mb-3">Delivery Options</h3>
      <div className="flex space-x-2 mb-4">
        <input
          type="text"
          placeholder="Enter pincode"
          value={pincode}
          onChange={(e) => onPincodeChange(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button 
          onClick={onCheckDelivery}
          className="px-4 py-2 text-blue-600 font-medium border border-blue-600 rounded-lg hover:bg-blue-50"
        >
          Check
        </button>
      </div>
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center space-x-2">
          <Truck className="w-4 h-4" />
          <span>Free delivery by tomorrow</span>
        </div>
        <div className="flex items-center space-x-2">
          <RotateCcw className="w-4 h-4" />
          <span>7 days return policy</span>
        </div>
        <div className="flex items-center space-x-2">
          <Shield className="w-4 h-4" />
          <span>100% authentic products</span>
        </div>
      </div>
    </div>
  );
};

export default DeliveryInfo;
