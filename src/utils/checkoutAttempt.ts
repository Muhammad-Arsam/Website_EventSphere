const ATTEMPT = 'checkout-attempt';
const CONTEXT = 'checkout-context';

// What the success and cancel pages need after the buyer returns from Safepay.
export interface CheckoutContext {
  returnPath: string;
  buyerName: string;
  buyerEmail: string;
  totalTickets: number;
  primaryColor: string;
  secondaryColor: string;
}

const read = <T,>(key: string): T | null => {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
};

/** Same key for the same purchase, a new key when anything changes. */
export const getIdempotencyKey = (eventId: string, body: string): string => {
  const saved = read<{ eventId: string; body: string; key: string }>(ATTEMPT);
  if (saved && saved.eventId === eventId && saved.body === body) return saved.key;
  const key = crypto.randomUUID();
  sessionStorage.setItem(ATTEMPT, JSON.stringify({ eventId, body, key }));
  return key;
};

export const clearAttempt = () => sessionStorage.removeItem(ATTEMPT);
export const saveContext = (c: CheckoutContext) => sessionStorage.setItem(CONTEXT, JSON.stringify(c));
export const readContext = () => read<CheckoutContext>(CONTEXT);
