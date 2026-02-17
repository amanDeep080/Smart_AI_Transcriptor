import React, { useEffect, useState } from "react";
import Skeleton from "@mui/material/Skeleton";
import MP3 from "../../assets/mp3.gif";
import "./MediaPlayer.css";
import { isStringEmpty } from "../../util/string";

function MediaPlayer({
  fileType,
  videoFileURL,
  mediaPlayerRef,
  videoTranscription,
  handleJumpButtonClick,
}) {
  const [highlightedRange, setHighlightedRange] = useState(0);

  useEffect(() => {
    const highlightedSpan = document.querySelector(".highlighted");
      if (highlightedSpan) {
        highlightedSpan.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "nearest",
        });
      }
  }, [highlightedRange])
  const handleTimeUpdate = () => {
    if (mediaPlayerRef.current) {
      const newTime = mediaPlayerRef.current.currentTime;

      const currentRange = videoTranscription?.find((value, index, array) => {
        const timestamp = value.split(" --> ")[0];
        const [start, nextEnd] = timestamp.split(" ___ ").map(Number);
        return newTime >= start && newTime < parseInt(nextEnd);
      });
      let highlightRange = 0;
      if (currentRange && currentRange.includes(" --> ")) {
        highlightRange = currentRange.split(" --> ")[0].split(" ___ ")[0];
        setHighlightedRange(currentRange ? highlightRange : 0);
      }
      
    }
  };

  const getTimestampTranscript = (transcript) => {
    return (
      <>
        {transcript.map((value, index) => {
          if (value.includes(" --> ")) {
            const [range, text] = value.split(" --> ");
            const [start] = range.split(" ___ ").map(Number);
            const isHighlighted = highlightedRange == start;

            return (
              <span
                style={{ cursor: "pointer" }}
                key={index}
                data-initial-time={start}
                className={isHighlighted ? "highlighted" : ""}
                onClick={() => handleJumpButtonClick(start)}
              >
                {text}{" "}
              </span>
            );
          }
        })}
      </>
    );
  };

  return (
    <div className="inner-row" style={{ flexDirection: "column" }}>
      <div>
        {videoFileURL && (
          <div style={{ maxWidth: "750px", minWidth: "750px" }}>
            {fileType.startsWith("video") ? (
              <video
                width="750"
                controls
                ref={mediaPlayerRef}
                style={{ borderRadius: 10 }}
                onTimeUpdate={handleTimeUpdate}
              >
                <source src={videoFileURL} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : (
              <div>
                <img
                  src={MP3}
                  alt="Mp3"
                  style={{
                    width: "740px",
                    height: "369px",
                    objectFit: "cover",
                    mixBlendMode: "color-burn",
                  }}
                />
                <audio
                  controls
                  ref={mediaPlayerRef}
                  style={{ borderRadius: 10, width: "750px" }}
                  onTimeUpdate={handleTimeUpdate}
                >
                  <source src={videoFileURL} type="video/mp4" />
                  Your browser does not support the video tag.
                </audio>
              </div>
            )}
          </div>
        )}
      </div>
      {isStringEmpty(videoTranscription) ? (
        <Skeleton
          animation="wave"
          variant="rectangular"
          sx={{ marginTop: "10px" }}
          width={750}
          height={315}
        />
      ) : (
        <div className="transcript">
          {videoTranscription && (
            <p className="transcriptText">
              {getTimestampTranscript(videoTranscription)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default MediaPlayer;
