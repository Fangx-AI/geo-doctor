#!/usr/bin/env python3
"""Polite fetch of robots.txt and a few public inner pages linked from already-saved homepages."""
from __future__ import annotations

import gzip
import json
import re
import ssl
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo
import html as htmlmod

TZ = ZoneInfo("Asia/Shanghai")
UA = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 "
    "GeoDoctorEvalFixture/1.0"
)
DELAY_SEC = 5.0
TIMEOUT = 25
OUT = Path("/workspace/geo-doctor-eval-fixture/evidence/pages")
OUT.mkdir(parents=True, exist_ok=True)

# robots for all 12 + inner pages discovered in raw homepage HTML only (no guessed paths)
URLS = [
    # robots
    "https://www.lenovo.com.cn/robots.txt",
    "https://www.huawei.com/robots.txt",
    "https://www.byd.com/robots.txt",
    "https://www.catl.com/robots.txt",
    "https://www.dji.com/robots.txt",
    "https://www.yonyou.com/robots.txt",
    "https://www.inovance.com/robots.txt",
    "https://www.jushuitan.com/robots.txt",
    "https://www.yingdao.com/robots.txt",
    "https://www.chanjet.com/robots.txt",
    "https://www.mi.com/robots.txt",
    "https://www.hikvision.com/robots.txt",
    # about / contact / legal linked from raw homepage HTML
    "https://www.huawei.com/cn/corporate-information",
    "https://www.huawei.com/cn/contact-us",
    "https://www.byd.com/cn/contact-us",
    "https://www.catl.com/about/profile/",
    "https://www.catl.com/contactus/",
    "http://appserver.lenovo.com.cn/About/Introduction.html",
    "https://brand.lenovo.com.cn/about/indroduction.html",
    "https://www.dji.com/cn/company",
    "https://www.dji.com/cn/contact",
    "https://www.yonyou.com/about/company.html",
    "https://www.mi.com/about",
    "https://www.chanjet.com/about/",
    "https://www.yingdao.com/about_us/",
    "https://www.yingdao.com/contactus/",
    # re-fetch inovance homepage with gzip correctly for clean evidence
    "https://www.inovance.com/",
]

SCRIPT_STYLE_RE = re.compile(r"<(script|style|noscript)[^>]*>.*?</\1>", re.I | re.S)
TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")
TITLE_RE = re.compile(r"<title[^>]*>(.*?)</title>", re.I | re.S)
ICP_RE = re.compile(r"([京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼]ICP(备|证)\d+[号A-Za-z0-9\-]*)")
COMPANY_RE = re.compile(r"([\u4e00-\u9fff]{2,40}(股份有限公司|有限责任公司|有限公司))")
CANON_RE = re.compile(r'<link[^>]+rel=["\']canonical["\'][^>]*>', re.I)
ROBOTS_META_RE = re.compile(r'<meta[^>]+name=["\']robots["\'][^>]*>', re.I)
NOINDEX_RE = re.compile(r"noindex", re.I)
CREDIT_RE = re.compile(r"统一社会信用代码[：:，,\s]*([0-9A-HJ-NPQRTUWXY]{18})")
APP_RE = re.compile(r'id=["\'](app|root|__nuxt|__next)["\']', re.I)
CHALLENGE_RE = re.compile(r"EOJsChallengeSDK|EO-Bot-Js-Token|solveChallenge|gcaptcha|js_challenge", re.I)


def now_iso():
    return datetime.now(TZ).isoformat(timespec="seconds")


def visible_text(html: str) -> str:
    s = SCRIPT_STYLE_RE.sub(" ", html)
    s = TAG_RE.sub(" ", s)
    s = htmlmod.unescape(s)
    return WS_RE.sub(" ", s).strip()


def slug_for(url: str) -> str:
    u = urlparse(url)
    path = (u.path or "/").strip("/").replace("/", "_") or "root"
    if u.query:
        path += "_" + re.sub(r"[^A-Za-z0-9._-]", "_", u.query)[:40]
    host = u.netloc.replace(":", "_")
    return f"{host}__{path}"


