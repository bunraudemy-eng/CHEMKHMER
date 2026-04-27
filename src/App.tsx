/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Beaker, Sparkles, Languages, AlertCircle, RefreshCcw, X } from 'lucide-react';
import { ImageUpload } from './components/ImageUpload';
import { ResultDisplay } from './components/ResultDisplay';
import { generateChemistryExercises, type GenerationResult } from './services/chemistryService';
import { cn } from '@/src/lib/utils';

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<(GenerationResult & { id?: string }) | null>(null);
  const [history, setHistory] = useState<(GenerationResult & { id: string, date: string })[]>([]);
  const [difficulty, setDifficulty] = useState<'ងាយស្រួល' | 'មធ្យម' | 'ពិបាក'>('មធ្យម');

  useEffect(() => {
    const saved = localStorage.getItem('chemistry_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  const handleImageSelect = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => {
          const base64String = reader.result as string;
          resolve(base64String.split(',')[1]);
        };
      });
      reader.readAsDataURL(file);
      const base64Data = await base64Promise;

      const data = await generateChemistryExercises(base64Data, file.type, difficulty);
      
      const newEntry = { 
        ...data, 
        id: crypto.randomUUID(), 
        date: new Date().toLocaleDateString('kh-KH', { day: 'numeric', month: 'short' }) 
      };
      
      setResult(newEntry);
      
      const updatedHistory = [newEntry, ...history].slice(0, 20);
      setHistory(updatedHistory);
      localStorage.setItem('chemistry_history', JSON.stringify(updatedHistory));
    } catch (err) {
      console.error(err);
      setError("មានបញ្ហាក្នុងការបង្កើតលំហាត់។ សូមព្យាយាមម្ដងទៀតជាមួយរូបភាពច្បាស់ជាងមុន។");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem('chemistry_history', JSON.stringify(updated));
    if (result?.id === id) setResult(null);
  };

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (items) {
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.indexOf("image") !== -1) {
            const blob = items[i].getAsFile();
            if (blob) {
              handleImageSelect(blob);
            }
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [history, result]);

  const reset = () => {
    setResult(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 flex flex-col">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-slate-200 px-6 sm:px-8 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-xl italic shadow-lg shadow-indigo-100 font-sans">គ</div>
          <h1 className="text-2xl font-black tracking-tight text-indigo-900 uppercase font-sans">CHEMI<span className="text-indigo-500">KHMER</span></h1>
        </div>
        
        <div className="hidden lg:flex gap-8 items-center text-sm font-black uppercase tracking-widest text-slate-400 font-sans">
          <button className="text-indigo-600 border-b-2 border-indigo-600 pb-1">ផ្ទាំងគ្រប់គ្រង</button>
          <button className="hover:text-slate-600 transition-colors">បណ្ណាល័យ</button>
          <button className="hover:text-slate-600 transition-colors">កំណត់កម្រិត</button>
          <button className="ml-4 px-6 py-2 bg-indigo-600 text-white rounded-full shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 text-xs font-sans">គណនី</button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col lg:flex-row p-6 sm:p-8 gap-8 max-w-7xl mx-auto w-full overflow-hidden">
        
        {/* Left Panel: Input & History */}
        <div className="w-full lg:w-[380px] flex flex-col gap-6 flex-shrink-0 overflow-y-auto custom-scrollbar pr-1 max-h-[calc(100vh-120px)]">
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-200 flex flex-col gap-5">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-2 font-sans">ប្រភពឯកសារ (SOURCE)</h2>
            
            <ImageUpload onImageSelect={handleImageSelect} isLoading={isLoading} />

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-2xl">
                <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest font-sans">ភាសាដើម</div>
                <div className="font-black text-indigo-900 italic font-sans">EN/FR/VN/ZH</div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-sans">ប្រព័ន្ធ AI</div>
                <div className="font-black text-slate-900 leading-tight font-sans">Gemini</div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 p-2 rounded-2xl flex gap-1">
              {(['ងាយស្រួល', 'មធ្យម', 'ពិបាក'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={cn(
                    "flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all",
                    difficulty === level 
                      ? "bg-white text-indigo-600 shadow-sm border border-indigo-100" 
                      : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  {level}
                </button>
              ))}
            </div>

            {result && (
              <button
                onClick={reset}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 font-sans"
              >
                <RefreshCcw className="w-5 h-5" />
                ថតថ្មី
              </button>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-5 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-600 text-sm font-black italic shadow-sm"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="font-sans">{error}</span>
              </motion.div>
            )}
          </div>

          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-200 flex flex-col gap-4">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-2 font-sans">ប្រវត្តិ (HISTORY)</h2>
            <div className="space-y-3">
              {history.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-slate-100 rounded-3xl">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 font-sans">គ្មានប្រវត្តិ</p>
                </div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => setResult(item)}
                    className={cn(
                      "group relative p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1",
                      result?.id === item.id ? "bg-indigo-50 border-indigo-200" : "bg-slate-50 border-slate-100 hover:border-indigo-100"
                    )}
                  >
                    <p className="text-sm font-black text-slate-900 truncate pr-6 font-sans italic">{item.summary}</p>
                    <p className="text-[10px] font-bold text-slate-400 font-sans">{item.date}</p>
                    <button
                      onClick={(e) => deleteHistoryItem(item.id, e)}
                      className="absolute top-3 right-3 p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 text-slate-300 hover:text-red-500 transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl flex flex-col justify-between min-h-[250px]">
            <div>
              <h3 className="text-2xl font-black mb-4 leading-tight italic tracking-tight font-sans">ចំណេះដឹងគីមីវិទ្យា<br/>នៅចុងម្រាមដៃរបស់អ្នក</h3>
              <p className="text-slate-400 text-sm leading-relaxed font-medium font-sans">
                បម្លែងខ្លឹមសារមេរៀនពីសៀវភៅល្បីៗលើពិភពលោក ឱ្យទៅជាលំហាត់ដែលសមស្របតាមកម្មវិធីសិក្សារបស់កម្ពុជា។
              </p>
            </div>
            <div className="flex items-center gap-2 mt-8">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]"></div>
              <span className="text-[10px] font-black tracking-[0.3em] text-slate-500 uppercase font-sans">AI System Ready</span>
            </div>
          </div>
        </div>

        {/* Right Panel: Output */}
        <div className="flex-1 bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[500px]">
          <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10 backdrop-blur-md bg-white/90">
            <h2 className="text-xl font-black tracking-tight text-slate-900">លទ្ធផលលំហាត់គីមី (PREVIEW)</h2>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  const content = document.getElementById('capture-area')?.innerText;
                  if (content) navigator.clipboard.writeText(content);
                }}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-colors"
              >
                ចម្លង
              </button>
              <button 
                onClick={() => window.print()}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
              >
                បោះពុម្ព
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              {!result ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center p-12 text-center"
                >
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-8 border border-slate-100">
                    <Beaker className="w-10 h-10 text-slate-200" />
                  </div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 mb-3 italic uppercase">រង់ចាំការវិភាគ...</h2>
                  <p className="text-slate-400 max-w-xs font-bold uppercase text-[10px] tracking-widest">
                    សូមបញ្ចូលរូបភាពសៀវភៅ ឬទំព័រសិក្សាគីមីវិទ្យា
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-2"
                >
                  <ResultDisplay result={result} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.4em] italic leading-none">Powered by Chemistry Engine v2.0</p>
          </div>
        </div>
      </main>
    </div>
  );
}
