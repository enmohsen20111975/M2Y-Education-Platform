
import React, { useState } from 'react';
import { Search, Image, FileText, Book, GraduationCap } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

interface DataRow {
  chapterName: string;
  lessonName: string;
  articleName: string;
  articleContent: string;
  imageData?: string;
}

interface DataTableProps {
  data: DataRow[];
}

export const DataTable = ({ data }: DataTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRow, setSelectedRow] = useState<DataRow | null>(null);

  const filteredData = data.filter(row =>
    row.chapterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.lessonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.articleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.articleContent.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search through extracted data..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white/20 border-white/30 text-white placeholder-white/60"
          />
        </div>
        <div className="text-sm text-white/80">
          {filteredData.length} of {data.length} entries
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredData.map((row, index) => (
          <div
            key={index}
            className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20 hover:bg-white/20 transition-all duration-200 cursor-pointer"
            onClick={() => setSelectedRow(row)}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-purple-200">
                <Book className="w-4 h-4" />
                <span className="text-sm font-medium truncate">{row.chapterName}</span>
              </div>
              
              <div className="flex items-center gap-2 text-blue-200">
                <GraduationCap className="w-4 h-4" />
                <span className="text-sm truncate">{row.lessonName}</span>
              </div>
              
              <div className="flex items-center gap-2 text-white">
                <FileText className="w-4 h-4" />
                <span className="text-sm font-medium truncate">{row.articleName}</span>
              </div>
              
              <p className="text-white/80 text-xs line-clamp-3">
                {row.articleContent}
              </p>
              
              {row.imageData && (
                <div className="flex items-center gap-2 text-yellow-300">
                  <Image className="w-4 h-4" />
                  <span className="text-xs">Contains image</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedRow && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedRow.articleName}</h3>
                  <p className="text-gray-600">{selectedRow.chapterName} → {selectedRow.lessonName}</p>
                </div>
                <button
                  onClick={() => setSelectedRow(null)}
                  className="text-gray-400 hover:text-gray-600 text-xl"
                >
                  ×
                </button>
              </div>
            </div>
            
            <ScrollArea className="p-6 max-h-[60vh]">
              <div className="prose max-w-none">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {selectedRow.articleContent}
                </p>
                
                {selectedRow.imageData && (
                  <div className="mt-6">
                    <h4 className="text-lg font-semibold mb-3">Associated Image</h4>
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Image data: {selectedRow.imageData}</p>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      )}
    </div>
  );
};
