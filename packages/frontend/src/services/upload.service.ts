import api from './api';
import { ApiResponse } from '../types/user.types';

export const uploadService = {
    uploadProfilePicture: async (file: File): Promise<ApiResponse<{ url: string }>> => {
        const formData = new FormData();
        formData.append('image', file);

        const res = await api.post('/upload/profile-picture', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return res.data;
    }
};
