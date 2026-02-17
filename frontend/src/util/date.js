export function getCurrentTime() {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const now = new Date();

  const dayAbbreviation = days[now.getDay()];
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const amOrPm = hours >= 12 ? "pm" : "am";
  hours = hours % 12 || 12;

  const formattedTime = `${dayAbbreviation} ${String(hours).padStart(
    2,
    "0"
  )}:${String(minutes).padStart(2, "0")} ${amOrPm}`;

  return formattedTime;
}

export function getRandomId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatSeconds(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  let formattedTime = '';

  if (hours > 0) {
    formattedTime += `${hours} hr, `;
  }

  if (minutes > 0 || hours > 0) {
    formattedTime += `${minutes} min, `;
  }

  formattedTime += `${remainingSeconds} sec`;

  return formattedTime;
}