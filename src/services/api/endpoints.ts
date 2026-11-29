export const API_ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    signup: '/api/auth/signup',
    logout: '/api/auth/logout',
    me: '/api/auth/me',
    refresh: '/api/auth/refresh',
  },
  admin: {
    stats: '/api/admin/stats',
    professors: {
      list: '/api/admin/professors',
      create: '/api/admin/professors',
      get: (id: string) => `/api/admin/professors/${id}`,
      update: (id: string) => `/api/admin/professors/${id}`,
      delete: (id: string) => `/api/admin/professors/${id}`,
    },
    students: {
      list: '/api/admin/students',
      create: '/api/admin/students',
      get: (id: string) => `/api/admin/students/${id}`,
      update: (id: string) => `/api/admin/students/${id}`,
      delete: (id: string) => `/api/admin/students/${id}`,
    },
    plans: {
      list: '/api/admin/plans',
      create: '/api/admin/plans',
      get: (id: string) => `/api/admin/plans/${id}`,
      update: (id: string) => `/api/admin/plans/${id}`,
      delete: (id: string) => `/api/admin/plans/${id}`,
    },
    payments: {
      list: '/api/admin/payments',
      get: (id: string) => `/api/admin/payments/${id}`,
      update: (id: string) => `/api/admin/payments/${id}`,
    },
    reports: {
      revenue: '/api/admin/reports/revenue',
      students: '/api/admin/reports/students',
      professors: '/api/admin/reports/professors',
    },
    workoutSheets: {
      list: '/api/admin/workout-sheets',
      create: '/api/admin/workout-sheets',
      get: (id: string) => `/api/admin/workout-sheets/${id}`,
      update: (id: string) => `/api/admin/workout-sheets/${id}`,
      delete: (id: string) => `/api/admin/workout-sheets/${id}`,
    },
  },
  professor: {
    stats: '/api/professor/stats',
    students: {
      list: '/api/professor/students',
      get: (id: string) => `/api/professor/students/${id}`,
    },
    exercises: {
      list: '/api/professor/exercises',
      create: '/api/professor/exercises',
      get: (id: string) => `/api/professor/exercises/${id}`,
      update: (id: string) => `/api/professor/exercises/${id}`,
      delete: (id: string) => `/api/professor/exercises/${id}`,
    },
    workoutSheets: {
      list: '/api/professor/workout-sheets',
      create: '/api/professor/workout-sheets',
      get: (id: string) => `/api/professor/workout-sheets/${id}`,
      update: (id: string) => `/api/professor/workout-sheets/${id}`,
      delete: (id: string) => `/api/professor/workout-sheets/${id}`,
      assign: (id: string) => `/api/professor/workout-sheets/${id}/assign`,
    },
  },
  student: {
    workoutSheets: {
      list: '/api/student/workout-sheets',
      get: (id: string) => `/api/student/workout-sheets/${id}`,
    },
    training: {
      list: '/api/student/training',
      start: (id: string) => `/api/student/training/${id}/start`,
      complete: (id: string) => `/api/student/training/${id}/complete`,
      logSet: (id: string) => `/api/student/training/${id}/sets`,
    },
    progress: {
      summary: '/api/student/progress/summary',
      exercises: '/api/student/progress/exercises',
      weekly: '/api/student/progress/weekly',
      monthly: '/api/student/progress/monthly',
    },
    payments: {
      list: '/api/student/payments',
      pay: (id: string) => `/api/student/payments/${id}/pay`,
    },
  },
} as const;

export type EndpointKey = keyof typeof API_ENDPOINTS;