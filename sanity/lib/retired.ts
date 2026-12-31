// For fields the website no longer uses. A retired field is read-only and only
// appears on documents that still hold a value, so nothing already written is
// lost and new documents stay clean.
export function retired(reason: string) {
  return {
    deprecated: { reason },
    readOnly: true,
    hidden: ({ value }: { value?: unknown }) => value === undefined || value === null,
  }
}
