// AccountTally Pro - File Uploader Component
// Drag and drop file upload with format support

'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet, FileJson, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export function FileUploader({ onFileSelect, isLoading }: FileUploaderProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setError(null);
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
          setError('File size must be less than 10MB');
          return;
        }
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/json': ['.json'],
    },
    maxFiles: 1,
    disabled: isLoading,
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200',
          isDragActive && !isDragReject && 'border-blue-500 bg-blue-50 dark:bg-blue-950/20',
          isDragReject && 'border-red-500 bg-red-50 dark:bg-red-950/20',
          !isDragActive && !isDragReject && 'border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500',
          isLoading && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          <div
            className={cn(
              'w-16 h-16 rounded-full flex items-center justify-center',
              isDragActive && !isDragReject && 'bg-blue-100 dark:bg-blue-900/30',
              isDragReject && 'bg-red-100 dark:bg-red-900/30',
              !isDragActive && !isDragReject && 'bg-slate-100 dark:bg-slate-800'
            )}
          >
            {isDragReject ? (
              <AlertCircle className="w-8 h-8 text-red-500" />
            ) : isDragActive ? (
              <Upload className="w-8 h-8 text-blue-500" />
            ) : (
              <FileSpreadsheet className="w-8 h-8 text-slate-400" />
            )}
          </div>
          <div>
            <p className="text-lg font-medium text-slate-700 dark:text-slate-200">
              {isDragActive
                ? isDragReject
                  ? 'Invalid file type'
                  : 'Drop your file here'
                : 'Drag & drop your file here'}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Supports CSV, XLSX, XLS, and JSON files
            </p>
          </div>
          <Button variant="outline" disabled={isLoading}>
            {isLoading ? 'Processing...' : 'Browse Files'}
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-500 text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Supported formats */}
      <div className="flex items-center justify-center gap-6 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4" />
          <span>CSV</span>
        </div>
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4" />
          <span>Excel</span>
        </div>
        <div className="flex items-center gap-2">
          <FileJson className="w-4 h-4" />
          <span>JSON</span>
        </div>
      </div>
    </div>
  );
}
