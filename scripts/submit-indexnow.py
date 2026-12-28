"""Submit the canonical sitemap URLs after a successful public release."""
import json
import os
from pathlib import Path
import re
from urllib.parse import urlparse
from urllib.request import Request, urlopen
from xml.etree import ElementTree

host = "maia.gavakatasoftware.com"
key = os.environ.get("INDEXNOW_KEY", "")
if not re.fullmatch(r"[a-zA-Z0-9-]{8,128}", key):
    raise SystemExit("Set INDEXNOW_KEY to the value of the published verification file.")
key_location = f"https://{host}/{key}.txt"
with urlopen(key_location, timeout=15) as response:
    if response.read(1024).decode().strip() != key:
        raise SystemExit("The live IndexNow verification file does not match INDEXNOW_KEY.")

root = Path(__file__).resolve().parent.parent
sitemap = ElementTree.parse(root / "dist" / "sitemap.xml")
urls = [element.text for element in sitemap.findall(".//{*}loc")]
if not urls or any(urlparse(url).netloc != host for url in urls):
    raise SystemExit("Expected only Maia canonical URLs in the sitemap.")
with urlopen(f"https://{host}/sitemap.xml", timeout=15) as response:
    live_sitemap = ElementTree.fromstring(response.read())
if [element.text for element in live_sitemap.findall(".//{*}loc")] != urls:
    raise SystemExit("Publish the current sitemap before notifying IndexNow.")

payload = json.dumps({"host": host, "key": key, "keyLocation": key_location, "urlList": urls})
request = Request("https://api.indexnow.org/indexnow", data=payload.encode(),
                  headers={"Content-Type": "application/json; charset=utf-8"}, method="POST")
with urlopen(request, timeout=15) as response:
    print(f"IndexNow accepted {len(urls)} URLs (HTTP {response.status}).")
