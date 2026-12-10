import { Notyf } from 'notyf';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8080/api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  roles: ('OWNER' | 'SITTER')[];
}

export type Role = 'OWNER' | 'SITTER' | 'ADMIN';

export interface AuthResponse {
  token: string;
  id: number;
  username: string;
  email: string;
  roles: Role[];
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  roles: Role[];
}

/** True when there's no token, it can't be read, or its JWT `exp` has passed (30 s of leeway). */
function isTokenExpired(token: string | null): boolean {
  if (!token) return true;
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === 'number' && exp * 1000 < Date.now() + 30_000;
  } catch {
    return true;
  }
}

export const authApi = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Credenciales inválidas');
    }
    return response.json();
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'No se pudo crear la cuenta');
    }
    return response.json();
  },

  async verifyEmail(token: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || 'No se pudo verificar el correo');
    return body;
  },

  async resendVerification(email: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || 'No se pudo reenviar el correo de verificación');
    return body;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || 'No se pudo procesar la solicitud');
    return body;
  },

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || 'No se pudo restablecer la contraseña');
    return body;
  },

  async changePassword(token: string, currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || 'No se pudo cambiar la contraseña');
    return body;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  },

  /** The signed-in user, or null when there's no session or its token has expired (which clears it). */
  getUser(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    if (isTokenExpired(localStorage.getItem('token'))) {
      this.logout();
      return null;
    }
    const user = localStorage.getItem('user');
    return user && user !== 'undefined' ? JSON.parse(user) : null;
  },

  saveAuth(auth: AuthResponse) {
    localStorage.setItem('token', auth.token);
    const userObj: AuthUser = { id: auth.id, username: auth.username, email: auth.email, roles: auth.roles || [] };
    localStorage.setItem('user', JSON.stringify(userObj));
  },

  isAuthenticated(): boolean {
    return !isTokenExpired(this.getToken());
  },
};

export interface Pet {
  id?: number;
  name: string;
  type: string;
  breed: string;
  age: number;
  weight: number;
  status: string;
  notes: string;
  ownerId: number;
  petStatus: string;
}

export interface User {
  id?: number;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export const userApi = {
  async getAll(): Promise<User[]> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/users`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) throw new Error('No se pudieron cargar los usuarios');
    return response.json();
  },

  async getById(id: number): Promise<User> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) throw new Error('No se pudo cargar el usuario');
    return response.json();
  },

  async create(user: Omit<User, 'id'>): Promise<User> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(user),
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) throw new Error('No se pudo crear el usuario');
    return response.json();
  },

  async update(id: number, user: Omit<User, 'id'>): Promise<User> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(user),
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) throw new Error('No se pudo actualizar el usuario');
    return response.json();
  },

  async delete(id: number): Promise<void> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) throw new Error('No se pudo eliminar el usuario');
  },
};

export interface PetCareAssignment {
  id: number;
  petName: string;
  petType: string;
  petBreed: string;
  ownerName: string;
  ownerPhone: string;
  startDate: string;
  endDate: string;
  status: 'WAITING_APPROVAL' | 'ACTIVE' | 'UPCOMING' | 'COMPLETED' | 'PAID';
  dailyRate: number;
  notes?: string;
}

export interface TakeCareRequest {
  sitterId?: number;
  petId: number;
  startDate: string;
  endDate: string;
  dailyRate: number;
  notes?: string;
  status: string;
}

export const petCareApi = {
  async getMyAssignments(sitterId: number): Promise<PetCareAssignment[]> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/take-care/sitter/${sitterId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) return [];
    return response.json();
  },

  async getActiveAssignments(): Promise<PetCareAssignment[]> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/pet-care/my-assignments?status=active`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) throw new Error('No se pudieron cargar los cuidados activos');
    return response.json();
  },

  async create(data: TakeCareRequest): Promise<void> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/take-care`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) throw new Error('No se pudo crear la solicitud de cuidado');
  },
};

export const petApi = {
  async getAll(token: string): Promise<Pet[]> {
    const response = await fetch(`${API_BASE_URL}/pets`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) throw new Error('No se pudieron cargar las mascotas');
    return response.json();
  },

  async getById(id: number): Promise<Pet> {
    const response = await fetch(`${API_BASE_URL}/pets/${id}`);
    if (!response.ok) throw new Error('No se pudo cargar la mascota');
    return response.json();
  },

  async getByOwner(ownerId: number, token: string): Promise<Pet[]> {
    const response = await fetch(`${API_BASE_URL}/pets/owner/${ownerId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) throw new Error('No se pudieron cargar las mascotas del dueño');
    return response.json();
  },

  async create(pet: Omit<Pet, 'id'>, token: string, services: number[]): Promise<Pet> {
    const response = await fetch(`${API_BASE_URL}/pets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ ...pet, services }),
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) throw new Error('No se pudo crear la mascota');
    return response.json();
  },

  async update(id: number, pet: Omit<Pet, 'id'>, token: string, services: number[]): Promise<Pet> {
    const response = await fetch(`${API_BASE_URL}/pets/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ ...pet, services }),
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) throw new Error('No se pudo actualizar la mascota');
    return response.json();
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/pets/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('No se pudo eliminar la mascota');
  },

  async updateStatus(id: number, status: string): Promise<Pet> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/pets/${id}/status?status=${status}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) throw new Error('No se pudo actualizar el estado de la mascota');
    return response.json();
  },
};

