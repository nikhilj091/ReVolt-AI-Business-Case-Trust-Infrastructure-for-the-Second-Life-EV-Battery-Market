import os
import urllib.request
import zipfile
from pathlib import Path

def download_nasa():
    url = "https://phm-datasets.s3.amazonaws.com/NASA/5.+Battery+Data+Set.zip"
    out_dir = Path("../data/raw/nasa_zip")
    out_dir.mkdir(parents=True, exist_ok=True)
    zip_path = out_dir / "nasa_battery.zip"
    
    if not zip_path.exists():
        print(f"Downloading NASA dataset from {url}...")
        urllib.request.urlretrieve(url, zip_path)
        print("Download complete.")
    else:
        print("NASA zip already exists.")
        
    print("Extracting NASA dataset...")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(out_dir)
        
    print(f"Extracted to {out_dir}")

if __name__ == "__main__":
    download_nasa()
