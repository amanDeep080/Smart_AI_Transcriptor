from scrapper import Scrapper
from vidyard_downloader import VidYardDownloader
import sys
from configurations import Configuration

obj_config = Configuration()
obj_scrapper = Scrapper()
obj_video_downloader = VidYardDownloader()

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python call_downloader_vidyard_cmd.py comodity Insights")
        sys.exit(1)

    page_url = sys.argv[1]
    output_path = obj_config.str_vidyard_download_path
    # url = "https://www.youtube.com/watch?v=bcjJjTrPuYs&list=PL2TC14NPPXFRzpIiJpFFTI_R0S1pMIfuy&index=5"
    # page_url = 'https://www.spglobal.com/commodityinsights/en/market-insights/videos/market-movers-asia/121321-asia-jet-fuel-china-crude-export-carbon-market-lng-shipping-palm-oil'
    video_id = obj_scrapper.extract_video_info(page_url)
    path_segments = page_url.split('/')
    last_path = path_segments[-1]

    download = obj_video_downloader.download_video(video_id, output_path, last_path)
    print("Process Completed Successfully")
