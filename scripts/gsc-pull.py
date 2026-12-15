#!/usr/bin/env python3
"""Pull Search Console data for pourcanvas.com via the API.

Auth: gcloud auth application-default login --scopes=https://www.googleapis.com/auth/webmasters.readonly,https://www.googleapis.com/auth/cloud-platform
Usage: python3 scripts/gsc-pull.py [--inspect]
Writes CSVs to _data/gsc/<today>/api/.
"""
import csv, datetime as dt, json, os, subprocess, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET

SITE = "sc-domain:pourcanvas.com"
QUOTA_PROJECT = "gen-lang-client-0767192177"
START = "2026-03-01"
TODAY = dt.date.today()
END = (TODAY - dt.timedelta(days=1)).isoformat()
# Rank-tracker scraping, not people: 0 clicks, ~100% desktop, 90+ countries, flat impressions around the clock,
# no Keyword Planner volume (analysis 2026-11-16). Excluded from clean_daily.csv; never optimize for these.
BOT_QUERY_REGEX = r"^driveway design ideas 20\d\d$|^walkway renovation cost$|^online concrete driveway quote$"
OUT = os.path.join(os.path.dirname(__file__), "..", "_data", "gsc", TODAY.isoformat(), "api")

TOKEN = subprocess.check_output(["gcloud", "auth", "application-default", "print-access-token"], text=True).strip()


def call(url, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST", headers={
        "Authorization": f"Bearer {TOKEN}", "x-goog-user-project": QUOTA_PROJECT, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def query(dims, start=START, end=END, search_type="web", filters=None):
    url = f"https://www.googleapis.com/webmasters/v3/sites/{urllib.parse.quote(SITE, safe='')}/searchAnalytics/query"
    rows, offset = [], 0
    while True:
        body = {"startDate": start, "endDate": end, "dimensions": dims, "type": search_type,
                "rowLimit": 25000, "startRow": offset, "dataState": "all"}
        if filters:
            body["dimensionFilterGroups"] = [{"filters": filters}]
        batch = call(url, body).get("rows", [])
        rows += batch
        if len(batch) < 25000:
            return rows
        offset += 25000


def save(name, dims, rows):
    path = os.path.join(OUT, f"{name}.csv")
    with open(path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(dims + ["clicks", "impressions", "ctr", "position"])
        for r in rows:
            w.writerow(r["keys"] + [r["clicks"], r["impressions"], round(r["ctr"], 4), round(r.get("position", 0), 2)])
    print(f"{name}: {len(rows)} rows")


def clean_daily():
    """Daily human-proxy series: mobile/tablet impressions, desktop minus bot queries, bot impressions, clicks."""
    rows = {}
    for r in query(["date", "device"]):
        d = rows.setdefault(r["keys"][0], {"mobile": 0, "desktop": 0, "bot": 0, "web_clicks": 0, "image_clicks": 0})
        d["desktop" if r["keys"][1] == "DESKTOP" else "mobile"] += r["impressions"]
        d["web_clicks"] += r["clicks"]
    for r in query(["date"], filters=[{"dimension": "query", "operator": "includingRegex", "expression": BOT_QUERY_REGEX}]):
        rows.setdefault(r["keys"][0], {"mobile": 0, "desktop": 0, "bot": 0, "web_clicks": 0, "image_clicks": 0})["bot"] = r["impressions"]
    for r in query(["date"], search_type="image"):
        rows.setdefault(r["keys"][0], {"mobile": 0, "desktop": 0, "bot": 0, "web_clicks": 0, "image_clicks": 0})["image_clicks"] = r["clicks"]
    with open(os.path.join(OUT, "clean_daily.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["date", "mobile_tablet_impr", "desktop_impr_excl_bot", "bot_impr", "web_clicks", "image_clicks"])
        for k in sorted(rows):
            d = rows[k]
            w.writerow([k, d["mobile"], d["desktop"] - d["bot"], d["bot"], d["web_clicks"], d["image_clicks"]])
    print(f"clean_daily: {len(rows)} rows")


def inspect_urls():
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    index = ET.fromstring(urllib.request.urlopen("https://pourcanvas.com/sitemap.xml").read())
    urls = []
    for sm in [e.text for e in index.findall("./s:sitemap/s:loc", ns)]:
        urls += [e.text for e in ET.fromstring(urllib.request.urlopen(sm).read()).findall("./s:url/s:loc", ns)]
    path = os.path.join(OUT, "url_inspection.csv")
    with open(path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["url", "verdict", "coverageState", "indexingState", "lastCrawlTime", "googleCanonical", "userCanonical"])
        for u in urls:
            for attempt in range(3):
                try:
                    r = call("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
                             {"inspectionUrl": u, "siteUrl": SITE})["inspectionResult"]["indexStatusResult"]
                    break
                except Exception as e:
                    r = {"verdict": f"ERROR {e}"}
                    time.sleep(2)
            w.writerow([u, r.get("verdict"), r.get("coverageState"), r.get("indexingState"),
                        r.get("lastCrawlTime"), r.get("googleCanonical"), r.get("userCanonical")])
            f.flush()
    print(f"url_inspection: {len(urls)} urls")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    d28 = (TODAY - dt.timedelta(days=28)).isoformat()
    d56 = (TODAY - dt.timedelta(days=56)).isoformat()
    d29 = (TODAY - dt.timedelta(days=29)).isoformat()
    save("query_page_all", ["query", "page"], query(["query", "page"]))
    save("query_page_last28", ["query", "page"], query(["query", "page"], start=d28))
    save("query_page_prev28", ["query", "page"], query(["query", "page"], start=d56, end=d29))
    save("query_all", ["query"], query(["query"]))
    save("query_week", ["query", "date"], query(["query", "date"], start=d56))
    save("query_device", ["query", "device"], query(["query", "device"]))
    save("query_country", ["query", "country"], query(["query", "country"]))
    save("page_date", ["page", "date"], query(["page", "date"]))
    save("image_query_page", ["query", "page"], query(["query", "page"], search_type="image"))
    save("image_date", ["date"], query(["date"], search_type="image"))
    save("web_date", ["date"], query(["date"]))
    # Discover: page-level rows are anonymized at low volume (2026-12-03), so date is the reliable series.
    save("discover_date", ["date"], query(["date"], search_type="discover"))
    save("discover_page", ["page"], query(["page"], search_type="discover"))
    clean_daily()
    if "--inspect" in sys.argv:
        inspect_urls()
