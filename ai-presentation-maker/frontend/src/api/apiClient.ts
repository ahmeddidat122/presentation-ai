import axios, { AxiosResponse } from 'axios';

// Auto-detect the API URL based on the current hostname
// Supports cross-server deployment with multiple fallback options
const getApiBaseURL = (): string => {
    // Priority 1: Environment variable (highest priority - for production/cross-server)
    if (process.env.REACT_APP_API_URL) {
        return process.env.REACT_APP_API_URL;
    }
    
    // Priority 2: LocalStorage override (for runtime configuration)
    if (typeof window !== 'undefined') {
        const storedUrl = localStorage.getItem('API_BASE_URL');
        if (storedUrl && storedUrl.trim()) {
            return storedUrl.trim();
        }
    }
    
    // Priority 3: Auto-detect from current window location (same server, different port)
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
        // Use the same hostname as the frontend, with port 8000 for backend
        return `${protocol}//${hostname}:8000`;
    }
    
    // Priority 4: Fallback to localhost
    return 'http://localhost:8000';
};

const apiClient = axios.create({
    baseURL: getApiBaseURL(),
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000, // 10 second timeout
});

// Add request interceptor for debugging
apiClient.interceptors.request.use(
    (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (!error.response) {
            // Network error - no response from server
            const baseURL = error.config?.baseURL || getApiBaseURL();
            console.error('Network Error:', {
                message: error.message,
                code: error.code,
                attemptedURL: baseURL + error.config?.url,
                suggestion: 'If backend is on a different server, set REACT_APP_API_URL in .env file or use localStorage.setItem("API_BASE_URL", "http://backend-ip:8000")'
            });
            
            // Store error for UI display
            if (typeof window !== 'undefined') {
                const errorInfo = {
                    type: 'network_error',
                    message: `Cannot connect to backend at ${baseURL}`,
                    suggestion: 'Make sure backend is running and accessible. If on different server, configure API URL.'
                };
                sessionStorage.setItem('last_api_error', JSON.stringify(errorInfo));
            }
        }
        return Promise.reject(error);
    }
);

export interface PresentationResponse {
    slides: Array<{
        title: string;
        content: string;
    }>;
    download_link?: string;
}

export const generatePresentation = async (
    prompt: string,
    file?: File | null,
    documentPath?: string | null
): Promise<Blob> => {
    const formData = new FormData();
    formData.append('prompt', prompt);

    if (file) {
        formData.append('file', file);
    } else if (documentPath) {
        formData.append('document_path', documentPath);
    }

    const response: AxiosResponse<Blob> = await apiClient.post(
        '/generate-presentation/',
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            responseType: 'blob', // Important for file download
        }
    );

    return response.data;
};

export const sendPrompt = async (prompt: string): Promise<any> => {
    const response = await apiClient.post('/prompts', { prompt });
    return response.data;
};

export const uploadDocument = async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export interface DocumentNode {
    name: string;
    type: 'folder' | 'file';
    path: string;
    size?: number;
    children?: DocumentNode[];
}

export const listDocuments = async (): Promise<DocumentNode> => {
    const response = await apiClient.get('/documents/list');
    return response.data;
};

export const getDocument = async (filePath: string): Promise<Blob> => {
    const response = await apiClient.get(`/documents/get/${filePath}`, {
        responseType: 'blob',
    });
    return response.data;
};

export default apiClient;