export interface PetToCare {
  id: number;
  petId: number;
  petName: string;
  ownerName: string;
  location: string;
  startDate: string;
  endDate: string;
  notes: string;
  dailyRate: number;
  totalAmount: number;
}

export const petsToCareApi = {
  async getAll(): Promise<PetToCare[]> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/pets-to-care`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) throw new Error('No se pudieron cargar las mascotas por cuidar');
    return response.json();
  },

  async getAvailable(): Promise<PetToCare[]> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/take-care/available`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) return [];
    const data = await response.json();
    // Wire shape here is the TakeCareDto/TakeCareResponse used across the app (petName, owner{...}),
    // not a dedicated "pet to care" DTO — map it into the fields this card actually has to show.
    return data.map((tc: {
      id: number; petId: number; petName: string; startDate: string; endDate: string;
      notes?: string; dailyRate: number; totalAmount: number; owner?: { username?: string; address?: string };
    }) => ({
      id: tc.id,
      petId: tc.petId,
      petName: tc.petName,
      ownerName: tc.owner?.username ?? '',
      location: tc.owner?.address ?? '',
      startDate: tc.startDate,
      endDate: tc.endDate,
      notes: tc.notes ?? '',
      dailyRate: tc.dailyRate,
      totalAmount: tc.totalAmount,
    }));
  },

  async getById(id: number): Promise<PetToCare> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/pets-to-care/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) throw new Error('No se pudo cargar la mascota por cuidar');
    return response.json();
  },

  async applyToSit(petId: number, body: {
    sitterId: number;
    startDate: string;
    endDate: string;
    dailyRate: number;
    totalAmount: number;
    notes: string;
  }): Promise<void> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/take-care/pet/${petId}/assign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    if (response.status === 401) {
      window.location.href = '/login';
      throw new Error('No autorizado');
    }
    if (!response.ok) {
      throw new Error('No se pudo postular al cuidado');
    }
  },
};

export interface TakeCare {
  id: number;
  petId: number;
  petName: string;
  sitterId: number;
  sitterName: string;
  startDate: string;
  endDate: string;
  dailyRate: number;
  totalAmount: number;
  // Backend maps ON_SITTER to 'ACTIVE' on the wire; other statuses pass through.
  // WAITING_APPROVAL = sitter applied, owner hasn't approved (paid) yet — the sitting hasn't
  // started. Paying flips it to ON_SITTER/'ACTIVE'.
  status: 'LOOKING_FOR_SITTER' | 'WAITING_APPROVAL' | 'ACTIVE' | 'ON_SITTER' | 'COMPLETED' | 'PAID' | 'CANCELLED';
  notes?: string;
  createdAt: string;
  owner?: { id: number; username: string; email: string };
}

