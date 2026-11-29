# geo-optimizer-skill 在本环境未能完成站点审计

日期：2026-11-29（Asia/Shanghai）  
工具：`uvx --from geo-optimizer-skill geo`（`geo-optimizer, version 4.31.0`）  
命令形态：`uvx --from geo-optimizer-skill geo audit --url URL --format json --no-plugins --output FILE.json`

## 结论

CLI 可以非交互安装并执行 `--help` / `--version`，也对每一个样本 URL 发出了审计命令。但**每一次审计都在发起抓取之前退出**（exit code 1），标准错误均为：

```
❌ Unsafe URL: URL points to a non-public address. Please use a public URL (e.g., https://example.com).
```

因此本夹具**没有**这些站点的 geo-optimizer 审计分数、分类检查或建议列表。不得把「未跑成」写成「工具漏检」或「工具通过」。各站点目录里的 `command.txt`、`stderr.txt` 是原始记录。

## 原因（已核对，不是站点本身不可达）

本执行环境的 DNS 把上述公网官网解析到 `198.18.0.1`（见同目录 `environment-dns.txt`）。`198.18.0.0/15` 是 RFC 2544 基准测试网段，也常见于「fake-IP」出站代理。同一环境里，`npx … geo-audit` 与本夹具的 urllib 抓取仍然能访问这些官网并拿到 HTTP 200，说明站点是通的。

geo-optimizer-skill 在请求前会做反 SSRF 校验：`resolve_and_validate_url()` 将解析到的 IP 对照锁定网段，其中明确包含 `198.18.0.0/15`（`geo_optimizer/utils/validators.py` 注释为 benchmark testing RFC 2544）。校验拒绝后不会去抓页面。这是工具的安全设计，不是样本 URL 写错。

本夹具没有通过改 DNS、关校验、打补丁或改走未说明的代理开关来绕过该保护。若要在其他机器上补跑，需使用会把这些域名解析到公网地址的普通 DNS，并保存新的原始输出。也可在有公网 DNS 的环境使用同一 CLI；托管网页版 https://geoready.dev 不在本次 CLI 基线之内。

## 与「可复用部分」的关系

未能拿到本样本上的分数，并不妨碍在重写时复用该项目已经写好的输出合同（`--format json` 的 `schema_version`、SARIF 2.1.0、JUnit、GitHub annotations）、CI 门槛和部分技术检查实现。只是本次对比表里，该工具一列只能记「本环境未实际审计」。
