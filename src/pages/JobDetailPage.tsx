import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useJobStatus } from '../hooks/useJobStatus';
import { ConversionService } from '../services/api';
import { ConversionStatus } from '../types';

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { job, loading, error } = useJobStatus(id || null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!job) return;

    try {
      setDownloading(true);
      const blob = await ConversionService.downloadResults(job.id);
      ConversionService.downloadBlob(blob, `converted_${job.name}.zip`);
    } catch (err) {
      alert(`Error downloading: ${(err as Error).message}`);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadReport = async (format: 'markdown' | 'html' | 'json') => {
    if (!job) return;

    try {
      const blob = await ConversionService.downloadReport(job.id, format);
      ConversionService.downloadBlob(
        blob,
        `migration_report_${job.name}.${format}`
      );
    } catch (err) {
      alert(`Error downloading report: ${(err as Error).message}`);
    }
  };

  const handleCancel = async () => {
    if (!job || !confirm('Cancel this conversion?')) return;

    try {
      await ConversionService.cancelJob(job.id);
    } catch (err) {
      alert(`Error cancelling: ${(err as Error).message}`);
    }
  };

  const handleDelete = async () => {
    if (!job || !confirm('Delete this job and all its files?')) return;

    try {
      await ConversionService.deleteJob(job.id);
      navigate('/jobs');
    } catch (err) {
      alert(`Error deleting: ${(err as Error).message}`);
    }
  };

  const getStatusColor = (status: ConversionStatus) => {
    switch (status) {
      case ConversionStatus.Completed:
        return 'text-green-600 bg-green-50';
      case ConversionStatus.Failed:
        return 'text-red-600 bg-red-50';
      case ConversionStatus.Cancelled:
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };

  const isInProgress =
    job?.status === ConversionStatus.Pending ||
    job?.status === ConversionStatus.Uploading ||
    job?.status === ConversionStatus.Parsing ||
    job?.status === ConversionStatus.Converting ||
    job?.status === ConversionStatus.GeneratingReport;

  if (loading && !job) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <svg
            className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-4"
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
          <p className="text-gray-600">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">
            Error: {error?.message || 'Job not found'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/jobs')}
          className="text-blue-600 hover:text-blue-800 mb-4 flex items-center"
        >
          <svg
            className="w-5 h-5 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Jobs
        </button>

        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {job.name}
            </h1>
            <p className="text-gray-600">{job.currentOperation}</p>
          </div>

          <div className="flex space-x-2">
            {job.status === ConversionStatus.Completed && (
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
              >
                {downloading ? 'Downloading...' : 'Download Code'}
              </button>
            )}

            {isInProgress && (
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
              >
                Cancel
              </button>
            )}

            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Status Card */}
      <div className={`p-6 rounded-lg mb-6 ${getStatusColor(job.status)}`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold mb-2">
              Status: {ConversionStatus[job.status]}
            </h2>
            <div className="flex items-center">
              <div className="w-64 bg-white rounded-full h-3 mr-4">
                <div
                  className="bg-current h-3 rounded-full transition-all"
                  style={{ width: `${job.progressPercentage}%` }}
                />
              </div>
              <span className="text-sm font-medium">
                {job.progressPercentage}%
              </span>
            </div>
          </div>

          {isInProgress && (
            <svg
              className="animate-spin h-8 w-8"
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
          )}
        </div>

        {job.errorMessage && (
          <div className="mt-4 p-3 bg-white rounded">
            <p className="font-medium text-red-600">Error:</p>
            <p className="text-sm text-red-700">{job.errorMessage}</p>
          </div>
        )}
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-gray-600 text-sm">Total Files</p>
          <p className="text-2xl font-bold">{job.totalFiles}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-gray-600 text-sm">Successful</p>
          <p className="text-2xl font-bold text-green-600">
            {job.successfulConversions}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-gray-600 text-sm">Failed</p>
          <p className="text-2xl font-bold text-red-600">
            {job.failedConversions}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-gray-600 text-sm">Components</p>
          <p className="text-2xl font-bold text-blue-600">
            {job.statistics.componentsGenerated}
          </p>
        </div>
      </div>

      {/* Details Card */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Conversion Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">React Components Generated</p>
            <p className="font-medium">{job.statistics.componentsGenerated}</p>
          </div>

          <div>
            <p className="text-sm text-gray-600">API Endpoints Created</p>
            <p className="font-medium">{job.statistics.apiEndpointsCreated}</p>
          </div>

          <div>
            <p className="text-sm text-gray-600">Controls Converted</p>
            <p className="font-medium">{job.statistics.controlsConverted}</p>
          </div>

          <div>
            <p className="text-sm text-gray-600">Event Handlers Migrated</p>
            <p className="font-medium">
              {job.statistics.eventHandlersMigrated}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600">Manual Tasks Required</p>
            <p className="font-medium text-yellow-600">
              {job.statistics.manualInterventionsRequired}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600">Time Saved</p>
            <p className="font-medium text-green-600">
              {job.statistics.estimatedTimeSavedHours.toFixed(1)} hours
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600">Cost Saved</p>
            <p className="font-medium text-green-600">
              ${job.statistics.estimatedCostSaved.toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600">Generated Lines of Code</p>
            <p className="font-medium">
              {job.statistics.generatedLinesOfCode.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Migration Report */}
      {job.status === ConversionStatus.Completed && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Migration Report</h2>
          <p className="text-gray-600 mb-4">
            Download the comprehensive migration report in your preferred format
          </p>

          <div className="flex space-x-4">
            <button
              onClick={() => handleDownloadReport('markdown')}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Download Markdown
            </button>
            <button
              onClick={() => handleDownloadReport('html')}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Download HTML
            </button>
            <button
              onClick={() => handleDownloadReport('json')}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Download JSON
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
