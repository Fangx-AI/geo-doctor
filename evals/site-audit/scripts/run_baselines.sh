#!/usr/bin/env bash
set -u
ROOT="/workspace/geo-doctor-eval-fixture"
LOG="$ROOT/baselines/run.log"
AUD="$ROOT/baselines/geo-audit"
OPT="$ROOT/baselines/geo-optimizer-skill"
TZ="Asia/Shanghai"
export TZ
ts() { date +"%Y-%m-%dT%H:%M:%S%z"; }
echo "===== baseline run start $(ts) =====" | tee -a "$LOG"

# version snapshots
{
  echo "time=$(ts)"
  echo "=== geo-audit --version ==="
  npx -y -p github:Fangx-AI/geo-doctor geo-audit --version
  echo "=== geo-optimizer --version ==="
  uvx --from geo-optimizer-skill geo --version
} > "$ROOT/baselines/versions.txt" 2>&1

run_one() {
  local id="$1" url="$2" phrase="$3"
  local adir="$AUD/$id" odir="$OPT/$id"
  mkdir -p "$adir" "$odir"
  echo "[$(ts)] START $id $url" | tee -a "$LOG"

  # --- geo-audit ---
  local cmd_audit=(npx -y -p github:Fangx-AI/geo-doctor geo-audit --lang zh --json --report "$adir/report.md" --phrase "$phrase" "$url")
  printf '%s\n' "[$(ts)] CMD: ${cmd_audit[*]}" > "$adir/command.txt"
  echo "phrase=$phrase" >> "$adir/command.txt"
  echo "started_at=$(ts)" >> "$adir/command.txt"
  set +e
  "${cmd_audit[@]}" > "$adir/stdout.json" 2> "$adir/stderr.txt"
  local ac=$?
  set -e
  echo "exit_code=$ac" >> "$adir/command.txt"
  echo "ended_at=$(ts)" >> "$adir/command.txt"
  echo "[$(ts)] geo-audit $id exit=$ac" | tee -a "$LOG"
  sleep 8

  # --- geo-optimizer-skill ---
  local cmd_opt=(uvx --from geo-optimizer-skill geo audit --url "$url" --format json --no-plugins --output "$odir/audit.json")
  printf '%s\n' "[$(ts)] CMD: ${cmd_opt[*]}" > "$odir/command.txt"
  echo "started_at=$(ts)" >> "$odir/command.txt"
  set +e
  "${cmd_opt[@]}" > "$odir/stdout.txt" 2> "$odir/stderr.txt"
  local oc=$?
  set -e
  echo "exit_code=$oc" >> "$odir/command.txt"
  echo "ended_at=$(ts)" >> "$odir/command.txt"
  echo "[$(ts)] geo-optimizer $id exit=$oc" | tee -a "$LOG"

  sleep 20
}

run_one 'lenovo' 'https://www.lenovo.com.cn/' '联想'
run_one 'huawei' 'https://www.huawei.com/cn/' '华为技术有限公司'
run_one 'byd' 'https://www.byd.com/cn' '比亚迪'
run_one 'catl' 'https://www.catl.com/' '宁德时代新能源科技股份有限公司'
run_one 'dji' 'https://www.dji.com/cn' '大疆创新'
run_one 'yonyou' 'https://www.yonyou.com/' '用友网络科技股份有限公司'
run_one 'inovance' 'https://www.inovance.com/' '汇川技术'
run_one 'jushuitan' 'https://www.jushuitan.com/' '聚水潭'
run_one 'yingdao' 'https://www.yingdao.com/' '杭州分叉智能科技有限公司'
run_one 'chanjet' 'https://www.chanjet.com/' '畅捷通信息技术股份有限公司'
run_one 'xiaomi' 'https://www.mi.com/' '小米'
run_one 'hikvision' 'https://www.hikvision.com/cn/' '海康威视'
run_one 'lenovo-introduction' 'http://appserver.lenovo.com.cn/About/Introduction.html' '联想'

echo "===== baseline run end $(ts) =====" | tee -a "$LOG"
