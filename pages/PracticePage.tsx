
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MCQ } from '../types';
import { getQuestionsForChapter } from '../services/mcqService';
import { toggleBookmark, getBookmarks } from '../services/storageService';
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle, XCircle } from 'lucide-react';
import { CHAPTERS } from '../constants';

const PracticePage: React.FC = () => {
    const { chapterId } = useParams<{ chapterId: string }>();
    const navigate = useNavigate();
    const [questions, setQuestions] = useState<MCQ[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [bookmarks, setBookmarks] = useState(getBookmarks());

    const chapter = chapterId ? CHAPTERS.find(c => c.id === parseInt(chapterId, 10)) : undefined;

    useEffect(() => {
        if (chapterId) {
            const chapterQuestions = getQuestionsForChapter(parseInt(chapterId, 10));
            setQuestions(chapterQuestions);
            setCurrentQuestionIndex(0);
            setAnswers({});
        }
    }, [chapterId]);

    const handleSubmit = useCallback(() => {
        if (!questions || !chapterId) return;
        navigate('/mcq/results', {
            state: {
                questions,
                answers,
                timeTaken: 0, // No timer in this practice mode
                chapterId,
                chapterTitle: chapter?.title || `Chapter ${chapterId}`,
            }
        });
    }, [navigate, questions, answers, chapterId, chapter]);

    const handleOptionSelect = (questionId: string, optionIndex: number) => {
        if (answers[questionId] !== undefined) return; // Prevent changing answer
        setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            handleSubmit();
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const handleBookmarkToggle = () => {
        if (currentQuestion) {
            const newBookmarks = toggleBookmark(currentQuestion.id);
            setBookmarks(newBookmarks);
        }
    };

    if (questions.length === 0) {
        return <div className="text-center py-10">Loading questions or no questions available for this chapter.</div>;
    }

    const currentQuestion = questions[currentQuestionIndex];
    const isAnswered = answers[currentQuestion.id] !== undefined;
    const isBookmarked = bookmarks[currentQuestion.id];

    return (
        <div className="py-8 max-w-2xl mx-auto">
            <Link to="/mcq" className="text-primary-500 hover:underline mb-4 inline-block">&larr; Back to Chapters</Link>
            <h2 className="text-2xl font-bold mb-2">Practice: {chapter?.title || `Chapter ${chapterId}`}</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Question {currentQuestionIndex + 1} of {questions.length}</p>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-start mb-4">
                    <p className="text-lg font-semibold">{currentQuestion.question}</p>
                    <button onClick={handleBookmarkToggle} className={`p-2 rounded-full ${isBookmarked ? 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/50' : 'text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                        <Bookmark fill={isBookmarked ? 'currentColor' : 'none'}/>
                    </button>
                </div>
                <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => {
                        const isCorrect = index === currentQuestion.answer;
                        const isSelected = answers[currentQuestion.id] === index;
                        
                        let optionClass = "border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700";
                        if(isAnswered) {
                            if (isCorrect) optionClass = "bg-green-100 border-green-500 dark:bg-green-900/50 dark:border-green-500";
                            else if (isSelected && !isCorrect) optionClass = "bg-red-100 border-red-500 dark:bg-red-900/50 dark:border-red-500";
                        }
                        
                        return (
                            <button key={index} onClick={() => handleOptionSelect(currentQuestion.id, index)} disabled={isAnswered}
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
                <button onClick={handleNext}
                    className="flex items-center gap-2 py-2 px-4 bg-primary-500 text-white rounded-lg">
                    {currentQuestionIndex === questions.length - 1 ? 'Submit' : 'Next'}
                    {currentQuestionIndex < questions.length - 1 && <ArrowRight size={16}/>}
                </button>
            </div>
        </div>
    );
};

export default PracticePage;