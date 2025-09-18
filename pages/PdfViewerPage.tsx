
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPdfForChapter } from '../services/storageService';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';

// Setup PDF.js worker. Using unpkg and the correct version to match the API.
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@4.8.69/build/pdf.worker.mjs`;

const PdfViewerPage: React.FC = () => {
  const { chapterId } = useParams<{ chapterId: string }>();
  const navigate = useNavigate();
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (chapterId) {
      const data = getPdfForChapter(parseInt(chapterId, 10));
      if (data) {
        setPdfData(data);
      } else {
        setError("PDF not found for this chapter.");
      }
    }
  }, [chapterId]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setLoading(false);
  }
  
  function onDocumentLoadError(error: Error) {
    console.error("Error loading PDF:", error);
    setError("Failed to load the PDF file. It might be corrupted.");
    setLoading(false);
  }

  const goToPrevPage = () => setPageNumber(prev => Math.max(prev - 1, 1));
  const goToNextPage = () => setPageNumber(prev => Math.min(prev + 1, numPages));

  return (
    <div className="py-8 flex flex-col h-full">
      <div className="flex items-center mb-6">
        <button onClick={() => navigate('/study')} className="flex items-center gap-2 text-primary-500 hover:underline">
          <ArrowLeft size={20} />
          Back to Study Materials
        </button>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center bg-gray-200 dark:bg-gray-800 rounded-lg p-4">
        {loading && !error && <p>Loading PDF...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {pdfData && !error && (
          <>
            <div className="w-full max-w-4xl mx-auto overflow-auto shadow-lg">
                <Document
                    file={pdfData}
                    onLoadSuccess={onDocumentLoadSuccess}
                    onLoadError={onDocumentLoadError}
                    loading={<div>Loading document...</div>}
                    error={<div>Error loading document.</div>}
                >
                    <Page pageNumber={pageNumber} renderTextLayer={true}/>
                </Document>
            </div>
            {numPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-4 bg-white dark:bg-gray-700 p-2 rounded-full shadow-md">
                <button onClick={goToPrevPage} disabled={pageNumber <= 1} className="p-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-gray-600">
                    <ChevronLeft />
                </button>
                <p>
                    Page {pageNumber} of {numPages}
                </p>
                <button onClick={goToNextPage} disabled={pageNumber >= numPages} className="p-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-gray-600">
                    <ChevronRight />
                </button>
                </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PdfViewerPage;