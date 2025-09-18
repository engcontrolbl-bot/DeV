
import React, { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { MCQ, TestResult } from '../types';
import { saveTestResult } from '../services/storageService';
import { CheckCircle, XCircle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const ResultsPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { questions, answers, timeTaken, chapterId, chapterTitle } = (location.state as {
        questions: MCQ[];
        answers: Record<string, number>;
        timeTaken: number;
        chapterId: string;
        chapterTitle: string;
    } || {});

    const { score, totalQuestions, accuracy, correctAnswers, incorrectAnswers } = useMemo(() => {
        if (!questions) return { score: 0, totalQuestions: 0, accuracy: 0, correctAnswers: [], incorrectAnswers: [] };

        let correctCount = 0;
        const correct: MCQ[] = [];
        const incorrect: MCQ[] = [];

        questions.forEach(q => {
            if (answers[q.id] === q.answer) {
                correctCount++;
                correct.push(q);
            } else {
                incorrect.push(q);
            }
        });

        const total = questions.length;
        const acc = total > 0 ? (correctCount / total) * 100 : 0;
        return {
            score: correctCount,
            totalQuestions: total,
            accuracy: Math.round(acc),
            correctAnswers: correct,
            incorrectAnswers: incorrect,
        };
    }, [questions, answers]);

    useEffect(() => {
        if (!questions) {
            navigate('/mcq');
            return;
        }

        const result: TestResult = {
            id: new Date().toISOString(),
            chapterId: parseInt(chapterId, 10),
            chapterTitle,
            score,
            totalQuestions,
            accuracy,
            timeTaken,
            date: new Date().toISOString(),
        };
        saveTestResult(result);
    }, [questions, chapterId, chapterTitle, score, totalQuestions, accuracy, timeTaken, navigate]);

    if (!questions) return null;

    const chartData = [
        { name: 'Correct', value: score },
        { name: 'Incorrect', value: totalQuestions - score },
    ];
    const COLORS = ['#10b981', '#ef4444'];

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}m ${secs}s`;
    };

    return (
        <div className="py-8 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-2">Test Results</h2>
            <p className="text-center text-gray-500 dark:text-gray-400 mb-8">{chapterTitle}</p>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Score</p>
                        <p className="text-4xl font-bold">{score}<span className="text-2xl font-normal text-gray-500">/{totalQuestions}</span></p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Accuracy</p>
                        <p className="text-4xl font-bold text-primary-500">{accuracy}%</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Time Taken</p>
                        <p className="text-4xl font-bold">{formatTime(timeTaken)}</p>
                    </div>
                </div>
                <div className="h-64 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value">
                                {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4">Review Answers</h3>
                {questions.map((q, index) => (
                    <div key={q.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-3 shadow-sm">
                        <p className="font-medium">{index + 1}. {q.question}</p>
                        <div className="text-sm mt-2">
                            <p>Correct answer: <span className="font-semibold text-green-600">{q.options[q.answer]}</span></p>
                            {answers[q.id] !== undefined ? (
                                <p>Your answer: 
                                    <span className={`font-semibold ${answers[q.id] === q.answer ? 'text-green-600' : 'text-red-600'}`}>
                                        {q.options[answers[q.id]]}
                                        {answers[q.id] === q.answer ? <CheckCircle className="inline ml-1 h-4 w-4"/> : <XCircle className="inline ml-1 h-4 w-4"/>}
                                    </span>
                                </p>
                            ) : (
                                <p className="font-semibold text-gray-500">Not Answered</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="text-center">
                <Link to="/mcq" className="py-2 px-6 bg-primary-500 text-white rounded-lg hover:bg-primary-600">
                    Back to Chapters
                </Link>
            </div>
        </div>
    );
};

export default ResultsPage;
