/** The items to show on one page of a list. Pages are counted from 1. */
export function getPageItems<T>(items: T[], page: number, pageSize: number) {
  return items.slice((page - 1) * pageSize, page * pageSize);
}
