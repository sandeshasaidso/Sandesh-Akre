import React, { useState } from 'react';
import { Panel } from '../components/Panel';
import { Stethoscope, AlertTriangle, Loader2, Camera } from 'lucide-react';
import { analyzeHealth } from '../services/gemini';
import { fileToBase64 } from '../utils';
import ReactMarkdown from 'react-markdown';

export const HealthAnalyzer: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const result = await analyzeHealth(image);
      setReport(result);
    } catch (error) {
      console.error(error);
      setReport("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const base64 = await fileToBase64(e.target.files[0]);
      setImage(base64);
    }
  };

  return (
    <Panel 
      title="AI Health Analyzer" 
      description="Upload a photo to detect injuries and get first-aid advice."
      icon={<Stethoscope className="w-8 h-8" />}
    >
      <div className="space-y-6">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            <strong>Disclaimer:</strong> This AI tool is for preliminary assessment only. Always consult a veterinarian for serious injuries.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
             <div className="bg-stone-50 border-2 border-dashed border-stone-300 rounded-xl p-8 text-center hover:bg-stone-100 transition-colors relative mb-6">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {image ? (
                  <img src={`data:image/jpeg;base64,${image}`} alt="Preview" className="max-h-64 mx-auto rounded-lg shadow-md" />
                ) : (
                  <div className="flex flex-col items-center text-stone-400">
                    <Camera className="w-12 h-12 mb-2" />
                    <p>Upload photo of injury/condition</p>
                  </div>
                )}
              </div>
              <button
                onClick={handleAnalyze}
                disabled={!image || loading}
                className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? <Loader2 className="animate-spin" /> : 'Analyze Condition'}
              </button>
          </div>

          <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm min-h-[300px]">
            {report ? (
              <div className="prose prose-stone max-w-none prose-headings:text-stone-800 prose-a:text-amber-600">
                <ReactMarkdown>{report}</ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-stone-400">
                <Stethoscope className="w-16 h-16 mb-4 opacity-20" />
                <p>Health report will be generated here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
};