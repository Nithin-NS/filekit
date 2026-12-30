export function usePendingToolFile() {
  return useState<{ toolId: string; file: File } | null>('pending-tool-file', () => null)
}
