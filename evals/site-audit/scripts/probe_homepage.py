#!/usr/bin/env python3
"""Polite single-GET homepage probe for candidate official sites.
Public pages only. One request at a time. Delay between hosts.
"""
from __future__ import annotations

import json
import re
import time
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

import urllib.request
import urllib.error
import ssl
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
    # well-known brands
    "https://www.huawei.com/cn/",
    "https://www.byd.com/cn",
    "https://www.catl.com/",
    "https://www.lenovo.com.cn/",
    "https://www.sany.com.cn/",
    "https://www.midea.com/cn",
    "https://www.hikvision.com/cn/",
    "https://www.dji.com/cn",
    "https://www.haier.com/cn/",
    "https://www.mi.com/",
    # software / enterprise services / mid-market
    "https://www.yonyou.com/",
    "https://www.kingdee.com/",
    "https://www.beisen.com/",
    "https://www.fxiaoke.com/",
    "https://www.zwsoft.cn/",
    "https://www.seeyon.com/",
    "https://www.inovance.com/",
    "https://www.glodon.com/",
    "https://www.xiaoshouyi.com/",
    "https://www.qiyuesuo.com/",
    "https://www.esign.cn/",
    "https://www.weaver.com.cn/",
    "https://www.estun.com/",
    "https://www.goodwe.com.cn/",
    "https://www.fuyaogroup.com/",
    "https://www.mindray.com/cn/",
    "https://www.sangfor.com.cn/",
    "https://www.chint.com/",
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
VUE_RE = re.compile(r"vue(?:\.runtime)?(?:\.esm)?(?:\.min)?\.js|@vue/|/vue@", re.I)
REACT_RE = re.compile(r"react(?:-dom)?(?:\.production)?(?:\.min)?\.js|/react@", re.I)
SPA_HINTS = [
    ("vite", re.compile(r"/@vite/|vite@|vitejs", re.I)),
    ("webpack", re.compile(r"webpack", re.I)),
    ("umi", re.compile(r"/umi(\.|@)|umi\.js", re.I)),
    ("nuxt", re.compile(r"__nuxt|nuxt\.js|/_nuxt/", re.I)),
    ("next", re.compile(r"_next/static|__NEXT_DATA__", re.I)),
    ("next_data", re.compile(r"__NEXT_DATA__", re.I)),
    ("react", REACT_RE),
    ("vue", VUE_RE),
    ("angular", re.compile(r"ng-version|angular(?:\.min)?\.js", re.I)),
    ("loading", re.compile(r"(加载中|请稍候|loading\.{0,3}|正在加载)", re.I)),
]


def now_iso():
    return datetime.now(TZ).isoformat(timespec="seconds")


def visible_text(html: str) -> str:
    s = SCRIPT_STYLE_RE.sub(" ", html)
    s = TAG_RE.sub(" ", s)
    s = htmlmod.unescape(s)
    s = WS_RE.sub(" ", s).strip()
    return s


def fetch(url: str):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
            "Accept-Encoding": "identity",
        },
        method="GET",
    )
    ctx = ssl.create_default_context()
    started = now_iso()
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT, context=ctx) as resp:
            body = resp.read()
            headers = {k.lower(): v for k, v in resp.headers.items()}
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
    encoding = "utf-8"
    if body:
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

    spa = []
    for name, cre in SPA_HINTS:
        if html and cre.search(html):
            spa.append(name)
    app_ids = list(dict.fromkeys(m.group(1) for m in APP_RE.finditer(html or "")))

    empty_mounts = []
    for mid in app_ids:
        mm = re.search(rf'<div[^>]*id=["\']{re.escape(mid)}["\'][^>]*>(.*?)</div>', html or "", re.I | re.S)
        if mm:
            inner = visible_text(mm.group(1))
            empty_mounts.append({"id": mid, "inner_text_len": len(inner), "inner_text_preview": inner[:80]})

    slug = urlparse(url).netloc.replace(":", "_")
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
        "x_cache": (result.get("headers") or {}).get("x-cache") or (result.get("headers") or {}).get("cf-cache-status"),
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
            f"text={rec['visible_text_chars']} spa={rec['spa_hints']} mounts={rec['mount_ids']} "
            f"icp={rec['icp']} err={rec['error']}",
            flush=True,
        )
    out = OUT / "homepage_probe.json"
    out.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()
