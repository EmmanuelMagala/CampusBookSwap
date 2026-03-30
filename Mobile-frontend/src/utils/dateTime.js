const HAS_TIMEZONE_PATTERN = /(z|[+-]\d{2}:\d{2})$/i;

export const normalizeServerTimestamp = (value) => {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string") {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return null;
    }

    const normalizedValue = trimmedValue.includes("T")
      ? trimmedValue
      : trimmedValue.replace(" ", "T");

    return HAS_TIMEZONE_PATTERN.test(normalizedValue)
      ? normalizedValue
      : `${normalizedValue}Z`;
  }

  const parsedDate = new Date(value);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate.toISOString();
};

export const parseServerDate = (value) => {
  const normalizedValue = normalizeServerTimestamp(value);

  if (!normalizedValue) {
    return null;
  }

  const parsedDate = new Date(normalizedValue);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

export const formatMessageTime = (value) => {
  const date = parseServerDate(value);

  if (!date) {
    return "";
  }

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatRelativeTime = (value) => {
  const date = parseServerDate(value);

  if (!date) {
    return "";
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
};
