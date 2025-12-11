import React, { useState } from 'react';
import { Panel } from '../components/Panel';
import { Map, Plus, Trash2, Route, Loader2 } from 'lucide-react';
import { optimizeRoute } from '../services/gemini';
import ReactMarkdown from 'react-markdown';
import { GenerateContentResponse } from '@google/genai';

export const RouteOptimizer: React.FC = () => {
  const [locations, setLocations] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [groundingLinks, setGroundingLinks] = useState<any[]>([]);

  const addLocation = () => setLocations([...locations, '']);
  const removeLocation = (idx: number) => setLocations(locations.filter((_, i) => i !== idx));
  const updateLocation = (idx: number, val: string) => {
    const newLocs = [...locations];
    newLocs[idx] = val;
    setLocations(newLocs);
  };

  const handleOptimize = async () => {
    const validLocations = locations.filter(l => l.trim() !== '');
    if (validLocations.length < 2) {
      alert("Please enter at least 2 locations.");
      return;
    }
    setLoading(true);
    setResult(null);
    setGroundingLinks([]);
    try {
      // Pass null for userCoords for now, relying on text input description
      const response: GenerateContentResponse = await optimizeRoute(validLocations);
      setResult(response.text || "Could not generate route.");
      
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        setGroundingLinks(chunks);
      }
    } catch (error) {
      console.error(error);
      setResult("Optimization failed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Panel 
      title="Feeding Route Optimizer" 
      description="Plan the most efficient path for your daily feeding run."
      icon={<Map className="w-8 h-8" />}
    >
      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <div className="space-y-3 mb-6">
            {locations.map((loc, idx) => (
              <div key={idx} className="flex gap-2">
                <div className="flex-none w-8 h-10 bg-amber-100 text-amber-700 rounded-lg flex items-center justify-center font-bold text-sm">
                  {idx + 1}
                </div>
                <input
                  type="text"
                  value={loc}
                  onChange={(e) => updateLocation(idx, e.target.value)}
                  placeholder={`Stop #${idx + 1} (e.g. Nehru Park)`}
                  className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                />
                {locations.length > 1 && (
                  <button onClick={() => removeLocation(idx)} className="text-red-400 hover:text-red-600 px-2">
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button 
              onClick={addLocation}
              className="flex-1 py-2 border-2 border-dashed border-stone-300 text-stone-500 rounded-lg hover:bg-stone-50 flex items-center justify-center gap-2 font-medium"
            >
              <Plus className="w-4 h-4" /> Add Stop
            </button>
            <button 
              onClick={handleOptimize}
              disabled={loading}
              className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 disabled:opacity-50 flex items-center justify-center gap-2 font-medium"
            >
              {loading ? <Loader2 className="animate-spin" /> : <><Route className="w-4 h-4" /> Optimize Route</>}
            </button>
          </div>
        </div>

        <div className="bg-stone-50 rounded-xl p-6 border border-stone-200 min-h-[300px]">
          {result ? (
             <div className="prose prose-stone prose-amber max-w-none">
                <ReactMarkdown>{result}</ReactMarkdown>
                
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
              <Route className="w-16 h-16 mb-4 opacity-20" />
              <p>Add stops to see optimized plan</p>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
};