
import { UserProgress, TestResult, Bookmark, PdfStore, MCQ } from '../types';

const PROGRESS_KEY = 'edu_master_progress';
const RESULTS_KEY = 'edu_master_results';
const BOOKMARKS_KEY = 'edu_master_bookmarks';
const PDFS_KEY = 'edu_master_pdfs';
const CUSTOM_MCQS_KEY = 'edu_master_custom_mcqs';

const get = <T,>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading from localStorage key "${key}":`, error);
        return defaultValue;
    }
};

const set = <T,>(key: string, value: T): void => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error writing to localStorage key "${key}":`, error);
    }
};

// Progress
export const getProgress = (): UserProgress => get<UserProgress>(PROGRESS_KEY, {});
export const saveProgress = (progress: UserProgress): void => set(PROGRESS_KEY, progress);

// Test Results
export const getTestResults = (): TestResult[] => get<TestResult[]>(RESULTS_KEY, []);
export const saveTestResult = (result: TestResult): void => {
    const results = getTestResults();
    results.unshift(result); // Add to the beginning
    set(RESULTS_KEY, results.slice(0, 50)); // Keep last 50 results
};

// Bookmarks
export const getBookmarks = (): Bookmark => get<Bookmark>(BOOKMARKS_KEY, {});
export const saveBookmarks = (bookmarks: Bookmark): void => set(BOOKMARKS_KEY, bookmarks);
export const toggleBookmark = (questionId: string): Bookmark => {
    const bookmarks = getBookmarks();
    if (bookmarks[questionId]) {
        delete bookmarks[questionId];
    } else {
        bookmarks[questionId] = true;
    }
    saveBookmarks(bookmarks);
    return bookmarks;
}

// PDFs
export const getPdfs = (): PdfStore => get<PdfStore>(PDFS_KEY, {});
export const savePdf = (chapterId: number, pdfData: string): void => {
    const pdfs = getPdfs();
    pdfs[chapterId] = pdfData;
    set(PDFS_KEY, pdfs);
};
export const getPdfForChapter = (chapterId: number): string | undefined => {
    const pdfs = getPdfs();
    return pdfs[chapterId];
}
export const removePdf = (chapterId: number): void => {
    const pdfs = getPdfs();
    delete pdfs[chapterId];
    set(PDFS_KEY, pdfs);
}

// Custom MCQs
export const getCustomMcqs = (): Record<number, MCQ[]> => get<Record<number, MCQ[]>>(CUSTOM_MCQS_KEY, {});

export const saveCustomMcqsForChapter = (chapterId: number, questions: MCQ[]): void => {
    const allCustomMcqs = getCustomMcqs();
    allCustomMcqs[chapterId] = questions;
    set(CUSTOM_MCQS_KEY, allCustomMcqs);
};

export const getCustomMcqsForChapter = (chapterId: number): MCQ[] | null => {
    const allCustomMcqs = getCustomMcqs();
    return allCustomMcqs[chapterId] || null;
};

export const removeCustomMcqsForChapter = (chapterId: number): void => {
    const allCustomMcqs = getCustomMcqs();
    delete allCustomMcqs[chapterId];
    set(CUSTOM_MCQS_KEY, allCustomMcqs);
};