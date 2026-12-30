export const RECITATION_PPT_REFS: Record<number, string> = {};
export const HOMEWORK_PPT_REFS: Record<number, string> = {};

export function stripTrailingPptTag(title: string): string {
  return (title || '').replace(/\s*[（(]p[\d_,\-\s]+[）)]\s*$/i, '').trim();
}
