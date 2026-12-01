export const date = (
  value: string | null,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) =>
  value
    ? new Intl.DateTimeFormat("en", options).format(
        new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value),
      )
    : "";

export const relative = (value: string | null) => {
  if (!value) return "Recently shared";
  const days = Math.max(
    0,
    Math.floor((Date.now() - new Date(value).getTime()) / 86_400_000),
  );
  return days === 0
    ? "Shared today"
    : days === 1
      ? "Shared yesterday"
      : `Shared ${days} days ago`;
};
