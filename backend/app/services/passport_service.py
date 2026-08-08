import qrcode
import os
from pathlib import Path

# Provide a directory for storing QRs
QR_DIR = Path("./static/qrs")
QR_DIR.mkdir(parents=True, exist_ok=True)

def generate_qr_code(battery_id: str, base_url: str = "http://localhost:3000") -> str:
    url = f"{base_url}/passport/{battery_id}"
    return f"https://api.qrserver.com/v1/create-qr-code/?size=150x150&data={url}"
