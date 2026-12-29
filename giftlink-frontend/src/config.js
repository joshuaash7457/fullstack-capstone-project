// Empty means "same address as the site", where the web server forwards /api to the backend.
export const urlConfig = {
  backendUrl: process.env.REACT_APP_BACKEND_URL || '',
};

// Reads a JSON response and turns API errors into readable messages.
export async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }
  return data;
}
