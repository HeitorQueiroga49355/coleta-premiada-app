let _base64: string = '';

export const FotoStore = {
  set(b64: string) { _base64 = b64; },
  get(): string { return _base64; },
  clear() { _base64 = ''; },
};
