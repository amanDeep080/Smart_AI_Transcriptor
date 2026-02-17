import requests


class VidYardDownloader:

    def download_video(self, vidid, outPath, lastPath):

        meta_url = f"https://play.vidyard.com/player/{vidid}.json"

        response = requests.get(meta_url, verify=False)

        get_ids = response.json()
        # print(get_ids['payload']['chapters'][0]['sources'])
        resolution = '720p'
        url = ''
        urls = get_ids['payload']['chapters'][0]['sources']['mp4']

        for urlx in urls:
            if urlx['profile'] == resolution:
                url = urlx['url']
        if url == '':
            for urlx in urls:
                url = urlx['url']

        # 3 for 360P, 2 for 480p, 1 for 720P, 0 for 1080P

        headers = {
            'Referer': 'https://play.vidyard.com/'
        }

        try:
            response = requests.get(url, headers=headers, stream=True, verify=False)

            # Check if the request was successful (status code 200)
            if response.status_code == 200:
                # Extract the video file name from the URL
                file_name = f"{outPath}/{lastPath}.mp4"

                # Save the video content to a file
                with open(file_name, 'wb') as file:
                    for chunk in response.iter_content(chunk_size=8192):
                        print("Currently writing the data chunk: " + str(chunk))
                        file.write(chunk)
                print("\n \n \n ")
                print(f" ============== Downloaded video saved as: {file_name} =========================")
            else:
                print(f"Failed to download video. Status code: {response.status_code}")
            return True
        except requests.exceptions.RequestException as e:
            print(f"An error occurred: {e}")
