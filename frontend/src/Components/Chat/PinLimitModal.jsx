import React from 'react';

export const PinLimitModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 z-[200] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl animate-in zoom-in-95 border border-gray-100">
        <h3 className="text-lg font-black text-black mb-2">
          Replace oldest pin?
        </h3>
        <p className="text-[14px] text-gray-500 mb-8 font-medium leading-relaxed">
          You can only pin up to 3 messages. The oldest pin will be replaced.
        </p>
        <div className="flex justify-end gap-3 font-bold">
          <button
            onClick={onClose}
            className="text-gray-500 px-5 py-2.5 hover:bg-gray-50 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="bg-[#1D9BF0] text-white px-6 py-2.5 rounded-xl hover:bg-[#1A8CD8] shadow-sm transition-colors active:scale-95"
          >
            Replace
          </button>
        </div>
      </div>
    </div>
  );
};