export const takeCareApi = {
  async getByPet(petId: number): Promise<TakeCare[]> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/take-care/pet/${petId}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) throw new Error('No se pudieron cargar los cuidados');
    return response.json();
  },

  async complete(id: number): Promise<TakeCare> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/take-care/${id}/complete`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'No se pudo completar el cuidado');
    }
    return response.json();
  },
};

export interface Payment {
  id: number;
  externalReference: string;
  authorizationCode?: string;
  cardLastFourDigits?: string;
  petId: number;
  petName: string;
  takeCareId?: number;
  userId: number;
  userName: string;
  amount: number;
  platformFeeAmount: number;
  totalAmount: number;
  currency: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  description?: string;
  fintocCheckoutSessionId?: string;
  /** Only set right after `create()`: the checkout page (Mercado Pago) to send the browser to. */
  redirectUrl?: string;
  provider?: 'MERCADOPAGO' | 'FINTOC';
  createdAt: string;
  paidAt?: string;
}

export interface CreatePaymentRequest {
  userId: number;
  petId: number;
  takeCareId?: number;
  amount: number;
  currency?: string;
  description?: string;
}

export const paymentApi = {
  async create(data: CreatePaymentRequest): Promise<Payment> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data),
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'No se pudo crear el pago');
    }
    return response.json();
  },

  async getByUser(userId: number): Promise<Payment[]> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/payments/user/${userId}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) throw new Error('No se pudieron cargar los pagos');
    return response.json();
  },

  /** Eager check when the owner comes back from the checkout: the webhook can lag a few seconds. */
  async sync(paymentId: number): Promise<Payment> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/payments/${paymentId}/sync`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) throw new Error('No se pudo sincronizar el pago');
    return response.json();
  },
};

// ---------------------------------------------------------------------------
// Sitter payouts (paid by an admin) + bank account on file
// ---------------------------------------------------------------------------

export interface SitterBankAccount {
  id: number;
  bankCode: string;
  bankName?: string;
  accountType: string;
  accountNumberMasked: string;
  rut: string;
  holderName: string;
  updatedAt?: string;
}

export interface SaveBankAccountRequest {
  bankCode: string;
  bankName?: string;
  accountType: string;
  accountNumber: string;
  rut: string;
  holderName: string;
}

export interface Payout {
  id: number;
  paymentId: number;
  takeCareId?: number;
  petName?: string;
  sitterId: number;
  amount: number;
  currency: string;
  status: 'PENDING_BANK_ACCOUNT' | 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  attempts: number;
  lastErrorMessage?: string;
  createdAt: string;
  completedAt?: string;
}

export const bankAccountApi = {
  async get(): Promise<SitterBankAccount | null> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/sitters/me/bank-account`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('No se pudo cargar la cuenta bancaria');
    return response.json();
  },

  async save(data: SaveBankAccountRequest): Promise<SitterBankAccount> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/sitters/me/bank-account`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data),
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'No se pudo guardar la cuenta bancaria');
    }
    return response.json();
  },
};

export const payoutApi = {
  async getMine(): Promise<Payout[]> {
    const token = authApi.getToken();
    const response = await fetch(`${API_BASE_URL}/payouts/me`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 401) { window.location.href = '/login'; throw new Error('No autorizado'); }
    if (!response.ok) throw new Error('No se pudieron cargar los pagos al cuidador');
    return response.json();
  },
};


// ---------------------------------------------------------------------------
// Admin dashboard
// ---------------------------------------------------------------------------

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  roles: Role[];
  enabled: boolean;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUpdateUserRequest {
  username?: string;
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
}

export interface AdminCreateUserRequest extends AdminUpdateUserRequest {
  username: string;
  email: string;
  password: string;
  role?: Role;
}


// On 401 the admin session is stale — restart the admin flow, not the user one
async function adminFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = authApi.getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...init.headers,
    },
  });
  if (response.status === 401) {
    window.location.href = '/admin/login';
    throw new Error('No autorizado');
  }
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const fieldErrors = error.errors ? Object.values(error.errors).join(', ') : null;
    throw new Error(fieldErrors || error.message || `La solicitud falló (${response.status})`);
  }
  return response;
}

