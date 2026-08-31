import configuration from '@configs/configuration';
import { AppStageEnum } from '@configs/constants/constants';
import { lokiLogger } from '@configs/logger/logger.config';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

export class ApiService {
  private api: AxiosInstance;
  private apiKey: string;
  private baseUrl: string;

  constructor(
    baseURL: string,
    apiKey: string,
    defaultConfig: AxiosRequestConfig = {},
  ) {
    this.apiKey = apiKey;
    this.baseUrl = baseURL;
    this.api = axios.create({
      baseURL,
      ...defaultConfig,
    });
  }

  private async request<T>(
    method: string,
    url: string,
    data: unknown = null,
    config: AxiosRequestConfig = {},
  ): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.api.request({
        method,
        url: `${this.baseUrl}/${url}/?apiKey=${this.apiKey}`,
        data,
        ...config,
      });

      return response.data;
    } catch (error: any) {
      if (configuration().APP_STAGE === AppStageEnum.LOCAL) {
        console.log(
          'API request failed:',
          error?.response?.data || error.message,
        );
      }

      lokiLogger.error({
        context: `${ApiService.name}#${this.request.name}`,
        message: 'API request failed',
        request: {
          method,
          url,
          data,
        },
        errorMessage: error?.response?.data || error.message,
        error,
      });
      return <T>false;
    }
  }

  async get<T>(url: string, config: AxiosRequestConfig = {}): Promise<T> {
    return this.request<T>('GET', url, null, config);
  }

  async post<T>(
    url: string,
    data: unknown,
    config: AxiosRequestConfig = {},
  ): Promise<T> {
    return this.request<T>('POST', url, data, config);
  }

  async put<T>(
    url: string,
    data: unknown,
    config: AxiosRequestConfig = {},
  ): Promise<T> {
    return this.request<T>('PUT', url, data, config);
  }

  async patch<T>(
    url: string,
    data: unknown,
    config: AxiosRequestConfig = {},
  ): Promise<T> {
    return this.request<T>('PATCH', url, data, config);
  }

  async delete<T>(url: string, config: AxiosRequestConfig = {}): Promise<T> {
    return this.request<T>('DELETE', url, null, config);
  }
}
