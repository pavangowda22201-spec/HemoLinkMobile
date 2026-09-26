import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE_URL =
  'https://hemolink-api-tm3c.onrender.com';

const TOKEN_KEY = 'hemolink_access_token';

async function getAuthHeaders(): Promise<
  Record<string, string>
> {
  const token = await AsyncStorage.getItem(TOKEN_KEY);

  if (!token) {
    return {};
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

async function getErrorMessage(
  response: Response,
): Promise<string> {
  try {
    const data = await response.json();

    if (data?.detail) {
      return String(data.detail);
    }

    if (data?.message) {
      return String(data.message);
    }
  } catch {
    // Ignore JSON parsing errors.
  }

  return `API request failed: ${response.status}`;
}

export async function apiGet<T>(
  endpoint: string,
): Promise<T> {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method: 'GET',
      headers,
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response),
    );
  }

  return response.json();
}

export async function apiPost<T>(
  endpoint: string,
  body: unknown,
): Promise<T> {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response),
    );
  }

  return response.json();
}

export async function apiPut<T>(
  endpoint: string,
  body: unknown,
): Promise<T> {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response),
    );
  }

  return response.json();
}

export async function apiPatch<T>(
  endpoint: string,
  body: unknown,
): Promise<T> {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response),
    );
  }

  return response.json();
}

export async function apiDelete<T>(
  endpoint: string,
): Promise<T> {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method: 'DELETE',
      headers: authHeaders,
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response),
    );
  }

  return response.json();
}