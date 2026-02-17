const express = require("express");
const ffmpeg = require("fluent-ffmpeg");
const fileUpload = require("express-fileupload");
const fs = require("fs");
const path = require("path");
const { spawnSync, spawn } = require("child_process");
const bodyParser = require("body-parser");

const app = express();
const TEMP_DIR = "temp/";

app.use(function (req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  next();
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/" + TEMP_DIR,
  })
);

// ffmpeg.setFfmpegPath("C:/Users/a_tripathy2/Softwares/ffmpeg/bin/ffmpeg.exe");
ffmpeg.setFfmpegPath("C:\ffmpeg\ffmpeg.exe");

const transcribeAudio = async (
  res,
  tempMp3FilePath,
  fileNameWithoutExtension
) => {
  const tempFilePathTranscribe = path.join(__dirname, TEMP_DIR);
  fs.access(
    tempFilePathTranscribe + fileNameWithoutExtension + ".srt",
    fs.constants.F_OK,
    (err) => {
      if (err) {
        console.log("Transcribing Audio");
        spawnSync("whisper", [
          tempMp3FilePath,
          "--model",
          "medium",
          "--language",
          "English",
          "--output_dir",
          tempFilePathTranscribe,
          "--output_format",
          "srt",
        ]);
      }
      setTimeout(() => {
        const responseMsg = fs
          .readFileSync(
            tempFilePathTranscribe + fileNameWithoutExtension + ".srt"
          )
          .toString();
        res.json({ message: responseMsg });
      }, 100);
    }
  );
};

const getFileNameWithoutExtension = (fileName) =>
  path.basename(fileName, path.extname(fileName));

app.post("/generateTranscription/:name", (req, res) => {
  res.contentType("video/avi");
  res.attachment("output.avi");
  const fileName = req.params.name;
  const videoFilePath = path.join(__dirname, TEMP_DIR, fileName);
  req.files.video.mv(videoFilePath, (err) => {
    if (err) {
      return res.sendStatus(500).send(err);
    }

    const fileNameWithoutExtension = getFileNameWithoutExtension(fileName);
    const tempMp3FilePath = path.join(
      __dirname,
      TEMP_DIR,
      fileNameWithoutExtension + ".mp3"
    );

    fs.access(tempMp3FilePath, fs.constants.F_OK, (err) => {
      if (err) {
        console.log("Generating MP3");

        ffmpeg(videoFilePath)
          .toFormat("mp3")
          .on("end", () => {
            transcribeAudio(res, tempMp3FilePath, fileNameWithoutExtension);
          })
          .on("error", () => {
            res.status(500).json({ error: "Error during conversion" });
          })
          .pipe(fs.createWriteStream(tempMp3FilePath))
          .on("finish", () => {
            console.log("MP3 Created");
          });
      } else transcribeAudio(res, tempMp3FilePath, fileNameWithoutExtension);
    });
  });
});

app.get("/", (req, res) => {
  console.log("Received");
  res.json({ message: "Welcome to the server" });
});

app.get("/cleanup", (req, res) => {
  console.log("Performing Clean up");

  fs.readdir(TEMP_DIR, (err, files) => {
    if (err) throw err;
    files.forEach((file) => {
      fs.unlink(path.join(TEMP_DIR, file), (err) => {
        if (err) throw err;
      });
    });
  });

  res.json({ message: "Clean Up completed" });
});

app.get("/getVideo", (req, res) => {
  const videoPath = path.join(__dirname, "temp/intro.webm");
  const stat = fs.statSync(videoPath);

  res.writeHead(200, {
    "Content-Type": "video/mp4",
    "Content-Length": stat.size,
  });

  const videoStream = fs.createReadStream(videoPath);
  videoStream.pipe(res);
});

app.post("/searchPlattsVideo/:name", (req, res) => {
  const fileName = req.params.name;
  
  const tempFilePathTranscribe = path.join(__dirname, TEMP_DIR);
  const URL = req.body.fullUrl;
  const videoPath = tempFilePathTranscribe + fileName + ".mp4";

  fs.access(videoPath, fs.constants.F_OK, (err) => {
    if (err) {
      console.log("Extracting Video file from Youtube.com");
      const pythonCommand = "python";
      const pythonArgs = [
        path.join(__dirname, "platts", "youtube.py"),
        URL,
      ];
      console.log(pythonCommand,pythonArgs)
      const pythonProcess = spawn(pythonCommand, pythonArgs);
      console.log("success");
      pythonProcess.stdout.on("data", (data) => {
        console.log(`Python command output: ${data}`);
      });
      pythonProcess.on("close", (code) => {
        const stat = fs.statSync(videoPath);
        res.writeHead(200, {
          "Content-Type": "video/mp4",
          "Content-Length": stat.size,
        });
        console.log("generated");
        const videoStream = fs.createReadStream(videoPath);
        videoStream.pipe(res);
      });
    } else {
      const stat = fs.statSync(videoPath);
      res.writeHead(200, {
        "Content-Type": "video/mp4",
        "Content-Length": stat.size,
      });
      const videoStream = fs.createReadStream(videoPath);
      videoStream.pipe(res);
    }
  });
});

app.listen(5000, () => {
  console.log("Server running");
});
