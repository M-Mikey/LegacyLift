import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConversionService } from '../services/api';
import type { ConversionOptions } from '../types';

export function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Conversion options
  const [options, setOptions] = useState<ConversionOptions>({
    useTypeScript: true,
    useFunctionalComponents: true,
    useRedux: false,
    cssFramework: 'tailwind',
    generateSwagger: true,
    includeAuthentication: false,
    generateDockerFiles: true,
    generateTests: false,
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.zip')) {
      setFile(droppedFile);
      setError(null);
    } else {
      setError('Please upload a ZIP file');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.name.endsWith('.zip')) {
        setFile(selectedFile);
        setError(null);
      } else {
        setError('Please upload a ZIP file');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setUploading(true);
      setError(null);

      const job = await ConversionService.uploadProject(file, options);
      
      // Navigate to job detail page
      navigate(`/jobs/${job.id}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Upload ASPX Project
        </h1>
        <p className="text-gray-600">
          Upload your ASP.NET ASPX project as a ZIP file to start the conversion to React and ASP.NET Core
        </p>
      </div>

      {/* Drag & Drop Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
          dragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-gray-50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <svg
          className="mx-auto h-12 w-12 text-gray-400 mb-4"
          stroke="currentColor"
          fill="none"
          viewBox="0 0 48 48"
        >
          <path
            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <p className="text-lg mb-2">
          {file ? (
            <span className="font-medium text-gray-900">{file.name}</span>
          ) : (
            'Drag and drop your ZIP file here'
          )}
        </p>

        {file && (
          <p className="text-sm text-gray-500 mb-4">
            Size: {formatFileSize(file.size)}
          </p>
        )}

        <p className="text-sm text-gray-500 mb-4">or</p>

        <label className="inline-block">
          <span className="px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">
            Browse Files
          </span>
          <input
            type="file"
            accept=".zip"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>

        <p className="text-xs text-gray-400 mt-4">
          Maximum file size: 100 MB
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Conversion Options */}
      {file && (
        <div className="mt-8 bg-white border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Conversion Options</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* TypeScript */}
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={options.useTypeScript}
                onChange={(e) =>
                  setOptions({ ...options, useTypeScript: e.target.checked })
                }
                className="w-4 h-4"
              />
              <span>Use TypeScript</span>
            </label>

            {/* Functional Components */}
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={options.useFunctionalComponents}
                onChange={(e) =>
                  setOptions({
                    ...options,
                    useFunctionalComponents: e.target.checked,
                  })
                }
                className="w-4 h-4"
              />
              <span>Functional Components</span>
            </label>

            {/* Redux */}
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={options.useRedux}
                onChange={(e) =>
                  setOptions({ ...options, useRedux: e.target.checked })
                }
                className="w-4 h-4"
              />
              <span>Include Redux</span>
            </label>

            {/* Swagger */}
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={options.generateSwagger}
                onChange={(e) =>
                  setOptions({ ...options, generateSwagger: e.target.checked })
                }
                className="w-4 h-4"
              />
              <span>Generate Swagger</span>
            </label>

            {/* Docker */}
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={options.generateDockerFiles}
                onChange={(e) =>
                  setOptions({
                    ...options,
                    generateDockerFiles: e.target.checked,
                  })
                }
                className="w-4 h-4"
              />
              <span>Generate Docker Files</span>
            </label>

            {/* Authentication */}
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={options.includeAuthentication}
                onChange={(e) =>
                  setOptions({
                    ...options,
                    includeAuthentication: e.target.checked,
                  })
                }
                className="w-4 h-4"
              />
              <span>Include Authentication</span>
            </label>
          </div>

          {/* CSS Framework */}
          <div className="mt-4">
            <label className="block mb-2 font-medium">CSS Framework</label>
            <select
              value={options.cssFramework}
              onChange={(e) =>
                setOptions({ ...options, cssFramework: e.target.value })
              }
              className="w-full md:w-64 px-3 py-2 border rounded-lg"
            >
              <option value="tailwind">Tailwind CSS</option>
              <option value="bootstrap">Bootstrap</option>
              <option value="material-ui">Material-UI</option>
              <option value="none">None</option>
            </select>
          </div>
        </div>
      )}

      {/* Upload Button */}
      {file && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {uploading ? (
              <span className="flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Uploading...
              </span>
            ) : (
              'Start Conversion'
            )}
          </button>
        </div>
      )}
    </div>
  );
}
