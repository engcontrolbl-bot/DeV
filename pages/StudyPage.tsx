
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CHAPTERS } from '../constants';
import { getPdfs, savePdf, removePdf } from '../services/storageService';
import { PdfStore } from '../types';
import { File, Upload, Trash2, Book, AlertTriangle } from 'lucide-react';
import { samplePdfs, initializeSamplePdfs } from '../data/samplePdfs';


const StudyPage: React.FC = () => {
  const [pdfs, setPdfs] = useState<PdfStore>({});
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    initializeSamplePdfs(); // Preload sample PDFs if not already there
    setPdfs(getPdfs());
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0] && selectedChapter) {
      const file = event.target.files[0];
      if (file.type !== 'application/pdf') {
        setError('Please select a valid PDF file.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('File size exceeds 5MB. Please choose a smaller PDF.');
        return;
      }
      setError(null);

      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target && typeof e.target.result === 'string') {
          const base64Pdf = e.target.result;
          savePdf(selectedChapter, base64Pdf);
          setPdfs(getPdfs());
        }
      };
      reader.onerror = () => {
        setError('Failed to read the file.');
      };
      reader.readAsDataURL(file);
    }
  };
  
  const triggerFileInput = (chapterId: number) => {
    setSelectedChapter(chapterId);
    fileInputRef.current?.click();
  };

  const handleViewPdf = (chapterId: number) => {
    if (pdfs[chapterId]) {
      navigate(`/study/${chapterId}`);
    }
  };

  const handleRemovePdf = (e: React.MouseEvent, chapterId: number) => {
    e.stopPropagation();
    if(window.confirm('Are you sure you want to remove this PDF?')) {
        removePdf(chapterId);
        setPdfs(getPdfs());
    }
  }

  return (
    <div className="py-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Study Materials</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6 flex items-center" role="alert">
          <AlertTriangle className="mr-2"/>
          <span className="block sm:inline">{error}</span>
          <button onClick={() => setError(null)} className="absolute top-0 bottom-0 right-0 px-4 py-3">
             <span className="text-2xl">×</span>
          </button>
        </div>
      )}
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="application/pdf"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {CHAPTERS.map(chapter => {
          const hasPdf = !!pdfs[chapter.id];
          return (
            <div
              key={chapter.id}
              className={`bg-white dark:bg-gray-800 rounded-xl shadow-md p-5 flex flex-col justify-between transition-all duration-300 ${hasPdf ? 'cursor-pointer hover:shadow-lg hover:-translate-y-1' : ''}`}
              onClick={() => handleViewPdf(chapter.id)}
            >
              <div className="flex justify-between items-start">
                  <div className={`p-3 rounded-full ${hasPdf ? 'bg-primary-100 dark:bg-primary-900' : 'bg-gray-100 dark:bg-gray-700'}`}>
                      {hasPdf ? <File className="h-6 w-6 text-primary-500" /> : <Book className="h-6 w-6 text-gray-500" />}
                  </div>
                  {hasPdf && (
                    <button onClick={(e) => handleRemovePdf(e, chapter.id)} className="p-1.5 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-500 dark:hover:bg-red-900/50">
                        <Trash2 size={18} />
                    </button>
                  )}
              </div>
              <div>
                <h3 className="font-semibold text-lg mt-4">{chapter.title}</h3>
                <p className={`text-sm ${hasPdf ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                  {hasPdf ? 'PDF ready' : 'No PDF uploaded'}
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); triggerFileInput(chapter.id); }}
                className="mt-4 w-full flex items-center justify-center gap-2 text-sm font-semibold py-2 px-4 rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors"
              >
                <Upload size={16} /> {hasPdf ? 'Change PDF' : 'Upload PDF'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StudyPage;