export const adminApi = {
  // Users
  listUsers: (): Promise<AdminUser[]> =>
    adminFetch('/users').then(r => r.json()),
  createUser: (data: AdminCreateUserRequest): Promise<AdminUser> =>
    adminFetch('/users', { method: 'POST', body: JSON.stringify(data) }).then(r => r.json()),
  updateUser: (id: number, data: AdminUpdateUserRequest): Promise<AdminUser> =>
    adminFetch(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }).then(r => r.json()),
  verifyUserEmail: (id: number): Promise<AdminUser> =>
    adminFetch(`/users/${id}/verify-email`, { method: 'POST' }).then(r => r.json()),
  deleteUser: (id: number): Promise<void> =>
    adminFetch(`/users/${id}`, { method: 'DELETE' }).then(() => undefined),

  // Pets
  listPets: (): Promise<Pet[]> =>
    adminFetch('/pets').then(r => r.json()),
  updatePetStatus: (id: number, status: string): Promise<Pet> =>
    adminFetch(`/pets/${id}/status?status=${status}`, { method: 'PATCH' }).then(r => r.json()),
  deletePet: (id: number): Promise<void> =>
    adminFetch(`/pets/${id}`, { method: 'DELETE' }).then(() => undefined),

  // Sitting assignments
  listTakeCares: (): Promise<TakeCare[]> =>
    adminFetch('/admin/take-cares').then(r => r.json()),
  updateTakeCareStatus: (id: number, status: string): Promise<TakeCare> =>
    adminFetch(`/take-care/${id}/status?status=${status}`, { method: 'PATCH' }).then(r => r.json()),
  deleteTakeCare: (id: number): Promise<void> =>
    adminFetch(`/admin/take-cares/${id}`, { method: 'DELETE' }).then(() => undefined),

  // Payments
  listPayments: (): Promise<Payment[]> =>
    adminFetch('/admin/payments').then(r => r.json()),
  updatePaymentStatus: (id: number, status: string): Promise<Payment> =>
    adminFetch(`/payments/${id}/status?status=${status}`, { method: 'PATCH' }).then(r => r.json()),

  // Sitter bank accounts
  listBankAccounts: (): Promise<AdminBankAccount[]> =>
    adminFetch('/admin/bank-accounts').then(r => r.json()),
  deleteBankAccount: (id: number): Promise<void> =>
    adminFetch(`/admin/bank-accounts/${id}`, { method: 'DELETE' }).then(() => undefined),

  // Payouts
  listPayouts: (): Promise<Payout[]> =>
    adminFetch('/admin/payouts').then(r => r.json()),
  retryPayout: (id: number): Promise<Payout> =>
    adminFetch(`/payouts/${id}/retry`, { method: 'POST' }).then(r => r.json()),
};

export interface AdminBankAccount extends SitterBankAccount {
  userId: number;
  username: string;
}

// ---------------------------------------------------------------------------
// Admin: outgoing SMTP settings (e.g. Maileroo)
// ---------------------------------------------------------------------------

export interface SmtpSettings {
  configured: boolean;
  provider?: string;
  host?: string;
  port?: number;
  username?: string;
  passwordSet?: boolean;
  startTls: boolean;
  fromAddress?: string;
  fromName?: string;
  enabled: boolean;
  updatedAt?: string;
}

export interface SaveSmtpSettingsRequest {
  provider?: string;
  host: string;
  port: number;
  username?: string;
  /** Leave blank to keep the currently saved password. */
  password?: string;
  startTls: boolean;
  fromAddress: string;
  fromName?: string;
  enabled: boolean;
}

export const smtpSettingsApi = {
  get: (): Promise<SmtpSettings> =>
    adminFetch('/admin/settings/smtp').then(r => r.json()),
  save: (data: SaveSmtpSettingsRequest): Promise<SmtpSettings> =>
    adminFetch('/admin/settings/smtp', { method: 'PUT', body: JSON.stringify(data) }).then(r => r.json()),
  sendTest: (to: string): Promise<{ message: string }> =>
    adminFetch('/admin/settings/smtp/test', { method: 'POST', body: JSON.stringify({ to }) }).then(r => r.json()),
};
