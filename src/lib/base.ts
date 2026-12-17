/** Prefix a root-absolute asset path with the deploy base path. */
export function withBase(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
