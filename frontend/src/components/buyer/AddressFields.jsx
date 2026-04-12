import React from 'react';
import { MapPin, Map, Flag, Hash } from 'lucide-react';

const AddressFields = ({ formData, onChange, themeColor = '#016B61' }) => {
  return (
    <div className="space-y-3">
      {/* Address Line */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider">
          Address Line
        </label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <textarea
            name="address"
            rows="2"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 outline-none transition-all text-sm resize-none"
            style={{ '--tw-ring-color': themeColor }}
            value={formData.address}
            onChange={onChange}
            placeholder="House no, Street, Landmark"
            required
          />
        </div>
      </div>

      {/* City */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider">
          City
        </label>
        <div className="relative">
          <Map className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            name="city"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 outline-none transition-all text-sm"
            style={{ '--tw-ring-color': themeColor }}
            value={formData.city}
            onChange={onChange}
            placeholder="City"
            required
          />
        </div>
      </div>

      {/* State */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider">
          State
        </label>
        <div className="relative">
          <Flag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            name="state"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 outline-none transition-all text-sm"
            style={{ '--tw-ring-color': themeColor }}
            value={formData.state}
            onChange={onChange}
            placeholder="State"
            required
          />
        </div>
      </div>

      {/* Pincode */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider">
          Pincode
        </label>
        <div className="relative">
          <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            name="pincode"
            maxLength="6"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 outline-none transition-all text-sm"
            style={{ '--tw-ring-color': themeColor }}
            value={formData.pincode}
            onChange={onChange}
            placeholder="400001"
            required
          />
        </div>
      </div>
    </div>
  );
};

export default AddressFields;