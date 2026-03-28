import axios, { AxiosError } from 'axios';
import type { ConversionJob, ConversionOptions, UploadResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:52198';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export class ConversionService {
  /**
   * Upload an ASPX project and start conversion
   */
  static async uploadProject(
    file: File,
    options: ConversionOptions
  ): Promise<ConversionJob> {
    const formData = new FormData();
    formData.append('file', file);

    // Append options as form fields
    Object.entries(options).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(`options.${key}`, String(value));
      }
    });

    try {
      const response = await api.post<ConversionJob>('/api/conversion/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get status of a conversion job
   */
  static async getJobStatus(jobId: string): Promise<ConversionJob> {
    try {
      const response = await api.get<ConversionJob>(`/api/conversion/${jobId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get all conversion jobs
   */
  static async getAllJobs(): Promise<ConversionJob[]> {
    try {
      const response = await api.get<ConversionJob[]>('/api/conversion');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Download generated code
   */
  static async downloadResults(jobId: string): Promise<Blob> {
    try {
      const response = await api.get(`/api/conversion/${jobId}/download`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Download migration report
   */
  static async downloadReport(
    jobId: string,
    format: 'markdown' | 'html' | 'json' = 'markdown'
  ): Promise<Blob> {
    try {
      const response = await api.get(`/api/conversion/${jobId}/report`, {
        params: { format },
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Cancel a running job
   */
  static async cancelJob(jobId: string): Promise<void> {
    try {
      await api.post(`/api/conversion/${jobId}/cancel`);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete a job
   */
  static async deleteJob(jobId: string): Promise<void> {
    try {
      await api.delete(`/api/conversion/${jobId}`);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Helper to download a blob as a file
   */
  static downloadBlob(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  private static handleError(error: unknown): Error {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error: string }>;
      if (axiosError.response?.data?.error) {
        return new Error(axiosError.response.data.error);
      }
      return new Error(axiosError.message);
    }
    return error as Error;
  }
}
