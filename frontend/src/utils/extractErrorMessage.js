export default function extractErrorMessage(error) {
  if (!error) return 'An unexpected error occurred.';
  if (typeof error === 'string') return error;
  
  // Extract from Axios normalized details or Pydantic validation errors
  if (error.message) return error.message;
  if (error.response?.data?.detail) {
    const detail = error.response.data.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      return detail.map(d => d.msg || d.message || JSON.stringify(d)).join(', ');
    }
  }
  
  return error.detail || 'An unexpected error occurred.';
}
