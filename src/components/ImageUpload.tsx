import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, MousePointerClick, FileText, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface ImageUploadProps {
  onImageSelect: (file: File) => void;
  isLoading: boolean;
}

export function ImageUpload({ onImageSelect, isLoading }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setPreview(URL.createObjectURL(file));
      onImageSelect(file);
    }
  }, [onImageSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
      'application/pdf': ['.pdf']
    },
    multiple: false,
    disabled: isLoading
  } as any);

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
  };

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={cn(
          "relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 min-h-[220px] flex flex-col items-center justify-center p-8 bg-slate-50",
          isDragActive ? "border-indigo-500 bg-indigo-50/50" : "border-slate-200 hover:border-indigo-300",
          isLoading && "opacity-50 cursor-not-allowed"
        )}
      >
        <input {...getInputProps()} />
        
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full h-full flex flex-col items-center"
            >
              <img
                src={preview}
                alt="Preview"
                className="max-h-[300px] rounded-xl shadow-lg border border-slate-200 object-contain"
              />
              <button
                onClick={clearSelection}
                className="absolute -top-3 -right-3 bg-white border border-slate-200 p-2 rounded-full shadow-lg hover:bg-slate-50 transition-colors"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
              <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 italic">
                <FileText className="w-4 h-4" />
                បានជ្រើសរើសរូបភាព
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center text-center gap-4"
            >
              <div className="w-14 h-14 bg-white rounded-xl shadow-sm border border-slate-100 text-indigo-500 rounded-full flex items-center justify-center transition-transform group-hover:scale-110">
                <Upload className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight italic">
                  អូសទម្លាក់សៀវភៅ ឬឯកសារ
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                  ភាសា: EN, FR, VN, ZH
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center p-6 text-center">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
            <p className="text-slate-900 font-black text-sm uppercase tracking-widest italic animate-pulse">
              កំពុងវិភាគមេរៀន...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
