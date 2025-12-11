import React from 'react';

interface PanelProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const Panel: React.FC<PanelProps> = ({ title, description, icon, children }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden animate-fade-in">
      <div className="p-6 border-b border-stone-100 bg-gradient-to-r from-amber-50 to-white">
        <div className="flex items-center gap-3 mb-2">
          {icon && <div className="text-amber-600">{icon}</div>}
          <h2 className="text-2xl font-bold text-stone-800">{title}</h2>
        </div>
        <p className="text-stone-500">{description}</p>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};