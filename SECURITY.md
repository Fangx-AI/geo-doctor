# 安全说明 · Security Policy

## 报告漏洞 · Reporting a vulnerability

请不要在公开 issue 里报告安全问题。到仓库的 [Security → Report a vulnerability](https://github.com/Fangx-AI/geo-doctor/security/advisories/new) 私下提交，写清楚受影响的命令、版本和复现步骤。我们会尽快确认，修好后在发布说明里致谢（如果你愿意）。

Please do not open public issues for security problems. Report privately via [Security → Report a vulnerability](https://github.com/Fangx-AI/geo-doctor/security/advisories/new) with the affected command, version and steps to reproduce.

## 支持的版本 · Supported versions

只维护最新发布版本（见 [Releases](https://github.com/Fangx-AI/geo-doctor/releases)）。Only the latest release is supported.

## 密钥和密码 · Credentials

- 当前命令只请求你给出的公开页面、robots.txt 和 sitemap。它不读取 API 密钥，也不该把密钥写进报告。
- 不要把密钥提交到仓库或贴进 issue。
- 发现工具把密钥写到了磁盘或输出里，请按上面的方式私下报告。

The current command only fetches the public pages, robots.txt, and sitemap you name. It does not read API keys. If you find a case where a secret leaks to disk or output, report it privately.
