
import { MCQ, Chapter } from '../types';
import { sampleMcqData } from '../data/mcqData';
import { getCustomMcqsForChapter } from './storageService';

let allMcqs: Record<string, MCQ[]> = {};

const loadAllMcqs = (): void => {
  if (Object.keys(allMcqs).length === 0) {
    allMcqs = sampleMcqData;
  }
};

loadAllMcqs();

export const getQuestionsForChapter = (chapterId: number): MCQ[] => {
  const customQuestions = getCustomMcqsForChapter(chapterId);
  if (customQuestions && customQuestions.length > 0) {
      return customQuestions;
  }
  return allMcqs[`chapter${chapterId}`] || [];
};

export const getQuestionById = (chapterId: number, questionId: string): MCQ | undefined => {
  const chapterQuestions = getQuestionsForChapter(chapterId);
  return chapterQuestions.find(q => q.id === questionId);
};

export const getChapterDetails = (chapterId: number): Omit<Chapter, 'title'> => {
  const questions = getQuestionsForChapter(chapterId);
  return { id: chapterId, totalQuestions: questions.length };
};

export const getAllQuestions = (): MCQ[] => {
    // Note: This will now include custom questions if they are loaded for any chapter.
    // To get a consistent "total", we might need a more complex function, but for now, this is dynamic.
    const customMcqs = Object.values(getCustomMcqsForChapter(0) || {});
    const defaultMcqs = Object.values(allMcqs);
    // This isn't perfect as it doesn't respect overrides, but it gives a general idea.
    // A better approach would be to iterate through all chapters.
    let allQuestions: MCQ[] = [];
     for(let i = 1; i <= 20; i++){
        allQuestions = allQuestions.concat(getQuestionsForChapter(i));
     }
    return allQuestions;
};