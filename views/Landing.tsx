import React from 'react';
import { ScanLine, Stethoscope, Ambulance, QrCode, Map, ArrowRight, PawPrint } from 'lucide-react';

interface LandingProps {
  onGetStarted: () => void;
}

export const Landing: React.FC<LandingProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans">
      {/* Hero Section matching the Logo colors (Teal + Amber) */}
      <div className="bg-teal-900 text-stone-50 overflow-hidden relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-teal-800/50 rounded-full blur-3xl"></div>
        
        <div className="max-w-6xl mx-auto px-6 py-20 md:py-32 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-8 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-teal-800/80 px-4 py-2 rounded-full border border-teal-700 backdrop-blur-sm shadow-sm">
                <PawPrint className="w-5 h-5 text-amber-400" />
                <span className="text-sm font-medium text-amber-100 tracking-wide">AI-Powered Animal Welfare</span>
              </div>
              
              <div>
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-amber-50 mb-2">
                  Urban<span className="text-amber-400">Paws</span>
                </h1>
                <p className="text-teal-200/80 text-lg uppercase tracking-widest font-semibold">
                  Safety • Welfare • Community
                </p>
              </div>
              
              <p className="text-xl md:text-2xl text-teal-100 font-light max-w-2xl leading-relaxed">
                Striving for the welfare and safety of strays.
                <span className="block text-lg mt-4 opacity-80 text-teal-200">
                  Join India's first AI-driven community for identifying, treating, and protecting our street animals.
                </span>
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center md:justify-start">
                <button 
                  onClick={onGetStarted}
                  className="bg-amber-500 text-teal-950 px-8 py-4 rounded-full font-bold text-lg hover:bg-amber-400 transition-all shadow-lg hover:shadow-amber-500/20 flex items-center justify-center gap-2 group transform hover:-translate-y-1"
                >
                  Get Started
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* Visual representation / Logo Vibe */}
            <div className="flex-1 flex justify-center relative">
              <div className="w-64 h-64 md:w-96 md:h-96 bg-gradient-to-b from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-2xl border-[12px] border-teal-800/30 relative overflow-hidden group">
                 {/* Decorative inner circle resembling the sun in logo */}
                 <div className="absolute inset-4 bg-gradient-to-tr from-amber-500 to-orange-400 rounded-full opacity-100"></div>
                 
                 {/* Icon */}
                 <PawPrint className="w-32 h-32 md:w-40 md:h-40 text-teal-900 drop-shadow-2xl relative z-10 transform group-hover:scale-110 transition-transform duration-500" />
                 
                 {/* Cityscape silhouette hint at bottom */}
                 <div className="absolute bottom-0 left-0 right-0 h-16 md:h-24 bg-teal-900/20 backdrop-blur-[2px]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-6xl mx-auto px-6 py-20 bg-stone-50">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-teal-900 mb-4">How UrbanPaws Helps</h2>
          <div className="w-24 h-1.5 bg-amber-500 mx-auto rounded-full"></div>
          <p className="mt-4 text-stone-600 max-w-2xl mx-auto">
            Our multimodal AI tools assist feeders, rescuers, and animal lovers in making a real difference.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<ScanLine className="w-7 h-7" />}
            title="AI Identification"
            desc="Snap a photo to identify stray dogs and cats using advanced facial recognition and unique markings."
            color="bg-teal-100 text-teal-700"
          />
          <FeatureCard 
            icon={<Stethoscope className="w-7 h-7" />}
            title="Health Analysis"
            desc="Instant AI assessment of visible injuries, skin conditions, or distress signals with first-aid advice."
            color="bg-red-100 text-red-700"
          />
           <FeatureCard 
            icon={<Ambulance className="w-7 h-7" />}
            title="Find Rescuers"
            desc="Locate the nearest veterinary clinics and animal shelters based on your location and urgency."
            color="bg-amber-100 text-amber-700"
          />
           <FeatureCard 
            icon={<QrCode className="w-7 h-7" />}
            title="Digital Identity"
            desc="Create profiles and generate unique QR codes for strays to track their vaccination and history."
            color="bg-purple-100 text-purple-700"
          />
           <FeatureCard 
            icon={<Map className="w-7 h-7" />}
            title="Feeding Routes"
            desc="Optimize your daily feeding runs with intelligent route planning to save time and fuel."
            color="bg-blue-100 text-blue-700"
          />
          
          {/* Action Card */}
          <div 
            onClick={onGetStarted}
            className="bg-teal-900 rounded-2xl p-8 text-white flex flex-col justify-center items-center text-center cursor-pointer hover:bg-teal-800 transition-colors shadow-lg"
          >
            <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center mb-4">
               <ArrowRight className="w-6 h-6 text-amber-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Start Now</h3>
            <p className="text-teal-200 text-sm">Access the toolkit and start helping.</p>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="bg-teal-950 py-12 border-t border-teal-900 mt-auto text-center">
        <div className="max-w-6xl mx-auto px-6">
           <h2 className="text-2xl font-bold text-amber-500 mb-2">UrbanPaws</h2>
           <p className="text-teal-400 text-sm mb-6">Striving for Welfare and Safety of the Strays</p>
           <p className="text-teal-700 text-xs">© 2024 UrbanPaws. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc, color }: any) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 hover:shadow-md hover:border-amber-200 transition-all group">
    <div className={`w-14 h-14 ${color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <h3 className="text-xl font-bold text-stone-800 mb-2 group-hover:text-teal-900 transition-colors">{title}</h3>
    <p className="text-stone-500 leading-relaxed text-sm">{desc}</p>
  </div>
);
