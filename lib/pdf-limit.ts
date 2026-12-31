export const PDF_LIMIT_MIB = 20;
export const PDF_LIMIT_BYTES = PDF_LIMIT_MIB * 1024 * 1024;
export const PDF_LIMIT_LABEL = `${PDF_LIMIT_MIB} MiB`;
// AES-GCM adds a 12-byte IV and a 16-byte authentication tag.
export const ENCRYPTION_OVERHEAD = 28;
