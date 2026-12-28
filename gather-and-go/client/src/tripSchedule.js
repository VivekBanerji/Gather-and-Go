const formatDate = (date) => new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
}).format(date);

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export function getTripSchedule(trip) {
  const dateStatus = trip?.dateStatus || (trip?.startDate ? 'fixed' : 'coming_soon');
  if (dateStatus === 'fixed') {
    const start = parseDate(trip.startDate);
    if (!start) return { label: 'Coming Soon', kind: 'coming_soon' };
    const end = parseDate(trip.endDate);
    const label = end && end.getTime() !== start.getTime()
      ? `${formatDate(start)} – ${formatDate(end)}`
      : formatDate(start);
    return { label, kind: 'fixed' };
  }
  if (dateStatus === 'expected') {
    const label = trip.expectedDateLabel?.trim();
    return { label: label ? `Expected: ${label}` : 'Expected date TBA', kind: 'expected' };
  }
  return { label: 'Coming Soon', kind: 'coming_soon' };
}

export const tripScheduleClasses = {
  fixed: 'bg-leaf/10 text-leaf',
  expected: 'bg-amber-100 text-amber-800',
  coming_soon: 'bg-stone-100 text-stone-600',
};
