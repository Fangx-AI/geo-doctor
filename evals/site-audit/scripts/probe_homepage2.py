#!/usr/bin/env python3
"""Second-pass polite homepage probe with gzip support."""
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
DELAY_SEC = 4.0
TIMEOUT = 25
OUT = Path("/workspace/geo-doctor-eval-fixture/evidence/probes")
OUT.mkdir(parents=True, exist_ok=True)

CANDIDATES = [
    "https://www.kingdee.com/cn",
    "http://www.farwaytec.com/",
    "https://www.farwaytec.com/",
    "https://www.chanjet.com/",
    "https://www.fanruan.com/",
    "https://www.sensorsdata.cn/",
    "https://www.jiandaoyun.com/",
    "https://www.hanslaser.com/",
    "https://www.dahuatech.com/",
    "https://www.jushuitan.com/",
    "https://www.yingdao.com/",
    "https://www.supcon.com/",
    "https://www.mingdao.com/",
    "https://www.leadshine.com/",
    "https://www.siasun.com/",
    "https://www.dobot.cn/",
    "https://www.jaka.com/",
    "https://www.unitree.com/",
    "https://www.midea.com.cn/",
    "https://www.zwsoft.com/",
]

SCRIPT_STYLE_RE = re.compile(r"<(script|style|noscript)[^>]*>.*?</\1>", re.I | re.S)
TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")
TITLE_RE = re.compile(r"<title[^>]*>(.*?)</title>", re.I | re.S)
ICP_RE = re.compile(r"([京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼]ICP(备|证)\d+[号A-Za-z0-9\-]*)")
COMPANY_RE = re.compile(r"([\u4e00-\u9fff]{2,30}(股份有限公司|有限责任公司|有限公司))")
CANON_RE = re.compile(r'<link[^>]+rel=["\']canonical["\'][^>]*>', re.I)
ROBOTS_META_RE = re.compile(r'<meta[^>]+name=["\']robots["\'][^>]*>', re.I)
LANG_RE = re.compile(r"<html[^>]*\blang=['\"]([^'\"]+)['\"]", re.I)
H1_RE = re.compile(r"<h1[^>]*>(.*?)</h1>", re.I | re.S)
DESC_RE = re.compile(r'<meta[^>]+name=["\']description["\'][^>]*>', re.I)
APP_RE = re.compile(r'id=["\'](app|root|__nuxt|__next|__nuxt_page|qiankun|micro-app)["\']', re.I)
SPA_HINTS = [
    ("vite", re.compile(r"/@vite/|vite@|vitejs", re.I)),
    ("webpack", re.compile(r"webpack", re.I)),
    ("umi", re.compile(r"/umi(\.|@)|umi\.js", re.I)),
    ("nuxt", re.compile(r"__nuxt|/_nuxt/", re.I)),
    ("next", re.compile(r"_next/static|__NEXT_DATA__", re.I)),
    ("react", re.compile(r"react(?:-dom)?(?:\.production)?(?:\.min)?\.js|/react@", re.I)),
    ("vue", re.compile(r"vue(?:\.runtime)?(?:\.esm)?(?:\.min)?\.js|@vue/|/vue@", re.I)),
    ("angular", re.compile(r"ng-version|angular(?:\.min)?\.js", re.I)),
    ("loading", re.compile(r"(加载中|请稍候|正在加载)", re.I)),
    ("js_challenge", re.compile(r"EOJsChallengeSDK|EO-Bot-Js-Token|solveChallenge|gcaptcha", re.I)),
]


def now_iso():
    return datetime.now(TZ).isoformat(timespec="seconds")


def visible_text(html: str) -> str:
    s = SCRIPT_STYLE_RE.sub(" ", html)
    s = TAG_RE.sub(" ", s)
    s = htmlmod.unescape(s)
    s = WS_RE.sub(" ", s).strip()
    return s


