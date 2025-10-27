import axios from 'axios';
import type {
  CreateCaseRequest,
  CreateCaseResponse,
  PresignRequest,
  PresignResponse,
  DocumentNotifyRequest,
  DocumentNotifyResponse,
  CaseStatusResponse,
  ResultResponse,
} from '../types';

class ApiService {
  private client: ReturnType<typeof axios.create>;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8081',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for auth token (when implemented)
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Handle unauthorized - redirect to login
          localStorage.removeItem('auth_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Case Management
  async createCase(data: CreateCaseRequest): Promise<CreateCaseResponse> {
    const response = await this.client.post<CreateCaseResponse>('/cases', data);
    return response.data;
  }

  async getCaseStatus(caseId: string): Promise<CaseStatusResponse> {
    const response = await this.client.get<CaseStatusResponse>(`/cases/${caseId}/status`);
    return response.data;
  }

  async getCaseResult(caseId: string): Promise<ResultResponse> {
    const response = await this.client.get<ResultResponse>(`/cases/${caseId}/result`);
    return response.data;
  }

  // Document Upload
  async getPresignedUrl(caseId: string, data: PresignRequest): Promise<PresignResponse> {
    const response = await this.client.post<PresignResponse>(`/cases/${caseId}/presign`, data);
    return response.data;
  }

  async uploadToS3(url: string, file: File, contentType: string, onProgress?: (progress: number) => void): Promise<void> {
    await axios.put(url, file, {
      headers: {
        'Content-Type': contentType,
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      },
    });
  }

  async notifyUpload(caseId: string, data: DocumentNotifyRequest): Promise<DocumentNotifyResponse> {
    const response = await this.client.post<DocumentNotifyResponse>(
      `/cases/${caseId}/documents/notify`,
      data
    );
    return response.data;
  }

  // Auth (TODO: implement when backend ready)
  async login(email: string, password: string): Promise<{ token: string }> {
    const response = await this.client.post<{ token: string }>('/auth/login', { email, password });
    return response.data;
  }

  async register(email: string, password: string, name: string): Promise<{ token: string }> {
    const response = await this.client.post<{ token: string }>('/auth/register', { email, password, name });
    return response.data;
  }
}

export const apiService = new ApiService();
