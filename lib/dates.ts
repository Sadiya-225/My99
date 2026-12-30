// Calendar dates in the user's own time zone. Date.toISOString() converts to UTC
// first, so in India it returns the previous day between midnight and 5:30 AM.
export const toLocalDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const toApiTimestamp = (date: Date): string => date.toISOString().slice(0, 19);

// The API takes UTC timestamps, so send the exact start and end of the local day.
export const startOfLocalDay = (day: string): string =>
  toApiTimestamp(new Date(`${day}T00:00:00`));

export const endOfLocalDay = (day: string): string =>
  toApiTimestamp(new Date(`${day}T23:59:59`));
