import { isStringEmpty } from "./string";

const convertTimeFormat = (time) => {
  const timeWithoutMilliseconds = time.split(",")[0];
  return timeWithoutMilliseconds;
};

const convertTimestampToSeconds = (timestamp) => {
  const [hours, minutes, seconds] = timestamp.split(":").map(Number);
  return hours * 3600 + minutes * 60 + seconds;
};

export const parseTimestampWithStartAndEndTime = (text) => {
  if (isStringEmpty(text)) return "";

  const lines = text.split(/\r\n|\r|\n/);
  const subtitles = [];
  for (let i = 1; i < lines.length; i += 4) {
    const timestampWithMiliSeconds = lines[i].trim();
    const [startTime, endTime] = timestampWithMiliSeconds.split(" --> ");
    const convertedStartTime = convertTimeFormat(startTime);
    const convertedEndTime = convertTimeFormat(endTime);
    const text = lines[i + 1].trim();
    subtitles.push(
      `${convertTimestampToSeconds(convertedStartTime)} ___ ${convertTimestampToSeconds(convertedEndTime)} --> ${text}`
    );
  }

  return subtitles;
};

export const parseTimestampWithStartTime = (text) => {
  if (isStringEmpty(text)) return "";

  const lines = text.split(/\r\n|\r|\n/);
  const subtitles = [];
  for (let i = 1; i < lines.length; i += 4) {
    const timestampWithMiliSeconds = lines[i].trim();
    const [startTime] = timestampWithMiliSeconds.split(" --> ");
    const convertedStartTime = convertTimeFormat(startTime);
    const text = lines[i + 1].trim();
    subtitles.push(
      `${convertTimestampToSeconds(convertedStartTime)} --> ${text}`
    );
  }

  return subtitles;
};
