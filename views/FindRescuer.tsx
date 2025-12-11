import React, { useState } from 'react';
import { Panel } from '../components/Panel';
import { Ambulance, MapPin, Navigation, Loader2 } from 'lucide-react';
import { findRescuer } from '../services/gemini';
import { getCurrentLocation } from '../utils';
import ReactMarkdown from 'react-markdown';
import { GenerateContentResponse } from '@google/genai';

export const FindRescuer: React.FC = () => {
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState('Moderate');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [groundingLinks, setGroundingLinks] = useState<any[]>([]);

  const handleLocateMe = async () => {
    setLoading(true);
    try {
      const pos = await getCurrentLocation();
      setLocation(`${pos.coords.latitude}, ${pos.coords.longitude}`);
    } catch (error) {
      alert("Could not fetch location. Please enter manually.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!location) return;
    setLoading(true);
    setResult(null);
    setGroundingLinks([]);
    try {
      let coords;
      // Simple check if location looks like coords
      if (location.includes(',') && !isNaN(parseFloat(location.split(',')[0]))) {
         const [lat, lng] = location.split(',').map(s => parseFloat(s.trim()));
         coords = { lat, lng };
      }

      const response: GenerateContentResponse = await findRescuer(location, severity, coords);
      setResult(response.text || "No details found.");
      
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        setGroundingLinks(chunks);
      }
    } catch (error) {
      console.error(error);
      setResult("Failed to find rescuers. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Panel 
      title="Find Nearest Rescuer" 
      description="Locate nearby vets and shelters based on urgency."
      icon={<Ambulance className="w-8 h-8" />}
    >
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Your Location</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or Area..."
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              />
              <button 
                onClick={handleLocateMe}
                className="bg-stone-100 p-3 rounded-lg hover:bg-stone-200 text-stone-600"
                title="Use GPS"
              >
                <Navigation className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Case Severity</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-amber-500 outline-none bg-white"
            >
              <option value="Low">Low (Minor cut, Skin issue)</option>
              <option value="Moderate">Moderate (Limping, Sick)</option>
              <option value="Critical">Critical (Hit by car, Unconscious)</option>
            </select>
          </div>

          <button
            onClick={handleSearch}
            disabled={!location || loading}
            className="w-full bg-amber-600 text-white py-3 rounded-xl font-semibold hover:bg-amber-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Find Help'}
          </button>
        </div>

        <div className="md:col-span-2 bg-stone-50 rounded-xl p-6 border border-stone-200 min-h-[300px]">
          {result ? (
            <div>
              <div className="prose prose-stone max-w-none mb-6">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
              
              {/* Grounding Sources */}
              {groundingLinks.length > 0 && (
                <div className="mt-6 pt-4 border-t border-stone-200">
                  <h4 className="text-xs font-semibold uppercase text-stone-500 mb-2">Sources (Google Maps)</h4>
                  <div className="flex flex-wrap gap-2">
                    {groundingLinks.map((chunk, idx) => {
                       const source = chunk.web || chunk.maps;
                       if (source && source.uri) {
                         return (
                           <a key={idx} href={source.uri} target="_blank" rel="noreferrer" className="text-xs bg-white border border-stone-200 px-2 py-1 rounded-md text-blue-600 hover:underline">
                             {source.title || 'View on Map'}
                           </a>
                         )
                       }
                       return null;
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-stone-400">
              <MapPin className="w-16 h-16 mb-4 opacity-20" />
              <p>Enter location to find nearby help</p>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
};