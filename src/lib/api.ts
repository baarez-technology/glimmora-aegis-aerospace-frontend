const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const session = typeof window !== 'undefined' ? localStorage.getItem('iaf_training_session') : null;
  const token = session ? JSON.parse(session).token : null;

  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('iaf_training_session');
        window.location.href = '/';
      }
    }
    const errorData = await response.json().catch(() => ({ message: 'An error occurred' }));
    const errorMessage = errorData.error?.message || errorData.message || errorData.error || `HTTP error! status: ${response.status}`;
    throw new Error(errorMessage);
  }

  const result = await response.json();
  
  // Handle new API response structure with "data" wrapper
  if (result && typeof result === 'object' && 'data' in result) {
    const data = result.data;
    
    // Compatibility mapping helper
    const mapCompatibility = (obj: any) => {
      if (!obj || typeof obj !== 'object') return;
      
      if (obj.access_token && !obj.token) obj.token = obj.access_token;
      if (obj.full_name && !obj.name) obj.name = obj.full_name;
      if (obj.roles && Array.isArray(obj.roles) && !obj.role) obj.role = obj.roles[0];
      
      if (obj.user && typeof obj.user === 'object') {
        mapCompatibility(obj.user);
      }
    };

    mapCompatibility(data);
    return data as T;
  }

  return result;
}
