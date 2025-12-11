import React, { useState } from 'react';
import QRCode from 'react-qr-code';
import { Panel } from '../components/Panel';
import { QrCode, Loader2, MapPin, Save, AlertCircle } from 'lucide-react';
import { createQRProfile } from '../services/gemini';
import { fileToBase64 } from '../utils';
import { AnimalProfile } from '../types';

export const CreateQR: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<AnimalProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!image || !location) return;
    setLoading(true);
    setError(null);
    try {
      const jsonStr = await createQRProfile(image, location, notes);
      
      // Robust JSON extraction
      const startIndex = jsonStr.indexOf('{');
      const endIndex = jsonStr.lastIndexOf('}');
      
      if (startIndex === -1 || endIndex === -1) {
        throw new Error("Invalid response format from AI");
      }
      
      const cleanJson = jsonStr.substring(startIndex, endIndex + 1);
      const data = JSON.parse(cleanJson);
      
      // Fallback if generated_qr_text is missing or empty
      if (!data.generated_qr_text) {
        data.generated_qr_text = `URBANPAWS | Name: ${data.animal_name || 'Unknown'} | Species: ${data.species} | Loc: ${data.location}`;
      }
      
      setProfile(data);
    } catch (error) {
      console.error(error);
      setError("Failed to generate profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const base64 = await fileToBase64(e.target.files[0]);
      setImage(base64);
      setProfile(null);
      setError(null);
    }
  };

  return (
    <Panel 
      title="Create QR Identity" 
      description="Register a stray and generate a digital ID."
      icon={<QrCode className="w-8 h-8" />}
    >
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">1. Upload Photo</label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-stone-300 border-dashed rounded-lg cursor-pointer bg-stone-50 hover:bg-stone-100 transition-colors">
                {image ? (
                   <img src={`data:image/jpeg;base64,${image}`} className="h-full object-contain" alt="Upload" />
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <p className="text-sm text-stone-500">Click to upload animal photo</p>
                  </div>
                )}
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">2. Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-stone-400 w-5 h-5" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Indiranagar, Bangalore"
                className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">3. Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any specific observations..."
              className="w-full p-3 border rounded-lg h-24 focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center gap-2 text-sm">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <button
            onClick={handleCreate}
            disabled={!image || !location || loading}
            className="w-full bg-stone-800 text-white py-3 rounded-xl font-semibold hover:bg-stone-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Generate ID Card'}
          </button>
        </div>

        {/* Result Card */}
        <div className="bg-stone-100 rounded-xl p-6 flex flex-col items-center justify-center">
          {profile ? (
            <div className="bg-white p-6 rounded-2xl shadow-lg max-w-sm w-full border border-stone-200">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-amber-600">URBANPAWS ID</h3>
                <p className="text-xs text-stone-400">Official Stray Registry</p>
              </div>
              
              <div className="flex justify-center mb-6">
                <div className="p-2 bg-white border-2 border-amber-100 rounded-lg">
                  <QRCode value={profile.generated_qr_text} size={160} />
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-stone-500">Name</span>
                  <span className="font-semibold">{profile.animal_name}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-stone-500">Species</span>
                  <span className="font-semibold">{profile.species}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-stone-500">Location</span>
                  <span className="font-semibold text-right">{profile.location}</span>
                </div>
                 <div className="flex justify-between border-b pb-2">
                  <span className="text-stone-500">Health</span>
                  <span className="font-semibold text-green-600">{profile.health_condition}</span>
                </div>
              </div>
              
              <div className="mt-4 p-2 bg-stone-50 rounded text-[10px] text-stone-400 font-mono break-all">
                 {profile.generated_qr_text}
              </div>

              <button className="w-full mt-4 flex items-center justify-center gap-2 text-amber-600 font-medium hover:bg-amber-50 py-2 rounded-lg transition-colors">
                <Save className="w-4 h-4" /> Save ID Card
              </button>
            </div>
          ) : (
            <div className="text-center text-stone-400">
              <QrCode className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p>Fill details to generate digital identity</p>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
};