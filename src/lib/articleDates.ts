const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

/** Calendar day from an ISO date or an editorial date, without inventing a time. */
export function calendarDay(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

  const monthFirst = value.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
  if (monthFirst) {
    const month = MONTHS.indexOf(monthFirst[1].toLowerCase());
    if (month >= 0) {
      return `${monthFirst[3]}-${String(month + 1).padStart(2, '0')}-${String(Number(monthFirst[2])).padStart(2, '0')}`;
    }
  }

  const dayFirst = value.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (dayFirst) {
    const month = MONTHS.indexOf(dayFirst[2].toLowerCase());
    if (month >= 0) {
      return `${dayFirst[3]}-${String(month + 1).padStart(2, '0')}-${String(Number(dayFirst[1])).padStart(2, '0')}`;
    }
  }

  return undefined;
}

const formatUpdatedLabel = (day: string) =>
  new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));

/** Editorial dates keep day precision instead of inventing an event time. */
export function articleDates(post: { date: string; publishedDate?: string; updatedDate?: string }) {
  const publishedDay = calendarDay(post.publishedDate ?? post.date);
  const modifiedDay = calendarDay(post.updatedDate);
  const showUpdated = Boolean(modifiedDay && modifiedDay !== publishedDay);

  return {
    datePublished: post.publishedDate ?? new Date(post.date).toISOString(),
    dateModified: post.updatedDate,
    updatedLabel: showUpdated && modifiedDay ? formatUpdatedLabel(modifiedDay) : undefined,
  };
}
