// API Response Types

export enum ConversionStatus {
  Pending = 0,
  Uploading = 1,
  Parsing = 2,
  Converting = 3,
  GeneratingReport = 4,
  Completed = 5,
  Failed = 6,
  Cancelled = 7,
}

export interface ConversionOptions {
  reactVersion?: string;
  useTypeScript?: boolean;
  useFunctionalComponents?: boolean;
  useRedux?: boolean;
  cssFramework?: string;
  aspNetCoreVersion?: string;
  useMinimalApis?: boolean;
  generateSwagger?: boolean;
  includeAuthentication?: boolean;
  generateDockerFiles?: boolean;
  generateTests?: boolean;
}

export interface ConversionStatistics {
  componentsGenerated: number;
  apiEndpointsCreated: number;
  controlsConverted: number;
  eventHandlersMigrated: number;
  manualInterventionsRequired: number;
  originalLinesOfCode: number;
  generatedLinesOfCode: number;
  estimatedTimeSavedHours: number;
  estimatedCostSaved: number;
}

export interface ConversionJob {
  id: string;
  name: string;
  status: ConversionStatus;
  uploadedFilePath: string;
  outputFilePath?: string;
  totalFiles: number;
  processedFiles: number;
  successfulConversions: number;
  failedConversions: number;
  progressPercentage: number;
  currentOperation?: string;
  errorMessage?: string;
  errorStackTrace?: string;
  migrationReportPath?: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  options: ConversionOptions;
  statistics: ConversionStatistics;
}

export interface UploadResponse {
  id: string;
  message?: string;
}

export interface ApiError {
  error: string;
  details?: string;
}
