// Small helpers to read a Server-Sent Events stream that is sent with fetch (needed for POST requests).
// Format of one event (events are separated by an empty line):
//   event:token
//   data:{"text": "Hello"}

export interface SseEvent {
  event: string; // "message" when the server sends no "event:" line
  data: string;
}

// Turns one block of lines into an event. Comments (lines that start with ":") and unknown fields are ignored.
export const parseSseBlock = (block: string): SseEvent | null => {
  let event = 'message';
  const dataLines: string[] = [];

  for (const line of block.split(/\r?\n/)) {
    if (!line || line.startsWith(':')) continue;
    const colon = line.indexOf(':');
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? '' : line.slice(colon + 1);
    if (value.startsWith(' ')) value = value.slice(1); // one optional space after the colon

    if (field === 'event') event = value;
    else if (field === 'data') dataLines.push(value);
  }

  return dataLines.length > 0 ? { event, data: dataLines.join('\n') } : null;
};

// Reads the whole stream. onEvent is called for every event; return true from it to stop reading (for example
// after the "done" event). onActivity is called whenever bytes arrive (used for the idle timeout).
export const readSseStream = async (
  body: ReadableStream<Uint8Array>,
  onEvent: (event: SseEvent) => boolean | void,
  onActivity?: () => void,
): Promise<void> => {
  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let stop = false;

  const handle = (block: string) => {
    const event = parseSseBlock(block);
    if (event && onEvent(event) === true) stop = true;
  };

  try {
    while (!stop) {
      const { value, done } = await reader.read();
      if (done) break;
      onActivity?.();

      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? ''; // the last block may be incomplete: keep it for the next chunk
      for (const block of blocks) {
        handle(block);
        if (stop) break;
      }
    }
    buffer += decoder.decode();
    if (!stop && buffer.trim()) handle(buffer);
  } finally {
    reader.cancel().catch(() => undefined); // free the connection (no problem if it is already closed)
  }
};

// Reads the error text of a failed (non 2xx) response. Never returns a whole HTML error page.
export const readResponseError = async (response: Response, fallback: string): Promise<string> => {
  try {
    const raw = (await response.text()).trim();
    if (!raw) return fallback;
    try {
      const body = JSON.parse(raw) as { detail?: unknown; message?: unknown; invalidFields?: unknown };
      if (typeof body.detail === 'string' && body.detail) {
        // validation errors list the fields that are wrong, for example { history: "size must be between 0 and 10" }
        const fields =
          body.invalidFields && typeof body.invalidFields === 'object'
            ? Object.entries(body.invalidFields as Record<string, unknown>)
                .filter(([, reason]) => typeof reason === 'string')
                .map(([field, reason]) => `${field}: ${reason}`)
            : [];
        return fields.length > 0 ? `${body.detail} (${fields.join('; ')})` : body.detail;
      }
      if (typeof body.message === 'string' && body.message) return body.message;
      return fallback;
    } catch {
      return raw.length <= 200 && !raw.startsWith('<') ? raw : fallback;
    }
  } catch {
    return fallback;
  }
};
