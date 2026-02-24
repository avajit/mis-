import api from './api';

export interface UserFilters {
    role?: string;
    status?: string;
    class?: string;
    page?: number;
    limit?: number;
    search?: string;
}

export interface PaginatedResponse<T> {
    success: boolean;
    count: number;
    data: T[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export const userService = {
    // GET /users?role=&status=&class=&page=&limit=
    getUsers: async (filters?: UserFilters) => {
        const params = new URLSearchParams();
        if (filters?.role) params.append('role', filters.role);
        if (filters?.status) params.append('status', filters.status);
        if (filters?.class) params.append('class', filters.class);
        if (filters?.page) params.append('page', filters.page.toString());
        if (filters?.limit) params.append('limit', filters.limit.toString());
        if (filters?.search) params.append('search', filters.search);
        const res = await api.get(`/users?${params.toString()}`);
        return res.data;
    },

    // GET /users/:id
    getUserById: async (id: string) => {
        const res = await api.get(`/users/${id}`);
        return res.data;
    },

    // GET /users/me
    getMe: async () => {
        const res = await api.get('/users/me');
        return res.data;
    },

    // POST /users/students
    createStudent: async (data: any) => {
        const res = await api.post('/users/students', data);
        return res.data;
    },

    // POST /users/teachers
    createTeacher: async (data: any) => {
        const res = await api.post('/users/teachers', data);
        return res.data;
    },

    // POST /users/bulk/students
    bulkCreateStudents: async (students: any[]) => {
        const res = await api.post('/users/bulk/students', { students });
        return res.data;
    },

    // POST /users/bulk/teachers
    bulkCreateTeachers: async (teachers: any[]) => {
        const res = await api.post('/users/bulk/teachers', { teachers });
        return res.data;
    },

    // PUT /users/:id
    updateUser: async (id: string, data: any) => {
        const res = await api.put(`/users/${id}`, data);
        return res.data;
    },

    // PATCH /users/:id/role
    updateRole: async (id: string, role: string) => {
        const res = await api.patch(`/users/${id}/role`, { role });
        return res.data;
    },

    // PATCH /users/:id/status
    updateStatus: async (id: string, isActive: boolean) => {
        const res = await api.patch(`/users/${id}/status`, { isActive });
        return res.data;
    },

    // PATCH /users/:id/class
    updateClass: async (id: string, classId: string, section: string, rollNumber?: number) => {
        const res = await api.patch(`/users/${id}/class`, { classId, section, rollNumber });
        return res.data;
    },

    // PATCH /users/:id/subjects
    updateSubjects: async (id: string, subjects: string[]) => {
        const res = await api.patch(`/users/${id}/subjects`, { subjects });
        return res.data;
    },

    // PATCH /users/:id/reset-password
    resetUserPassword: async (id: string, newPassword: string) => {
        const res = await api.patch(`/users/${id}/reset-password`, { newPassword });
        return res.data;
    },

    // PATCH /users/:id/archive
    archiveUser: async (id: string) => {
        const res = await api.patch(`/users/${id}/archive`);
        return res.data;
    },

    // DELETE /users/:id
    deleteUser: async (id: string) => {
        const res = await api.delete(`/users/${id}`);
        return res.data;
    },
};

export default userService;
