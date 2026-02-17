import requests
from bs4 import BeautifulSoup
import re


class Scrapper:

    def extract_video_info(self, url):
        try:
            # Replace 'your_page_url' with the URL of the page you want to scrape
            # page_url = 'https://www.spglobal.com/commodityinsights/en/market-insights/videos/energy-transition/112723-cop28-the-challenge-energy-transition-conference-dubai-climate'

            # Replace 'your_pattern' with the specific pattern in the video links
            pattern = r'https://play\.vidyard\.com/(\w+)\.jpg'
            # Send a GET request to the URL
            response = requests.get(url)
            response.raise_for_status()  # Check if the request was successful

            # Parse the HTML content of the page
            soup = BeautifulSoup(response.content, 'html.parser')

            # Find all image tags with a src attribute matching the specified pattern
            video_links = [img['src'] for img in soup.find_all('img', {'src': re.compile(pattern)})]

            # Extract video IDs from the matched links
            video_info = [(link, re.search(pattern, link).group(1)) for link in video_links]

            if video_info:
                print("Found video information:")
                for link, video_id in video_info:
                    # print(f"Link: {link}")
                    # print(f"Video ID: {video_id}")
                    # print("-" * 30)
                    return video_id
            else:
                print("No video information found.")

        except requests.exceptions.RequestException as e:
            print(f"An error occurred: {e}")
            return []
