export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

interface FetchOptions extends RequestInit {
  data?: any;
  token?: string;
}

export async function fetchApi<T = any>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { data, token, headers: customHeaders, ...init } = options;

  const headers = new Headers(customHeaders);
  
  if (data && !(data instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Auto-attach token if not explicitly provided
  const authToken = token || (typeof window !== 'undefined' ? localStorage.getItem('access_token') : undefined);
  
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const baseUrl = API_URL.endsWith('/') ? API_URL.slice(0, -1) : API_URL;
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${path}`;

  if (process.env.NODE_ENV === 'development') {
    console.log(`[API Request] ${init.method || 'GET'} ${url}`);
  }

  try {
    const response = await fetch(url, {
      ...init,
      headers,
      body: data ? (data instanceof FormData ? data : JSON.stringify(data)) : undefined,
    });

    if (!response.ok) {
      let errorMsg = response.statusText;
      try {
        const errorData = await response.json();
        if (errorData.message) {
          errorMsg = Array.isArray(errorData.message) 
            ? errorData.message.join(', ') 
            : errorData.message;
        }
      } catch (e) {
        // Ignore JSON parse error
      }
      
      // Auto-logout if token is invalid/expired
      if (response.status === 401 && typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        // Prevent infinite reload loop if already on login page
        if (!window.location.pathname.includes('/login')) {
          const currentPath = window.location.pathname + window.location.search;
          window.location.href = `/admin/login?error=${encodeURIComponent('Sesi Anda sudah berakhir. Silakan login kembali.')}&redirect=${encodeURIComponent(currentPath)}`;
        }
      }
      
      throw new ApiError(response.status, errorMsg);
    }

    if (response.status === 204) return {} as T;
    return response.json();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    
    // Check if it's a network error
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      const isLocalhost = url.includes('localhost') || url.includes('127.0.0.1');
      const hint = isLocalhost ? ' Pastikan backend sudah menyala.' : '';
      throw new Error(`Gagal menghubungi server API di ${url}.${hint}`);
    }
    throw err;
  }
}