def fetch(url: str):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "text/html,application/xhtml+xml,text/plain,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
            "Accept-Encoding": "gzip, deflate, identity",
        },
        method="GET",
    )
    ctx = ssl.create_default_context()
    started = now_iso()
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT, context=ctx) as resp:
            body = resp.read()
            headers = {k.lower(): v for k, v in resp.headers.items()}
            enc = (headers.get("content-encoding") or "").lower()
            if "gzip" in enc or body[:2] == b"\x1f\x8b":
                try:
                    body = gzip.decompress(body)
                except Exception:
                    pass
            return {
                "ok": True,
                "started_at": started,
                "ended_at": now_iso(),
                "status": getattr(resp, "status", None) or resp.getcode(),
                "final_url": resp.geturl(),
                "headers": headers,
                "body": body,
                "error": None,
            }
    except urllib.error.HTTPError as e:
        body = e.read() if e.fp else b""
        headers = {k.lower(): v for k, v in (e.headers.items() if e.headers else [])}
        enc = (headers.get("content-encoding") or "").lower()
        if body and ("gzip" in enc or body[:2] == b"\x1f\x8b"):
            try:
                body = gzip.decompress(body)
            except Exception:
                pass
        return {
            "ok": False,
            "started_at": started,
            "ended_at": now_iso(),
            "status": e.code,
            "final_url": e.geturl() if hasattr(e, "geturl") else url,
            "headers": headers,
            "body": body,
            "error": f"HTTPError {e.code} {e.reason}",
        }
    except Exception as e:
        return {
            "ok": False,
            "started_at": started,
            "ended_at": now_iso(),
            "status": None,
            "final_url": url,
            "headers": {},
            "body": b"",
            "error": f"{type(e).__name__}: {e}",
        }


def analyze(url: str, result: dict) -> dict:
    body = result.get("body") or b""
    ctype = (result.get("headers") or {}).get("content-type", "")
    html = ""
    if body:
        encoding = "utf-8"
        m = re.search(r"charset=([^\s;]+)", ctype, re.I)
        if m:
            encoding = m.group(1).strip().strip('"')
        else:
            peek = body[:2000].decode("utf-8", errors="ignore")
            m2 = re.search(r"charset=['\"]?([a-zA-Z0-9_\-]+)", peek, re.I)
            if m2:
                encoding = m2.group(1)
        try:
            html = body.decode(encoding, errors="replace")
        except LookupError:
            html = body.decode("utf-8", errors="replace")

    text = visible_text(html) if html else ""
    title_m = TITLE_RE.search(html) if html else None
    title = WS_RE.sub(" ", htmlmod.unescape(title_m.group(1))).strip() if title_m else ""
    slug = slug_for(result.get("final_url") or url)
    raw_path = OUT / f"{slug}.raw"
    if body:
        raw_path.write_bytes(body if len(body) < 2_000_000 else body[:2_000_000])

    # robots.txt special: keep full text in record if short
    is_robots = url.rstrip("/").endswith("robots.txt") or (result.get("final_url") or "").endswith("robots.txt")

    rec = {
        "requested_url": url,
        "started_at": result["started_at"],
        "ended_at": result["ended_at"],
        "timezone": "Asia/Shanghai",
        "user_agent": UA,
        "ok": result["ok"],
        "error": result["error"],
        "status": result["status"],
        "final_url": result["final_url"],
        "content_type": ctype,
        "body_bytes": len(body),
        "raw_saved": str(raw_path) if body else None,
        "title": title,
        "canonical_tag": (CANON_RE.search(html).group(0)[:300] if html and CANON_RE.search(html) else None),
        "robots_meta": (ROBOTS_META_RE.search(html).group(0)[:300] if html and ROBOTS_META_RE.search(html) else None),
        "has_noindex": bool(html and NOINDEX_RE.search(html)),
        "visible_text_chars": len(text),
        "visible_text_preview": text[:500],
        "icp": list(dict.fromkeys(m[0] for m in ICP_RE.finditer(html or "")))[:8],
        "legal_name_candidates": list(dict.fromkeys(COMPANY_RE.findall(html or "")))[:12],
        "credit_code_labeled": [m.group(0)[:80] for m in CREDIT_RE.finditer(html or "")][:5],
        "mount_ids": list(dict.fromkeys(m.group(1) for m in APP_RE.finditer(html or ""))),
        "js_challenge": bool(html and CHALLENGE_RE.search(html)),
        "is_robots": is_robots,
        "robots_text": html[:8000] if is_robots and html else None,
        "server": (result.get("headers") or {}).get("server"),
        "x_robots_tag": (result.get("headers") or {}).get("x-robots-tag"),
    }
    return rec


def main():
    results = []
    for i, url in enumerate(URLS):
        if i:
            time.sleep(DELAY_SEC)
        print(f"[{now_iso()}] GET {url}", flush=True)
        raw = fetch(url)
        rec = analyze(url, raw)
        results.append(rec)
        print(
            f"  status={rec['status']} final={rec['final_url']} bytes={rec['body_bytes']} "
            f"text={rec['visible_text_chars']} icp={rec['icp']} credit={rec['credit_code_labeled']} "
            f"co={rec['legal_name_candidates'][:3]} challenge={rec['js_challenge']} err={rec['error']}",
            flush=True,
        )
        if rec.get("robots_text"):
            print("  ROBOTS PREVIEW:\n" + rec["robots_text"][:600].replace("\n", "\n  "), flush=True)
    out = OUT / "inner_pages.json"
    out.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()