def decode_body(body: bytes, ctype: str) -> tuple[bytes, str]:
    if body[:2] == b"\x1f\x8b":
        return gzip.decompress(body), "gzip-magic"
    encoding = "utf-8"
    m = re.search(r"charset=([^\s;]+)", ctype or "", re.I)
    if m:
        encoding = m.group(1).strip().strip('"')
    else:
        peek = body[:2000].decode("utf-8", errors="ignore")
        m2 = re.search(r"charset=['\"]?([a-zA-Z0-9_\-]+)", peek, re.I)
        if m2:
            encoding = m2.group(1)
    try:
        return body, body.decode(encoding, errors="replace") and encoding
    except Exception:
        return body, "utf-8"


def fetch(url: str):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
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
    h1s = [WS_RE.sub(" ", htmlmod.unescape(TAG_RE.sub("", m.group(1)))).strip() for m in H1_RE.finditer(html)] if html else []
    icps = list(dict.fromkeys(m[0] for m in ICP_RE.finditer(html or "")))
    companies = list(dict.fromkeys(COMPANY_RE.findall(html or "")))
    credit_hits = []
    for m in re.finditer(r"统一社会信用代码[：:，,\s]*([0-9A-HJ-NPQRTUWXY]{18})", html or ""):
        credit_hits.append(m.group(0)[:80])

    spa = [name for name, cre in SPA_HINTS if html and cre.search(html)]
    app_ids = list(dict.fromkeys(m.group(1) for m in APP_RE.finditer(html or "")))
    empty_mounts = []
    for mid in app_ids:
        mm = re.search(rf'<(?:div|main|app)[^>]*id=["\']{re.escape(mid)}["\'][^>]*>(.*?)</(?:div|main|app)>', html or "", re.I | re.S)
        if mm:
            inner = visible_text(mm.group(1))
            empty_mounts.append({"id": mid, "inner_text_len": len(inner), "inner_text_preview": inner[:80], "raw_inner_preview": mm.group(1)[:120]})
        else:
            # self-closing or immediately closed
            mm2 = re.search(rf'<(?:div|main)[^>]*id=["\']{re.escape(mid)}["\'][^>]*/?>', html or "", re.I)
            empty_mounts.append({"id": mid, "inner_text_len": 0, "tag": mm2.group(0)[:200] if mm2 else None})

    host = urlparse(result.get("final_url") or url).netloc.replace(":", "_")
    slug = host + ("__" + urlparse(url).path.strip("/").replace("/", "_") if urlparse(url).path.strip("/") else "")
    html_path = OUT / f"{slug}.html"
    if html:
        html_path.write_bytes(body if len(body) < 2_000_000 else body[:2_000_000])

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
        "html_saved": str(html_path) if html else None,
        "title": title,
        "html_lang": (LANG_RE.search(html).group(1) if html and LANG_RE.search(html) else None),
        "h1": h1s[:8],
        "has_meta_description": bool(DESC_RE.search(html or "")),
        "canonical_tag": (CANON_RE.search(html).group(0)[:300] if html and CANON_RE.search(html) else None),
        "robots_meta": (ROBOTS_META_RE.search(html).group(0)[:300] if html and ROBOTS_META_RE.search(html) else None),
        "visible_text_chars": len(text),
        "visible_text_preview": text[:400],
        "icp": icps[:8],
        "legal_name_candidates": companies[:12],
        "credit_code_labeled": credit_hits[:5],
        "spa_hints": spa,
        "mount_ids": app_ids,
        "empty_mounts": empty_mounts,
        "server": (result.get("headers") or {}).get("server"),
        "redirected": (result.get("final_url") or "") != url,
    }
    return rec


def main():
    results = []
    for i, url in enumerate(CANDIDATES):
        if i:
            time.sleep(DELAY_SEC)
        print(f"[{now_iso()}] GET {url}", flush=True)
        raw = fetch(url)
        rec = analyze(url, raw)
        results.append(rec)
        print(
            f"  status={rec['status']} final={rec['final_url']} bytes={rec['body_bytes']} "
            f"text={rec['visible_text_chars']} spa={rec['spa_hints']} mounts={rec['mount_ids']} empty={rec['empty_mounts']} "
            f"icp={rec['icp']} title={rec['title'][:40]!r} err={rec['error']}",
            flush=True,
        )
    out = OUT / "homepage_probe2.json"
    out.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()
