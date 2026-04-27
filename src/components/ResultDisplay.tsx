import { motion } from 'motion/react';
import { BookOpen, CheckCircle2, ChevronRight, Hash, FileText, FileDown, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { useState } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { type GenerationResult } from '@/src/services/chemistryService';

interface ResultDisplayProps {
  result: GenerationResult;
}

export function ResultDisplay({ result }: ResultDisplayProps) {
  const [isExporting, setIsExporting] = useState(false);

  const exportToTxt = () => {
    let content = `សេចក្ដីសង្ខេបមេរៀន:\n${result.summary}\n\n`;
    content += `លំហាត់អនុវត្ត:\n`;
    result.exercises.forEach((ex, idx) => {
      content += `${idx + 1}. ${ex.question}\n`;
      content += `ចម្លើយ: ${ex.answer}\n\n`;
    });
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'chemistry_exercises.txt';
    link.click();
  };

  const exportToPdf = async () => {
    const element = document.getElementById('capture-area');
    if (!element) return;

    setIsExporting(true);
    try {
      // Hide non-print elements
      const nonPrintElements = document.querySelectorAll('.no-print');
      nonPrintElements.forEach(el => (el as HTMLElement).style.display = 'none');

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        onclone: (clonedDoc) => {
          const captureEl = clonedDoc.getElementById('capture-area');
          if (!captureEl) return;
          
          // Force all elements in the clone to not use oklch by replacing with safe colors
          // and ensuring visibility of answers if they were hidden in details
          const detailsElements = captureEl.querySelectorAll('details');
          detailsElements.forEach(d => d.setAttribute('open', 'true'));

          // Traverse and fix oklch colors (Common in Tailwind 4)
          const allElements = captureEl.querySelectorAll('*');
          allElements.forEach(el => {
            const style = window.getComputedStyle(el);
            const bgColor = style.backgroundColor;
            const borderColor = style.borderColor;
            const color = style.color;

            if (bgColor.includes('oklch')) (el as HTMLElement).style.backgroundColor = '#ffffff';
            if (borderColor.includes('oklch')) (el as HTMLElement).style.borderColor = '#e2e8f0';
            if (color.includes('oklch')) (el as HTMLElement).style.color = '#0f172a';
          });
        }
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; 
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save('chemistry_exercises.pdf');
      
      // Restore non-print elements
      nonPrintElements.forEach(el => (el as HTMLElement).style.display = '');
    } catch (error) {
      console.error('PDF Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-10 px-6">
      {/* Export Options (Floating or pinned) */}
      <div className="flex justify-end gap-3 mb-8 no-print">
        <button 
          onClick={exportToTxt}
          disabled={isExporting}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-black rounded-xl transition-all border border-slate-200"
        >
          <FileText className="w-4 h-4" />
          TEXT
        </button>
        <button 
          onClick={exportToPdf}
          disabled={isExporting}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-indigo-100"
        >
          {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
          PDF
        </button>
      </div>

      <div id="capture-area" className="space-y-12 bg-white p-8 rounded-[3rem]">
        {/* Professor Header */}
        <div className="border-b-4 border-double border-slate-900 pb-8 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black text-slate-900 font-sans tracking-tighter uppercase italic leading-none mb-1">
              Chemistry Elite <span className="text-indigo-600">Archive</span>
            </h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] leading-none">
              Research & Pedagogy • 40+ Years Experience
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest leading-none mb-1">Expert Translation</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Standard Khmer Terminology</p>
          </div>
        </div>

        {/* Topic Summary */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shadow-sm shadow-indigo-50">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">សេចក្ដីសង្ខេបមេរៀន</h2>
        </div>
        <div className="text-xl font-medium text-slate-700 leading-relaxed font-sans italic tracking-tight markdown-body">
          <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
            {result.summary}
          </ReactMarkdown>
        </div>
      </motion.section>

      {/* Exercises Grid */}
      <section className="space-y-8">
        <div className="flex items-center gap-3 mb-2 px-2">
          <div className="p-3 bg-slate-900 rounded-2xl text-white shadow-xl">
            <Hash className="w-6 h-6" />
          </div>
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">លំហាត់អនុវត្ត (EXERCISES)</h2>
        </div>
        
        <div className="grid gap-8">
          {result.exercises.map((ex, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.15 }}
              className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
            >
              <div className="p-8 md:p-10">
                <div className="flex flex-col gap-6">
                  <div className="flex justify-between items-start">
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg font-black text-[10px] uppercase tracking-widest">
                      លំហាត់គំរូ {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex flex-wrap gap-2 justify-end">
                      {ex.concepts.map((concept, cIdx) => (
                        <span 
                          key={cIdx}
                          className="px-3 py-1 bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-tighter rounded-md border border-slate-100"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-2xl font-black font-sans italic tracking-tight leading-tight text-slate-900">
                      លំហាត់សម្រាប់អនុវត្ត
                    </h3>
                    <div className="text-xl text-slate-800 leading-relaxed font-serif markdown-body">
                      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                        {ex.question}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>

                <div className="mt-10 pt-8 border-t border-slate-100">
                  <details className="group/details">
                    <summary className="flex items-center justify-between cursor-pointer list-none text-indigo-600 hover:text-indigo-700 font-black text-sm uppercase tracking-widest transition-colors">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>បង្ហាញចម្លើយជម្រើស</span>
                      </div>
                      <ChevronRight className="w-5 h-5 transition-transform group-open/details:rotate-90" />
                    </summary>
                    <div className="mt-6 p-8 bg-slate-50 rounded-2xl text-lg text-slate-700 leading-relaxed font-serif border border-slate-100 italic markdown-body">
                      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                        {ex.answer}
                      </ReactMarkdown>
                    </div>
                  </details>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  </div>
  );
}
