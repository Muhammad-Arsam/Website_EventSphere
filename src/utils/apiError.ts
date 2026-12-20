import axios from 'axios';

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

// Validation errors can arrive as { invalidFields: { fieldName: "message" } } (the sign-up API does this).
// Only text values are kept, so a form can show each message under the right input.
export const getApiFieldErrors = (error: unknown): Record<string, string> => {
  if (!axios.isAxiosError(error) || !error.response) return {};

  const fields = error.response.data?.invalidFields;
  if (!fields || typeof fields !== 'object') return {};

  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (isText(value)) result[key] = value;
  }
  return result;
};

// The HTTP status of a failed API call (undefined when there was no response, for example no internet).
export const getApiErrorStatus = (error: unknown): number | undefined =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

// Reads the best error message from a failed API call.
// The backend does not document its error format for every endpoint, so this checks
// a plain-text body first, then `detail`, then `message`, then the first invalid field,
// and finally uses the fallback.
// A body that looks like an HTML page (for example a gateway error page) is ignored.
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error) && error.response) {
    const body = error.response.data;

    if (typeof body === 'string') {
      const text = body.trim();
      if (text && !text.startsWith('<')) return text;
    } else if (body && typeof body === 'object') {
      if (isText(body.detail)) return body.detail;
      if (isText(body.message)) return body.message;

      const firstField = Object.values(getApiFieldErrors(error))[0];
      if (firstField) return firstField;
    }

    return fallback;
  }

  return 'Network error. Please check your connection.';
};
