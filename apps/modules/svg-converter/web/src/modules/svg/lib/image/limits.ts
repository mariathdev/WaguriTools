// UX/stability limits, not an anti-abuse measure — everything runs on the
// user's own device, so the only thing at risk of "attack" is their own tab
// freezing on an unreasonably large file.
export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_DIMENSION_PX = 4000;

export const ACCEPTED_MIME_TYPES = ['image/png', 'image/jpeg'] as const;
export type AcceptedMimeType = (typeof ACCEPTED_MIME_TYPES)[number];

export function isAcceptedMimeType(type: string): type is AcceptedMimeType {
  return (ACCEPTED_MIME_TYPES as readonly string[]).includes(type);
}
