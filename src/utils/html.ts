/**
 * Checks if an HTML string has non-whitespace text content.
 * Returns `true` if there's essentially nothing to render.
 */
export function isHtmlContentEmpty(htmlString: string): boolean {
  if (!htmlString) return true;

  const textOnly = htmlString.replace(/<[^>]*>/g, '').replace(/\r?\n/g, '');

  return textOnly.trim().length === 0;
}
