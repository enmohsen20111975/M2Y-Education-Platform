
import { useState } from 'react';
import { toast } from 'sonner';
import * as pdfjsLib from 'pdfjs-dist';

// Set the worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

interface DataRow {
  chapterName: string;
  lessonName: string;
  articleName: string;
  articleContent: string;
  imageData?: string;
}

export const usePdfProcessor = () => {
  const [extractedData, setExtractedData] = useState<DataRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const extractTextFromPdf = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      fullText += pageText + '\n';
      
      // Update progress
      setProgress(Math.round((i / pdf.numPages) * 80));
    }
    
    return fullText;
  };

  const parseContentStructure = (text: string): DataRow[] => {
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    const data: DataRow[] = [];
    
    let currentChapter = '';
    let currentLesson = '';
    let currentArticle = '';
    let currentContent = '';
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Check for chapter patterns
      if (trimmedLine.match(/^(chapter|ch\.?)\s*\d+/i) || 
          trimmedLine.match(/^\d+\.\s*[A-Z]/)) {
        if (currentContent && currentArticle) {
          data.push({
            chapterName: currentChapter || 'Unknown Chapter',
            lessonName: currentLesson || 'Unknown Lesson',
            articleName: currentArticle,
            articleContent: currentContent.trim()
          });
        }
        currentChapter = trimmedLine;
        currentLesson = '';
        currentArticle = '';
        currentContent = '';
      }
      // Check for lesson patterns
      else if (trimmedLine.match(/^(lesson|section)\s*\d+/i) ||
               trimmedLine.match(/^\d+\.\d+/)) {
        if (currentContent && currentArticle) {
          data.push({
            chapterName: currentChapter || 'Unknown Chapter',
            lessonName: currentLesson || 'Unknown Lesson',
            articleName: currentArticle,
            articleContent: currentContent.trim()
          });
        }
        currentLesson = trimmedLine;
        currentArticle = '';
        currentContent = '';
      }
      // Check for article/section headers (typically shorter lines that look like titles)
      else if (trimmedLine.length < 100 && 
               trimmedLine.match(/^[A-Z]/) && 
               !trimmedLine.includes('.') &&
               trimmedLine.split(' ').length < 10) {
        if (currentContent && currentArticle) {
          data.push({
            chapterName: currentChapter || 'Unknown Chapter',
            lessonName: currentLesson || 'Unknown Lesson',
            articleName: currentArticle,
            articleContent: currentContent.trim()
          });
        }
        currentArticle = trimmedLine;
        currentContent = '';
      }
      // Regular content
      else if (trimmedLine.length > 20) {
        currentContent += trimmedLine + ' ';
      }
    }
    
    // Add the last entry
    if (currentContent && currentArticle) {
      data.push({
        chapterName: currentChapter || 'Unknown Chapter',
        lessonName: currentLesson || 'Unknown Lesson',
        articleName: currentArticle,
        articleContent: currentContent.trim()
      });
    }
    
    // If no structured content found, create entries from paragraphs
    if (data.length === 0) {
      const paragraphs = text.split('\n\n').filter(p => p.trim().length > 50);
      paragraphs.forEach((paragraph, index) => {
        const firstLine = paragraph.split('\n')[0];
        const title = firstLine.length < 100 ? firstLine : `Section ${index + 1}`;
        
        data.push({
          chapterName: 'Extracted Content',
          lessonName: `Part ${Math.floor(index / 3) + 1}`,
          articleName: title,
          articleContent: paragraph.trim()
        });
      });
    }
    
    return data;
  };

  const processPdf = async (file: File) => {
    setIsProcessing(true);
    setProgress(0);
    setError(null);
    
    try {
      toast.info('Starting PDF analysis...');
      
      // Extract text from PDF
      setProgress(10);
      const extractedText = await extractTextFromPdf(file);
      
      if (!extractedText || extractedText.trim().length === 0) {
        throw new Error('No text could be extracted from the PDF. The PDF might be image-based or empty.');
      }
      
      setProgress(85);
      
      // Parse the content structure
      const structuredData = parseContentStructure(extractedText);
      
      if (structuredData.length === 0) {
        throw new Error('No structured content could be identified in the PDF.');
      }
      
      setProgress(100);
      setExtractedData(structuredData);
      toast.success(`Successfully extracted ${structuredData.length} entries from your PDF`);
      
    } catch (err) {
      console.error('PDF processing error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to process PDF';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const clearData = () => {
    setExtractedData([]);
    setProgress(0);
    setError(null);
    toast.info('Data cleared');
  };

  return {
    extractedData,
    isProcessing,
    progress,
    error,
    processPdf,
    clearData
  };
};
