from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree

root = Path(__file__).resolve().parent.parent
dist = root / "dist"
site_url = "https://maia.gavakatasoftware.com"
sitemap_namespace = "http://www.sitemaps.org/schemas/sitemap/0.9"


class CanonicalPage(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.canonical = None
        self.modified = None
        self.feed(source)

    def handle_starttag(self, tag, attributes):
        values = dict(attributes)
        if tag == "link" and values.get("rel") == "canonical":
            self.canonical = values["href"]
        if tag == "meta" and values.get("name") == "last-modified":
            self.modified = date.fromisoformat(values["content"]).isoformat()


ElementTree.register_namespace("", sitemap_namespace)
sitemap = ElementTree.Element(f"{{{sitemap_namespace}}}urlset")
for source in sorted(dist.rglob("index.html")):
    relative = source.relative_to(dist)
    html = source.read_text(encoding="utf-8")
    page = CanonicalPage(html)
    route = "/".join(relative.parent.parts)
    expected_url = f"{site_url}/{route}/" if route else f"{site_url}/"
    if page.canonical != expected_url:
        raise ValueError(f"{relative} needs the canonical URL {expected_url}")
    entry = ElementTree.SubElement(sitemap, "url")
    ElementTree.SubElement(entry, "loc").text = page.canonical
    if page.modified:
        ElementTree.SubElement(entry, "lastmod").text = page.modified
    stylesheet = "../" * len(relative.parent.parts)
    html = html.replace(f'href="{stylesheet}style.css"', f'href="{stylesheet}dist/style.css"')
    if relative == Path("index.html"):
        html = html.replace('src="demo.js"', 'src="dist/demo.js"')
        for attribute in ("href", "src", "srcset"):
            html = html.replace(f'{attribute}="images/', f'{attribute}="dist/images/')
    target = root / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html, encoding="utf-8")

ElementTree.indent(sitemap)
xml = ElementTree.tostring(sitemap, encoding="utf-8", xml_declaration=True) + b"\n"
robots = f"User-agent: *\nAllow: /\nSitemap: {site_url}/sitemap.xml\n"
for target in (dist, root):
    (target / "sitemap.xml").write_bytes(xml)
    (target / "robots.txt").write_text(robots, encoding="utf-8")
(root / "llms.txt").write_bytes((dist / "llms.txt").read_bytes())
