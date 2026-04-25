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
        const sessionStr = localStorage.getItem('iaf_training_session');
        const session = sessionStr ? JSON.parse(sessionStr) : null;
        const refreshToken = session?.refresh_token;

        if (refreshToken && endpoint !== '/auth/refresh') {
          try {
            // Try to refresh the token
            const refreshResponse = await fetch(`${BASE_URL}/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refresh_token: refreshToken }),
            });

            if (refreshResponse.ok) {
              const refreshResult = await refreshResponse.json();
              const newData = refreshResult.data;
              
              // Map compatibility
              if (newData.access_token && !newData.token) newData.token = newData.access_token;
              
              // Update session
              const newSession = {
                ...session,
                token: newData.token,
                refresh_token: newData.refresh_token || refreshToken,
              };
              localStorage.setItem('iaf_training_session', JSON.stringify(newSession));

              // Retry the original request
              return apiFetch<T>(endpoint, options);
            }
          } catch (refreshError) {
            console.error('Token refresh failed:', refreshError);
          }
        }

        // If refresh failed or no refresh token, logout
        localStorage.removeItem('iaf_training_session');
        window.location.href = '/?expired=true';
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
      
      if (Array.isArray(obj)) {
        obj.forEach(item => mapCompatibility(item));
        return;
      }
      
      if (obj.access_token && !obj.token) obj.token = obj.access_token;
      if (obj.full_name && !obj.name) obj.name = obj.full_name;
      if (obj.roles && Array.isArray(obj.roles) && !obj.role) {
        if (obj.roles.includes('admin')) {
          obj.role = 'admin';
        } else if (obj.roles.includes('instructor')) {
          obj.role = 'instructor';
        } else {
          obj.role = obj.roles[0];
        }
      }
      
      if (obj.user && typeof obj.user === 'object') {
        mapCompatibility(obj.user);
      }
    };

    mapCompatibility(data);
    return data as T;
  }

  return result;
}
