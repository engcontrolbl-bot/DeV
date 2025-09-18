
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CHAPTERS } from '../constants';
import { getQuestionsForChapter } from '../services/mcqService';
import { saveCustomMcqsForChapter, getCustomMcqsForChapter, removeCustomMcqsForChapter } from '../services/storageService';
import { MCQ } from '../types';
import { Upload, Play, CheckCircle, FileText, AlertTriangle, Trash2 } from 'lucide-react';

const isMCQ = (obj: any): obj is MCQ => {
    return (
        obj &&
        typeof obj.id === 'string' &&
        typeof obj.question === 'string' &&
        Array.isArray(obj.options) &&
        obj.options.length > 0 &&
        obj.options.every((opt: any) => typeof opt === 'string') &&
        typeof obj.answer === 'number' &&
        obj.answer >= 0 &&
        obj.answer < obj.options.length
    );
};

const ChapterCard: React.FC<{ chapter: { id: number; title: string } }> = ({ chapter }) => {
    const [isCustom, setIsCustom] = useState(false);
    const [questionCount, setQuestionCount] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();

    const updateState = () => {
        const questions = getQuestionsForChapter(chapter.id);
        const customQuestions = getCustomMcqsForChapter(chapter.id);
        setQuestionCount(questions.length);
        setIsCustom(!!customQuestions);
    };

    useEffect(() => {
        updateState();
    }, [chapter.id]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError(null);
        if (file.type !== 'application/json') {
            setError('Invalid file type. Please upload a JSON file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string') throw new Error('Failed to read file content.');
                const data = JSON.parse(text);

                if (Array.isArray(data) && data.length > 0 && data.every(isMCQ)) {
                    saveCustomMcqsForChapter(chapter.id, data);
                    updateState();
                } else {
                    throw new Error('Invalid JSON format or empty array.');
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to parse JSON file.');
            } finally {
                 if(fileInputRef.current) fileInputRef.current.value = "";
            }
        };
        reader.readAsText(file);
    };
    
    const handleRemoveCustom = () => {
        if (window.confirm('Are you sure you want to remove the custom quiz and revert to default questions?')) {
            removeCustomMcqsForChapter(chapter.id);
            updateState();
        }
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-5 flex flex-col justify-between">
            <div>
                <h3 className="text-lg font-semibold">{chapter.title}</h3>
                {isCustom ? (
                     <p className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 mt-1">
                        <CheckCircle size={14}/> Custom quiz loaded ({questionCount} questions)
                    </p>
                ) : (
                    <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mt-1">
                        <FileText size={14}/> Default sample questions ({questionCount} questions)
                    </p>
                )}
            </div>
             {error && (
                <div className="mt-2 text-xs bg-red-100 text-red-700 p-2 rounded-md flex items-center gap-1">
                    <AlertTriangle size={14}/> {error}
                </div>
             )}
            <div className="flex gap-2 mt-4">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="application/json" />
                <button
                    onClick={() => navigate(`/mcq/practice/${chapter.id}`)}
                    disabled={questionCount === 0}
                    className="flex-grow flex items-center justify-center gap-2 text-sm font-semibold py-2 px-3 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:bg-gray-300 dark:disabled:bg-gray-600"
                >
                    <Play size={16}/> Start Practice
                </button>
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 text-sm font-semibold py-2 px-3 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
                >
                    <Upload size={16}/> {isCustom ? 'Replace' : 'Upload'}
                </button>
                 {isCustom && (
                    <button onClick={handleRemoveCustom} className="p-2 rounded-lg text-gray-400 hover:bg-red-100 hover:text-red-500 dark:hover:bg-red-900/50">
                        <Trash2 size={18}/>
                    </button>
                )}
            </div>
        </div>
    );
}

const McqPage: React.FC = () => {
  return (
    <div className="py-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">MCQ Chapters</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CHAPTERS.map(chapter => (
          <ChapterCard key={chapter.id} chapter={chapter} />
        ))}
      </div>
    </div>
  );
};

export default McqPage;