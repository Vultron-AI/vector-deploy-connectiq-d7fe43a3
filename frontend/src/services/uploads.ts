import { api } from './api'

export interface UploadedFile {
  id: string
  original_filename: string
  content_type: string
  file_size: number
  created_at: string
}

export interface ChatMessageData {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface ChatResponse {
  user_message: ChatMessageData
  assistant_message: ChatMessageData
}

export const uploadsApi = {
  upload: async (file: File): Promise<UploadedFile> => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post<UploadedFile>('/api/uploads/files/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  list: async (): Promise<UploadedFile[]> => {
    const response = await api.get<UploadedFile[]>('/api/uploads/files/list/')
    return response.data
  },

  delete: async (fileId: string): Promise<void> => {
    await api.delete(`/api/uploads/files/${fileId}/`)
  },

  getChatHistory: async (fileId: string): Promise<ChatMessageData[]> => {
    const response = await api.get<ChatMessageData[]>(`/api/uploads/files/${fileId}/chat/`)
    return response.data
  },

  sendMessage: async (fileId: string, message: string): Promise<ChatResponse> => {
    const response = await api.post<ChatResponse>(`/api/uploads/files/${fileId}/chat/`, {
      message,
    })
    return response.data
  },
}
