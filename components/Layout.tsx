import React from 'react';
import { ViewState, NavItem } from '../types';
import { 
  ScanLine, 
  QrCode, 
  Stethoscope, 
  Ambulance, 
  Map, 
  Menu,
  X
} from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'identify', label: 'Identify Stray', icon: ScanLine },
  { id: 'create', label: 'Create QR ID', icon: QrCode },
  { id: 'health', label: 'Health Check', icon: Stethoscope },
  { id: 'rescuer', label: 'Find Rescuer', icon: Ambulance },
  { id: 'route', label: 'Feeding Route', icon: Map },
];

export const Layout: React.FC<LayoutProps> = ({ currentView, onNavigate, children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-amber-600 text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <ScanLine className="w-6 h-6" /> UrbanPaws
        </h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-stone-100 hidden md:block">
          <h1 className="text-2xl font-bold text-amber-600 flex items-center gap-2">
            <ScanLine className="w-8 h-8" /> UrbanPaws
          </h1>
          <p className="text-xs text-stone-500 mt-1">Stray Welfare Assistant</p>
        </div>

        <nav className="p-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                currentView === item.id
                  ? 'bg-amber-50 text-amber-700 font-semibold shadow-sm ring-1 ring-amber-200'
                  : 'text-stone-600 hover:bg-stone-50'
              }`}
            >
              <item.icon className={`w-5 h-5 ${currentView === item.id ? 'text-amber-600' : 'text-stone-400'}`} />
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};