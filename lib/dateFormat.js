export function parseUtcDate(dateText) {
  if (!dateText) {
    return null;
  }
  return new Date(dateText.replace(' ', 'T') + 'Z');
}

export function getTripMinutes(startedAt, endedAt) {
  const startDate = parseUtcDate(startedAt);
  const endDate = parseUtcDate(endedAt);
  if (!startDate || !endDate) {
    return 0;
  }
  return Math.max(
    1,
    Math.round((endDate.getTime() - startDate.getTime()) / 60000)
  );
}

export function formatMinutes(totalMinutes) {
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  return `${hours} h ${remainingMinutes} min`;
}

export function formatDuration(startedAt, endedAt) {
  if (!startedAt || !endedAt) {
    return '-';
  }
  return formatMinutes(getTripMinutes(startedAt, endedAt));
}

export function formatDateTime(dateText) {
  const parsedDate = parseUtcDate(dateText);
  if (!parsedDate) {
    return '-';
  }
  return parsedDate.toLocaleString('en-US', {
    timeZone: 'Asia/Amman',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatFullDateTime(dateText) {
  const parsedDate = parseUtcDate(dateText);
  if (!parsedDate) {
    return '-';
  }
  return parsedDate.toLocaleString('en-US', {
    timeZone: 'Asia/Amman',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatShortDate(dateText) {
  const parsedDate = parseUtcDate(dateText);
  if (!parsedDate) {
    return '';
  }
  return parsedDate.toLocaleDateString('en-US', {
    timeZone: 'Asia/Amman',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimeOnly(dateText) {
  const parsedDate = parseUtcDate(dateText);
  if (!parsedDate) {
    return '-';
  }
  return parsedDate.toLocaleTimeString('en-US', {
    timeZone: 'Asia/Amman',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatTimeAgo(createdAt) {
  const parsedDate = parseUtcDate(createdAt);
  if (!parsedDate) {
    return 'Just now';
  }

  const diffSeconds = Math.max(
    0,
    Math.floor((Date.now() - parsedDate.getTime()) / 1000)
  );
  if (diffSeconds < 60) {
    return 'Just now';
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} d ago`;
}
