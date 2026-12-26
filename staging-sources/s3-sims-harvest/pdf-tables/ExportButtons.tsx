import React from 'react';
import { Download, FileJson, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

interface DataRow {
  chapterName: string;
  lessonName: string;
  articleName: string;
  articleContent: string;
  imageData?: string;
}

interface ExportButtonsProps {
  data: DataRow[];
}

export const ExportButtons = ({ data }: ExportButtonsProps) => {
  const exportToJson = () => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pdf-extracted-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('JSON file downloaded successfully');
  };

  const exportToCsv = () => {
    const headers = ['Chapter Name', 'Lesson Name', 'Article Name', 'Article Content', 'Image Data'];
    const csvContent = [
      headers.join(','),
      ...data.map(row => [
        `"${row.chapterName.replace(/"/g, '""')}"`,
        `"${row.lessonName.replace(/"/g, '""')}"`,
        `"${row.articleName.replace(/"/g, '""')}"`,
        `"${row.articleContent.replace(/"/g, '""')}"`,
        `"${row.imageData || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pdf-extracted-data.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('CSV file downloaded successfully');
  };

  const exportToExcel = () => {
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Convert data to worksheet format
    const worksheetData = [
      ['Chapter Name', 'Lesson Name', 'Article Name', 'Article Content', 'Image Data'],
      ...data.map(row => [
        row.chapterName,
        row.lessonName,
        row.articleName,
        row.articleContent,
        row.imageData || ''
      ])
    ];
    
    // Create worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Set column widths
    worksheet['!cols'] = [
      { wch: 30 }, // Chapter Name
      { wch: 30 }, // Lesson Name
      { wch: 25 }, // Article Name
      { wch: 50 }, // Article Content
      { wch: 20 }  // Image Data
    ];
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'PDF Extracted Data');
    
    // Save the file
    XLSX.writeFile(workbook, 'pdf-extracted-data.xlsx');
    toast.success('Excel file downloaded successfully');
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={exportToJson}
        className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200"
      >
        <FileJson className="w-4 h-4" />
        Export JSON
      </button>
      
      <button
        onClick={exportToCsv}
        className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors duration-200"
      >
        <FileSpreadsheet className="w-4 h-4" />
        Export CSV
      </button>
      
      <button
        onClick={exportToExcel}
        className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors duration-200"
      >
        <FileSpreadsheet className="w-4 h-4" />
        Export Excel
      </button>
    </div>
  );
};
