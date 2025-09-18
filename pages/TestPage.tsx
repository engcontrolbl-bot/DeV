
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MCQ } from '../types';
import { getQuestionsForChapter } from '../services/mcqService';
import { Timer } from 'lucide-react';
import { CHAPTERS } from '../constants';

const TestPage: React.FC = () => {
    const { chapterId } = useParams<{ chapterId: string }>();
    const navigate = useNavigate();
    const [questions, setQuestions] = useState<MCQ[]>([]);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [isStarted, setIsStarted] = useState(false);
    const [numQuestions, setNumQuestions] = useState(10);

    const chapter = chapterId ? CHAPTERS.find(c => c.id === parseInt(chapterId, 10)) : undefined;

    const allChapterQuestions = chapterId ? getQuestionsForChapter(parseInt(chapterId)) : [];

    const startTest = () => {
        const shuffled = [...allChapterQuestions].sort(() => 0.5 - Math.random());
        const selectedQuestions = shuffled.slice(0, numQuestions);
        setQuestions(selectedQuestions);
        setTimeRemaining(selectedQuestions.length * 60); // 1 minute per question
        setIsStarted(true);
    };

    const handleSubmit = useCallback(() => {
        navigate('/mcq/results', { 
            state: { 
                questions, 
                answers, 
                timeTaken: (questions.length * 60) - timeRemaining,
                chapterId: chapterId,
                chapterTitle: chapter?.title || `Chapter ${chapterId}`
            } 
        });
    }, [navigate, questions, answers, timeRemaining, chapterId, chapter]);

    useEffect(() => {
        if (!isStarted || timeRemaining <= 0) return;
        const timerId = setInterval(() => {
            setTimeRemaining(time => {
                if (time <= 1) {
                    clearInterval(timerId);
                    handleSubmit();
                    return 0;
                }
                return time - 1;
            });
        }, 1000);

        return () => clearInterval(timerId);
    }, [isStarted, timeRemaining, handleSubmit]);


    const handleOptionSelect = (questionId: string, optionIndex: number) => {
        setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            handleSubmit();
        }
    };
    
    if (!isStarted) {
        return (
            <div className="flex flex-col items-center justify-center h-full py-10">
                <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md text-center max-w-md">
                    <h2 className="text-2xl font-bold mb-4">Start Test: {chapter?.title || `Chapter ${chapterId}`}</h2>
                    <p className="text-gray-600 dark:text-gray-300 mb-6">Select the number of questions for your test.</p>
                    <div className="mb-6">
                        <label htmlFor="numQuestions" className="block mb-2 text-sm font-medium">Number of Questions</label>
                        <select
                            id="numQuestions"
                            value={numQuestions}
                            onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                        >
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="15">15</option>
                            <option value="20">20</option>
                        </select>
                    </div>
                    <button onClick={startTest} className="w-full bg-primary-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-600 transition-colors">
                        Start Test
                    </button>
                </div>
            </div>
        );
    }
    
    if (questions.length === 0) return <div>No questions available.</div>;

    const currentQuestion = questions[currentQuestionIndex];
    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="py-8 max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Test: {chapter?.title || `Chapter ${chapterId}`}</h2>
                <div className="flex items-center gap-2 font-semibold text-red-500 bg-red-100 dark:bg-red-900/50 px-3 py-1.5 rounded-full">
                    <Timer size={18} />
                    <span>{formatTime(timeRemaining)}</span>
                </div>
            </div>
             <p className="text-gray-500 dark:text-gray-400 mb-6">Question {currentQuestionIndex + 1} of {questions.length}</p>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                 <p className="text-lg font-semibold mb-4">{currentQuestion.question}</p>
                 <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => {
                        const isSelected = answers[currentQuestion.id] === index;
                        return (
                            <button key={index} onClick={() => handleOptionSelect(currentQuestion.id, index)}
                                className={`w-full text-left p-4 border rounded-lg transition-colors ${isSelected ? 'bg-primary-100 border-primary-500 dark:bg-primary-900/50 dark:border-primary-500' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                {option}
                            </button>
                        );
                    })}
                 </div>
            </div>

            <div className="flex justify-end mt-6">
                <button onClick={handleNext}
                    className="py-2 px-6 bg-primary-500 text-white rounded-lg hover:bg-primary-600">
                    {currentQuestionIndex === questions.length - 1 ? 'Submit' : 'Next'}
                </button>
            </div>
        </div>
    );
};

export default TestPage;