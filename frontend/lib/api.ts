import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: `${API_URL}/api/v1`,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const checkHealth = async () => {
    try {
        const response = await axios.get(`${API_URL}/health`);
        return response.data;
    } catch (error) {
        console.error('API Health Check Failed', error);
        throw error;
    }
};

// export const chatWithAgent = async (question: string, useRag: boolean = true) => {
//     const response = await api.post('/chat', { question, use_rag: useRag });
//     return response.data;
// };

export const chatWithAgentStream = async (question: string, useRag: boolean = true, onChunk: (chunk: string) => void) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/api/v1/chat`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ question, use_rag: useRag })
    });

    if (!response.ok) {
        throw new Error('Network response was not ok');
    }

    const reader = response.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder();
    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        onChunk(chunk);
    }
};

export const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/documents/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const analyzeFile = async (filename: string) => {
    const response = await api.post('/analyze', { filename });
    return response.data;
};

export const deleteFile = async (filename: string) => {
    try {
        const response = await api.delete(`/documents/delete/${filename}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting file:', error);
        throw error;
    }
};

export const getDashboardStats = async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
};

export const getSettings = async () => {
    const response = await api.get('/settings/');
    return response.data;
};

export const updateSettings = async (settings: any) => {
    const response = await api.put('/settings/', settings);
    return response.data;
};

export const getHistory = async () => {
    const response = await api.get('/history/');
    return response.data;
};

export const deleteHistoryItem = async (id: number) => {
    const response = await api.delete(`/history/${id}`);
    return response.data;
};

export default api;
