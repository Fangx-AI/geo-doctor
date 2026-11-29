#!/usr/bin/env python3
import subprocess
import time
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Asia/Shanghai")
ROOT = Path("/workspace/geo-doctor-eval-fixture")
AUD = ROOT / "baselines/geo-audit"
OPT = ROOT / "baselines/geo-optimizer-skill"
LOG = ROOT / "baselines/run.log"
BIN = Path("/home/box/.npm/_npx/87f719e678d97f05/node_modules/geo-doctor/cli/geo-audit.mjs")

SITES = [
    ("byd", "https://www.byd.com/cn", "比亚迪"),
    ("catl", "https://www.catl.com/", "宁德时代新能源科技股份有限公司"),
    ("dji", "https://www.dji.com/cn", "大疆创新"),
    ("yonyou", "https://www.yonyou.com/", "用友网络科技股份有限公司"),
    ("inovance", "https://www.inovance.com/", "汇川技术"),
    ("jushuitan", "https://www.jushuitan.com/", "聚水潭"),
    ("yingdao", "https://www.yingdao.com/", "杭州分叉智能科技有限公司"),
    ("chanjet", "https://www.chanjet.com/", "畅捷通信息技术股份有限公司"),
    ("xiaomi", "https://www.mi.com/", "小米"),
    ("hikvision", "https://www.hikvision.com/cn/", "海康威视"),
    ("lenovo-introduction", "http://appserver.lenovo.com.cn/About/Introduction.html", "联想"),
]


def ts() -> str:
    return datetime.now(TZ).strftime("%Y-%m-%dT%H:%M:%S%z")


def log(msg: str) -> None:
    line = f"[{ts()}] {msg}"
    print(line, flush=True)
    with LOG.open("a", encoding="utf-8") as fh:
        fh.write(line + "\n")


def write_cmd(path: Path, lines: list[str]) -> None:
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    log("===== remaining baseline run start =====")
    ver = subprocess.run(["node", str(BIN), "--version"], capture_output=True, text=True)
    log(f"geo-audit bin={BIN} version={(ver.stdout or ver.stderr).strip()}")
    for sid, url, phrase in SITES:
        adir = AUD / sid
        odir = OPT / sid
        adir.mkdir(parents=True, exist_ok=True)
        odir.mkdir(parents=True, exist_ok=True)
        log(f"START {sid} {url}")

        cmd_audit = [
            "node",
            str(BIN),
            "--lang",
            "zh",
            "--json",
            "--report",
            str(adir / "report.md"),
            "--phrase",
            phrase,
            url,
        ]
        started = ts()
        with (adir / "stdout.json").open("w") as out, (adir / "stderr.txt").open("w") as err:
            result = subprocess.run(cmd_audit, stdout=out, stderr=err)
        ended = ts()
        write_cmd(
            adir / "command.txt",
            [
                "CMD: " + " ".join(cmd_audit),
                f"phrase={phrase}",
                f"cli=cached npx package geo-doctor 1.8.0 at {BIN}",
                "note=Same published CLI as npx -y -p github:Fangx-AI/geo-doctor geo-audit; invoked from the local npx cache after a later npx git clone hung.",
                f"started_at={started}",
                f"exit_code={result.returncode}",
                f"ended_at={ended}",
            ],
        )
        log(f"geo-audit {sid} exit={result.returncode}")
        time.sleep(8)

        out_json = odir / "audit.json"
        cmd_opt = [
            "uvx",
            "--from",
            "geo-optimizer-skill",
            "geo",
            "audit",
            "--url",
            url,
            "--format",
            "json",
            "--no-plugins",
            "--output",
            str(out_json),
        ]
        started = ts()
        with (odir / "stdout.txt").open("w") as out, (odir / "stderr.txt").open("w") as err:
            result2 = subprocess.run(cmd_opt, stdout=out, stderr=err)
        ended = ts()
        write_cmd(
            odir / "command.txt",
            [
                "CMD: " + " ".join(cmd_opt),
                f"started_at={started}",
                f"exit_code={result2.returncode}",
                f"ended_at={ended}",
            ],
        )
        log(f"geo-optimizer {sid} exit={result2.returncode}")
        time.sleep(15)
    log("===== remaining baseline run end =====")


if __name__ == "__main__":
    main()
