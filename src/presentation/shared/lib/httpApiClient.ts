export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
  success?: boolean;
}

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const headers = new Headers(options.headers || {});
    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(endpoint, {
      ...options,
      headers,
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        error:
          result.error ||
          result.message ||
          `Request failed with status ${response.status}`,
        success: false,
      };
    }

    return {
      data: result.data !== undefined ? result.data : result,
      message: result.message,
      success: true,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Network request failed',
      success: false,
    };
  }
}
