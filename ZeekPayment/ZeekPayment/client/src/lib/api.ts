import { apiRequest } from "./queryClient";

export interface AuthResponse {
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    role: string;
    isPremium: boolean;
  };
}

export interface ChatResponse {
  answer: string;
  messageId: string;
}

export interface AdminStats {
  totalUsers: number;
  premiumUsers: number;
  totalQuestions: number;
  pendingPayments: number;
}

export const authApi = {
  register: async (userData: {
    username: string;
    email: string;
    password: string;
    fullName: string;
  }): Promise<AuthResponse> => {
    const res = await apiRequest("POST", "/api/auth/register", userData);
    return res.json();
  },

  login: async (credentials: {
    username: string;
    password: string;
  }): Promise<AuthResponse> => {
    const res = await apiRequest("POST", "/api/auth/login", credentials);
    return res.json();
  },

  logout: async (): Promise<void> => {
    await apiRequest("POST", "/api/auth/logout");
  },

  getMe: async (): Promise<AuthResponse> => {
    const res = await apiRequest("GET", "/api/auth/me");
    return res.json();
  },
};

export const chatApi = {
  sendMessage: async (question: string): Promise<ChatResponse> => {
    const res = await apiRequest("POST", "/api/chat/message", { question });
    return res.json();
  },

  getHistory: async () => {
    const res = await apiRequest("GET", "/api/chat/history");
    return res.json();
  },
};

export const paymentApi = {
  submitProof: async (formData: FormData): Promise<{ message: string; proofId: string }> => {
    const res = await fetch("/api/payment/proof", {
      method: "POST",
      body: formData,
      credentials: "include",
    });
    
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`${res.status}: ${text}`);
    }
    
    return res.json();
  },

  getProofs: async () => {
    const res = await apiRequest("GET", "/api/payment/proofs");
    return res.json();
  },

  updateStatus: async (id: string, status: string) => {
    const res = await apiRequest("PATCH", `/api/payment/proof/${id}`, { status });
    return res.json();
  },
};

export const contactApi = {
  sendMessage: async (data: {
    name: string;
    email: string;
    message: string;
  }): Promise<{ message: string }> => {
    const res = await apiRequest("POST", "/api/contact", data);
    return res.json();
  },

  getMessages: async () => {
    const res = await apiRequest("GET", "/api/contact/messages");
    return res.json();
  },
};

export const adminApi = {
  getUsers: async () => {
    const res = await apiRequest("GET", "/api/admin/users");
    return res.json();
  },

  getStats: async (): Promise<AdminStats> => {
    const res = await apiRequest("GET", "/api/admin/stats");
    return res.json();
  },

  updateUserPremiumStatus: async (userId: string, isPremium: boolean) => {
    const res = await apiRequest("PATCH", `/api/admin/user/${userId}/premium`, { isPremium });
    return res.json();
  },
};
