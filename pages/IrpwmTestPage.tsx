import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MCQ } from '../types';
import { UploadCloud, FileJson, AlertTriangle, PlayCircle, ArrowLeft, ArrowRight, CheckCircle, XCircle } from 'lucide-react';

const IrpwmTestPage: React.FC = () => {
    const navigate = useNavigate();

    // State for file upload section
    const [fileName, setFileName] = useState<string | null>(null);
    const [loadedQuestions, setLoadedQuestions] = useState<MCQ[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isTestActive, setIsTestActive] = useState(false);

    // State for the active test
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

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

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setLoadedQuestions(null);
        setFileName(null);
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
                    setLoadedQuestions(data);
                    setFileName(file.name);
                    setError(null);
                } else {
                    throw new Error('Invalid JSON format. Expected a non-empty array of MCQ objects with the correct structure.');
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to parse JSON file.');
                setLoadedQuestions(null);
                setFileName(null);
            }
        };
        reader.onerror = () => setError('Error reading the file.');
        reader.readAsText(file);
    };

    const handleStartTest = () => {
        if (loadedQuestions && loadedQuestions.length > 0) {
            setIsTestActive(true);
            setCurrentQuestionIndex(0);
            setAnswers({});
        } else {
            setError('Cannot start test. No valid questions are loaded.');
        }
    };

    const handleSubmit = useCallback(() => {
        if (!loadedQuestions) return;
        navigate('/mcq/results', {
            state: {
                questions: loadedQuestions,
                answers,
                timeTaken: 0, // No timer in this mode
                chapterId: 'custom',
                chapterTitle: fileName || 'Custom Test',
            }
        });
    }, [navigate, loadedQuestions, answers, fileName]);

    const handleOptionSelect = (questionId: string, optionIndex: number) => {
        if (answers[questionId] !== undefined) return; // Prevent changing answer
        setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    };

    const handleNext = () => {
        if (loadedQuestions && currentQuestionIndex < loadedQuestions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            handleSubmit();
        }
    };
    
    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    if (isTestActive && loadedQuestions) {
        const currentQuestion = loadedQuestions[currentQuestionIndex];
        const isAnswered = answers[currentQuestion.id] !== undefined;
        
        return (
            <div className="py-8 max-w-2xl mx-auto">
                <div className="flex justify-between items-center mb-4">
                     <h2 className="text-2xl font-bold truncate pr-4" title={fileName || 'Custom Test'}>
                        Test: {fileName || 'Custom Test'}
                    </h2>
                </div>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Question {currentQuestionIndex + 1} of {loadedQuestions.length}</p>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <p className="text-lg font-semibold mb-4">{currentQuestion.question}</p>
                    <div className="space-y-3">
                        {currentQuestion.options.map((option, index) => {
                             const isCorrect = index === currentQuestion.answer;
                             const isSelected = answers[currentQuestion.id] === index;

                             let optionClass = "border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700";
                             if (isAnswered) {
                                 if (isCorrect) {
                                     optionClass = "bg-green-100 border-green-500 dark:bg-green-900/50 dark:border-green-500";
                                 } else if (isSelected && !isCorrect) {
                                     optionClass = "bg-red-100 border-red-500 dark:bg-red-900/50 dark:border-red-500";
                                 }
                             }

                            return (
                                <button key={index} onClick={() => handleOptionSelect(currentQuestion.id, index)}
                                    disabled={isAnswered}
                                    className={`w-full text-left p-4 border rounded-lg transition-colors flex items-center justify-between ${optionClass}`}>
                                    <span>{option}</span>
                                    {isAnswered && isCorrect && <CheckCircle className="text-green-600"/>}
                                    {isAnswered && isSelected && !isCorrect && <XCircle className="text-red-600"/>}
                                </button>
                            );
                        })}
                    </div>
                     {isAnswered && currentQuestion.explanation && (
                        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-500 rounded-r-lg">
                            <h4 className="font-bold">Explanation</h4>
                            <p className="text-sm">{currentQuestion.explanation}</p>
                        </div>
                    )}
                </div>

                <div className="flex justify-between mt-6">
                     <button onClick={handlePrevious} disabled={currentQuestionIndex === 0}
                        className="flex items-center gap-2 py-2 px-4 bg-gray-200 dark:bg-gray-700 rounded-lg disabled:opacity-50">
                        <ArrowLeft size={16} /> Previous
                    </button>
                    <button onClick={handleNext} className="flex items-center gap-2 py-2 px-6 bg-primary-500 text-white rounded-lg hover:bg-primary-600">
                        {currentQuestionIndex === loadedQuestions.length - 1 ? 'Submit' : 'Next'}
                        {currentQuestionIndex < loadedQuestions.length - 1 && <ArrowRight size={16}/>}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="py-8 max-w-2xl mx-auto text-center">
            <FileJson className="mx-auto h-12 w-12 text-primary-500" />
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mt-4">Custom IRPWM Test</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2 mb-6">Upload a JSON file with your own questions to start a test.</p>
            
            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md">
                <label htmlFor="json-upload" className="cursor-pointer border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-10 flex flex-col items-center justify-center hover:border-primary-500 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <UploadCloud className="h-10 w-10 text-gray-400 mb-3" />
                    <span className="font-semibold text-primary-500">Click to upload</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">or drag and drop a JSON file</span>
                </label>
                <input id="json-upload" type="file" className="hidden" accept="application/json" onChange={handleFileChange} />
                
                {fileName && !error && (
                    <div className="mt-4 text-green-600 dark:text-green-400 font-medium">
                        Successfully loaded {loadedQuestions?.length || 0} questions from "{fileName}".
                    </div>
                )}
                 <button onClick={handleStartTest} disabled={!loadedQuestions} className="mt-6 w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary-500 text-white rounded-lg font-semibold hover:bg-primary-600 disabled:bg-primary-300 disabled:cursor-not-allowed transition-colors">
                    <PlayCircle size={20} /> Start Test
                </button>
            </div>

            {error && (
                 <div className="mt-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2 text-left" role="alert">
                    <AlertTriangle />
                    <span>{error}</span>
                </div>
            )}

            <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg text-left text-sm text-gray-600 dark:text-gray-300">
                <p className="font-semibold mb-2">Required JSON Format:</p>
                <pre className="whitespace-pre-wrap bg-gray-200 dark:bg-gray-900 p-3 rounded text-xs">
                    <code>
{`[
  {
    "id": "custom1",
    "question": "Your question here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": 0,
    "explanation": "Optional explanation."
  }
]`}
                    </code>
                </pre>
            </div>
        </div>
    );
};

export default IrpwmTestPage;
