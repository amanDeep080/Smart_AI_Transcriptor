import React, { useState, useRef, useEffect } from "react";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import Button from "@mui/material/Button";
import { isStringEmpty } from "../../util/string";
import {
  parseTimestampWithStartAndEndTime,
  parseTimestampWithStartTime,
} from "../../util/parser";
import MediaPlayer from "../MediaPlayer";
import ChatAssistant from "../ChatAssistant";
import "./LandingPage.css";

const LandingPage = () => {
  const [videoFileURL, setVideoFileURL] = useState(null);
  const [videoTranscription, setVideoTranscription] = useState(null);
  const [plattsSearchInput, setPlattsSearchInput] = useState("");
  const [
    mediaTranscriptionWithoutEndTime,
    setMediaTranscriptionWithoutEndTime,
  ] = useState(null);
  const [fileType, setFileType] = useState(null);
  const mediaPlayerRef = useRef(null);

  useEffect(() => {
    if (mediaPlayerRef.current) {
      // mediaPlayerRef.current.play();
    }
  }, [videoTranscription]);

  const handleFileChange = (file, name) => {
    setVideoFileURL(URL.createObjectURL(file));
    setFileType(file.type);
    generateTranscription(file, name);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const fileName = event.target.files[0].name;
      console.log(fileName);
      handleFileChange(file, fileName);
    }
  };

  const handleFileDrop = async (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      const fileName = event.dataTransfer.files[0].name;
      handleFileChange(file, fileName);
    }
  };

  const handleJumpButtonClick = (jumpToTime) => {
    if (mediaPlayerRef.current) {
      mediaPlayerRef.current.currentTime = jumpToTime;
      if (mediaPlayerRef.current && mediaPlayerRef.current.paused)
        mediaPlayerRef.current.play();
    }
  };

  const generateTranscription = (file, fileName) => {
    const formData = new FormData();
    formData.append("video", file);
    console.log(fileName);
    fetch(`http://localhost:5000/generateTranscription/${fileName}`, {
      method: "POST",
      body: formData,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
      })
      .then((res) => {
        if (!isStringEmpty(res.message)) {
          setVideoTranscription(parseTimestampWithStartAndEndTime(res.message));
          setMediaTranscriptionWithoutEndTime(
            parseTimestampWithStartTime(res.message)
          );
          if (mediaPlayerRef.current) mediaPlayerRef.current.play();
        }
      })
      .catch((error) => {
        console.error("Error:", error);
      });
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const getFilePathFromPlattsURL = (url) => {
    let pathSegments = url.split("/");
    return pathSegments[pathSegments.length - 1];
  };
  const searchPlattsVideo = () => {
    if (plattsSearchInput) {
      const plattsFileName = getFilePathFromPlattsURL(plattsSearchInput);
      fetch(`http://localhost:5000/searchPlattsVideo/${plattsFileName}`, {
        method: "POST",
        body: JSON.stringify({
          fullUrl: plattsSearchInput,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      })
        .then((res) => res.blob())
        .then((resBlob) => handleFileChange(resBlob, plattsFileName));
    }
  };

  const fetchVideo = async () => {
    try {
      const response = await fetch("http://localhost:5000/getVideo"); // Adjust the endpoint URL
      const videoBlob = await response.blob();
      handleFileChange(videoBlob, "outro.webm");
    } catch (error) {
      console.error("Error fetching video:", error);
    }
  };

  return (
    <div>
      {!videoFileURL && (
        <div style={{ marginTop: "30px" }}>
          <p
            style={{
              transform: "translate(12%, -12%)",
              width: "80%",
              fontFamily: "cursive",
              fontSize: "19px",
              userSelect: "none",
            }}
          >
            Smart Transcript Catalyst revolutionizes transcription experiences
            leverages OpenAI technology, offering seamless and intelligent
            search capabilities within transcripts. Elevate your interaction
            with spoken content, unlocking the power of efficient retrieval and
            analysis through this innovative transcript solution.
          </p>
          <div
            style={{ padding: "20px 100px" }}
            className="plattsSearchContainer"
          >
            <input
              type="text"
              className="plattsSearchInput"
              placeholder="Please provide Platts.com URL containing Audio/Video file"
              value={plattsSearchInput}
              onChange={(e) => setPlattsSearchInput(e.target.value)}
            />
            <div className="searchButton">
              <Button
                component="label"
                variant="contained"
                color="inherit"
                onClick={searchPlattsVideo}
              >
                Extract file
              </Button>
            </div>
            <p
              style={{
                fontSize: 26,
                color: "#766b6b",
                fontFamily: "sans-serif",
                marginBottom: 40,
                userSelect: "none",
              }}
            >
              ——————— OR ———————
            </p>
            <div
              className="dragDropContainer"
              style={{
                margin: "20px",
                border: "3px dashed rgb(184 170 170)",
                padding: "20px",
                height: "310px",
                backgroundColor: "#e3e3e3",
              }}
              onDrop={handleFileDrop}
              onDragOver={handleDragOver}
            >
              <CloudUploadIcon sx={{ fontSize: 100, color: "grey" }} />
              <p
                style={{
                  fontSize: 30,
                  color: "grey",
                  fontFamily: "sans-serif",
                  userSelect: "none",
                }}
              >
                Drag and drop to upload Media files
              </p>
              <p
                style={{
                  fontSize: 26,
                  color: "grey",
                  fontFamily: "sans-serif",
                  userSelect: "none",
                }}
              >
                ——————— OR ———————
              </p>
              <input
                type="file"
                id="file-input"
                accept="video/*,audio/*"
                onChange={handleFileSelect}
                style={{ display: "none" }}
              />
              <Button
                component="label"
                variant="contained"
                startIcon={<CloudUploadIcon />}
                color="inherit"
                sx={{ width: 200, padding: 1 }}
                onClick={() => document.getElementById("file-input").click()}
              >
                Upload file
              </Button>
            </div>
          </div>
        </div>
      )}

      {videoFileURL && (
        <div className="outer-row">
          <div className="column">
            <MediaPlayer
              fileType={fileType}
              videoFileURL={videoFileURL}
              mediaPlayerRef={mediaPlayerRef}
              videoTranscription={videoTranscription}
              handleJumpButtonClick={handleJumpButtonClick}
            />
          </div>
          <div className="column">
            <ChatAssistant
              mediaTranscription={mediaTranscriptionWithoutEndTime}
              handleJumpButtonClick={handleJumpButtonClick}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
