import sys
import re
from pytube import YouTube, Playlist
from configurations import Configuration

obj_config = Configuration()


def on_progress(stream, chunk, bytes_remaining):
    total_size = stream.filesize
    bytes_downloaded = total_size - bytes_remaining
    percentage = (bytes_downloaded / total_size) * 100
    return int(percentage)


def download_video(url, output_path='.', resolution='144p'):
    try:
        # Create a YouTube object with on_progress_callback
        yt = YouTube(url, on_progress_callback=on_progress)

        if isinstance(yt, Playlist):
            # Extract index from URL
            index = extract_index_from_url(url)

            # Download a specific video from the playlist
            if index is not None and 0 <= index < len(yt.videos):
                video = yt.videos[index]
                available_streams = video.streams.filter(progressive=True).order_by('resolution').desc()
                print("Available video streams:")
                for stream in available_streams:
                    print(f"- {stream.resolution}")
                print("")

                # Get the specified resolution stream or the highest resolution stream
                video_stream = available_streams.first() if resolution != 'highest' else available_streams.first()
                if video_stream:
                    filename = f"{video.video_id}.mp4"
                    video_stream.download(output_path, filename=filename)
                    print(f"\nDownloaded: {video.title} ({filename}) - Resolution: {video_stream.resolution}")
                    print("Download complete!")
                else:
                    print(f"No suitable video stream found.")
            else:
                print(f"Invalid index. Playlist has {len(yt.videos)} videos.")
        else:
            # Download single video
            available_streams = yt.streams.filter(progressive=True).order_by('resolution').desc()
            print("Available video streams:")
            for stream in available_streams:
                print(f"- {stream.resolution}")
            print("")

            # Get the specified resolution stream or the highest resolution stream
            video_stream = available_streams.first() if resolution != 'highest' else available_streams.first()
            if video_stream:
                filename = f"{yt.video_id}.mp4"
                video_stream.download(output_path, filename=filename)
                print(f"\nDownloaded: {yt.title} ({filename}) - Resolution: {video_stream.resolution}")
                print("Download complete!")
            else:
                print(f"No suitable video stream found.")
    except Exception as e:
        print(f"An error occurred: {e}")



def extract_index_from_url(url):
    # Extract the index from the URL, assuming it is in the format "&index=<index>"
    match = re.search(r"&index=(\d+)", url)
    return int(match.group(1)) if match else None


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python YTDownloader.py <playlist_video_url> or <video URL>")
        sys.exit(1)

    url = sys.argv[1]
    output_path = obj_config.str_download_path
    # url = "https://www.youtube.com/watch?v=bcjJjTrPuYs&list=PL2TC14NPPXFRzpIiJpFFTI_R0S1pMIfuy&index=5"
    download_video(url, output_path)