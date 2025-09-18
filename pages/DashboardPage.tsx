
import React, { useState, useEffect } from 'react';
import { getProgress, getTestResults, getBookmarks } from '../services/storageService';
import { getAllQuestions, getQuestionById } from '../services/mcqService';
import { TestResult, MCQ, Bookmark } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, Sector } from 'recharts';
import { Link } from 'react-router-dom';
import { Clock, Target, CheckCircle, Percent } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [recentScores, setRecentScores] = useState<TestResult[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark>({});
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState<MCQ[]>([]);

  useEffect(() => {
    const allQuestions = getAllQuestions();
    const progress = getProgress();
    const results = getTestResults();
    const currentBookmarks = getBookmarks();
    
    setTotalQuestions(allQuestions.length);
    setAttempted(Object.keys(progress).length);
    setCorrect(Object.values(progress).filter(p => p.correct).length);
    setRecentScores(results.slice(0, 5));
    setBookmarks(currentBookmarks);

    const bQuestions = Object.keys(currentBookmarks).map(qId => {
        const chapterId = parseInt(qId.split('q')[0].replace('c', ''), 10);
        return getQuestionById(chapterId, qId);
    }).filter((q): q is MCQ => q !== undefined);
    setBookmarkedQuestions(bQuestions);

  }, []);
  
  const accuracy = attempted > 0 ? (correct / attempted * 100).toFixed(1) : 0;
  
  const progressData = [
    { name: 'Attempted', value: attempted },
    { name: 'Unattempted', value: totalQuestions - attempted },
  ];

  const COLORS = ['#3b82f6', '#e5e7eb'];

  return (
    <div className="py-8 space-y-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h2>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Target className="text-blue-500"/>} title="Total Questions" value={totalQuestions.toString()} />
        <StatCard icon={<CheckCircle className="text-green-500"/>} title="Attempted" value={attempted.toString()} />
        <StatCard icon={<Percent className="text-yellow-500"/>} title="Overall Accuracy" value={`${accuracy}%`} />
        <StatCard icon={<Clock className="text-purple-500"/>} title="Tests Taken" value={recentScores.length.toString()} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Progress Chart */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
          <h3 className="text-lg font-semibold mb-4">Overall Progress</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={progressData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                {progressData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Scores */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold mb-4">Recent Test Scores</h3>
            {recentScores.length > 0 ? (
                <div className="space-y-4">
                    {recentScores.map(score => (
                        <div key={score.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg flex justify-between items-center">
                            <div>
                                <p className="font-semibold">{score.chapterTitle}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(score.date).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-lg text-primary-500">{score.accuracy}%</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{score.score}/{score.totalQuestions} correct</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 mt-8">No test scores yet. Take a test to see your results here!</p>
            )}
        </div>
      </div>

      {/* Bookmarked Questions */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-4">Bookmarked Questions</h3>
        {bookmarkedQuestions.length > 0 ? (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {bookmarkedQuestions.map(q => (
              <div key={q.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="font-medium">{q.question}</p>
                <Link to={`/mcq/practice/${q.id.split('q')[0].replace('c', '')}`} className="text-sm text-primary-500 hover:underline mt-1 inline-block">
                  Go to chapter
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400 mt-8">You haven't bookmarked any questions yet.</p>
        )}
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string; }> = ({ icon, title, value }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md flex items-center space-x-4">
        <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
        </div>
    </div>
);


export default DashboardPage;
