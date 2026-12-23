export function withPage(searchParams: URLSearchParams, page: number): string {
  const search = new URLSearchParams(searchParams);
  search.set('page', String(page));
  return `?${search.toString()}`;
}
