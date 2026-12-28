export function formatPostDate(value: string | Date) {
  const date = new Date(value);
  return {
    iso: date.toISOString().slice(0, 10),
    label: new Intl.DateTimeFormat('en-US', {
      year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
    }).format(date),
  };
}
