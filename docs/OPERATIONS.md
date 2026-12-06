# 上线与运维方案（红娘站 · matchmaking pack）

> 状态：方案稿（2026-11-30）。适用于"一个商家一个独立站"的生产部署，以纽约红娘站为第一个落地对象。
> 价格均为大致数字，以各服务商官网为准。

## 0. 目标与角色

**目标**

| 指标 | 目标 |
|---|---|
| 可用性 | 月可用率 ≥ 99.5%（每月停机不超过约 3.6 小时） |
| RPO（最多丢多少数据） | 默认 ≤ 24 小时；启用 Litestream 后 ≤ 1 分钟 |
| RTO（多久恢复上线） | 同机恢复 ≤ 30 分钟；整机丢失换新机 ≤ 2 小时 |
| 迁移 | 任何时候都能在 2 小时内把整站搬到另一家服务商 |

**角色分工**

| 角色 | 是谁 | 能做什么 | 不能做什么 |
|---|---|---|---|
| 运维 / 建站方 | 你（Payload `admin`） | 服务器、域名、部署、备份、所有后台设置 | — |
| 店主 | 商家（Payload `editor`，即"店主"） | 只通过 `/admin` 管理资料、页面、文案、询盘 | 不碰服务器、不碰 `.env`、不能建用户 |
| 访客 | 公众 | 浏览公开页面、提交询盘 | 访问 `/admin` 以外的任何管理接口 |

原则：**店主永远不需要登录服务器**。服务器只有你一个人有钥匙。

## 1. 总体架构

```
访客 / 店主浏览器
        │  HTTPS
        ▼
┌──────────────────────────────────────────────┐
│ Cloudflare（免费版）                          │
│ DNS · CDN · WAF · DDoS 防护 · 限流 · Turnstile │
│ Cloudflare Access：/admin 前面再加一道邮箱验证  │
└──────────────────────┬───────────────────────┘
                       │ 只放行 Cloudflare 的 IP
┌──────────────────────▼───────────────────────┐
│ VPS（Hetzner 美国东部 Ashburn，Ubuntu 24.04）  │
│  主机防火墙：只开 80/443（仅 CF）+ 22（仅你）   │
│  ┌────────────┐   ┌────────────────────────┐ │
│  │ Caddy      │──▶│ app（odysseystoa 镜像） │ │
│  │ TLS + 安全头│   │ Next.js + Payload       │ │
│  └────────────┘   └──────┬─────────────────┘ │
│        卷：data（SQLite + 本地备份） / media   │
│  可选：Litestream 持续复制 SQLite → R2        │
└──────────────────────┬───────────────────────┘
                       ▼
        Cloudflare R2（加密备份，异地，开启版本/锁定）
```

为什么这样选：

- **VPS 而不是 Vercel 一类平台**：项目默认用 SQLite、图片存本地卷、定时备份在容器内跑，需要一台常驻、有硬盘的服务器。
- **机房选美国东部**：访客在纽约，延迟最低；也避免了中国大陆服务器的 ICP 备案。
- **Cloudflare 放在最前面**：免费拿到 CDN、DDoS 防护、WAF、限流和人机验证，服务器真实 IP 不暴露。
- **SQLite 起步**：单店流量完全够用，备份和迁移最简单。将来要多实例或流量很大，再用现成的导出/导入切到 Postgres。

## 2. 服务与费用

| 用途 | 服务 | 大致费用 |
|---|---|---|
| 域名 | Cloudflare Registrar（成本价，续费不涨） | `.com` 约 $10～11 / 年 |
| 服务器 | Hetzner Cloud 美国（2 vCPU / 4 GB 左右） | 约 €5～8 / 月 |
| 整机自动备份 | Hetzner Backups（服务器价格的 20%） | 约 €1～2 / 月 |
| CDN / WAF / Access / Turnstile | Cloudflare 免费版（Access 50 人以内免费） | $0 |
| 异地备份存储 | Cloudflare R2（10 GB 以内免费，无流出费） | 约 $0 |
| 发信（询盘通知） | Resend / Postmark / Amazon SES 任选 | 免费额度内 $0 |
| 存活监控 | UptimeRobot 或 Better Stack 免费版 | $0 |
| 备份心跳告警 | Healthchecks.io 免费版 | $0 |
| **合计** | | **约 $10 / 月 + 域名** |

一台 VPS 可以跑多个商家站（每站一个 compose 项目、一个子域名或独立域名），加站时几乎不增加成本。

## 3. 环境

| 环境 | 地址 | 用途 |
|---|---|---|
| 本地 | `localhost:3000`（compose 项目 `odysseystoa-match`） | 开发、调样式 |
| 预发（staging） | `staging.<域名>`，同一台 VPS 上的另一个 compose 项目 | 每次上线前先在这里跑一遍；放在 Cloudflare Access 后面，禁止搜索引擎收录 |
| 生产 | `<域名>` / `www.<域名>` | 对外 |

预发和生产**数据完全分开**，各自的 `PAYLOAD_SECRET`、备份口令、R2 前缀都不同。

## 4. 发布流程

**原则：服务器上不编译代码。** 4 GB 内存的小机编译 Next.js 很慢，还可能内存不足；而且"在服务器上 `git pull` 再构建"会让每台机器的产物不一致。

1. 本地改完 → 推到 GitHub → 开 PR → 合并到 `main`。
2. 打版本标签 `v0.x.y` → GitHub Actions 构建 Docker 镜像，推到 GitHub Container Registry（`ghcr.io/<账号>/odysseystoa:v0.x.y`），同时用 Trivy 扫描镜像漏洞。
3. 先部署预发：`deploy/deploy.sh <预发站点> v0.x.y`，你点一遍关键页面。
4. 再部署生产：`deploy/deploy.sh <生产站点> v0.x.y`。脚本会依次：
   1. 拉取新镜像；
   2. **先做一次加密备份**（配置了 R2 就同时上传）；
   3. 启动新版本，启动时自动跑数据库迁移；
   4. 等 `/api/health` 返回正常，失败就自动回滚到上一个镜像。
5. 手动回滚：`deploy/deploy.sh <站点> v0.x.(y-1)`。如果新版本的迁移改坏了数据，用第 4 步那份备份恢复（见第 7 节）。

上线时间建议放在纽约时间的工作日上午，避开晚上的访问高峰。

## 5. 安全方案

按"从外到内"分层，每一层都假设外面那层会被突破。

### 5.1 网络层（Cloudflare）

- DNS 全部走 Cloudflare 代理（橙色云朵），隐藏服务器真实 IP。
- SSL 模式设为 **Full (strict)**，服务器上用 Cloudflare Origin 证书或 Caddy 自动申请的证书。
- 打开 **Bot Fight Mode**、**Always Use HTTPS**、**HSTS**、最低 TLS 1.2。
- WAF 托管规则（免费版自带的那部分）全开。
- **限流规则**（免费版有 1 条，优先用在这里）：同一 IP 对 `/admin` 和 `/api/users/login` 每分钟超过 10 次请求就拦截 10 分钟。
- **Cloudflare Access** 保护 `/admin*` 和 `/api/users/*`：先用邮箱一次性验证码过 Cloudflare，才能看到 Payload 登录页。名单只放你和店主的邮箱。这相当于给后台加了第二道锁（Payload 本身没有两步验证）。

### 5.2 主机层（VPS）

- 只用 **SSH 密钥**登录；禁止 root 登录和密码登录；新建一个普通用户 `deploy`，放进 `docker` 组。
- 云防火墙（Hetzner Firewall）：
  - 80/443 只放行 [Cloudflare 的 IP 段](https://www.cloudflare.com/ips/)；
  - 22 只放行你家或办公室的 IP；IP 不固定的话，改用 Tailscale，然后彻底关掉公网 22 端口。
- 开启 `unattended-upgrades` 自动安装安全补丁；每月手动重启一次，让内核更新生效。
- Docker 日志限制大小（`max-size: 10m`、`max-file: 5`），防止日志写满硬盘。
- `.env` 权限设为 `600`，只有 `deploy` 能读；它不进 git，也不发到聊天工具里。

### 5.3 应用层（代码和配置）

已经有的：

- 容器以非 root 用户运行（Dockerfile 里的 `nextjs` 用户）。
- 询盘接口只走服务端动作，带蜜罐字段和"填写过快"检测；REST 接口不对公众开放。
- 角色分离：店主不能建用户、不能改角色。
- 备份强制加密（不设 `BACKUP_PASSPHRASE` 就不允许备份）。
- 18+ 门槛页，资料年龄低于 18 无法保存。

**上线前必须补的**（见第 10 节的任务清单）：

1. **缺少 `PAYLOAD_SECRET` 就拒绝启动**。现在会回退成 `dev-only-insecure-secret`，生产环境忘了设置就等于谁都能伪造登录令牌。
2. **安全响应头**：在 Caddy 里统一加上 `Strict-Transport-Security`、`X-Content-Type-Options: nosniff`、`X-Frame-Options: DENY`（或 CSP `frame-ancestors 'none'`）、`Referrer-Policy: strict-origin-when-cross-origin`、`Permissions-Policy`，以及一份 Content-Security-Policy。
3. **登录防爆破**：在 `Users` 集合里显式配置 `maxLoginAttempts` 和 `lockTime`（Payload 有默认值，但要写明，避免升级时悄悄变了）。
4. **询盘表单加 Cloudflare Turnstile**（免费、无感的人机验证），再加一层按 IP 的限流。
5. **上传限制**：限制单个文件大小（比如 10 MB），**去掉照片的 EXIF 信息**。手机拍的照片常带 GPS 坐标，在红娘站上可能泄露当事人的住址。目前 Payload 会保留原图，需要在上传时处理掉原图里的元数据。
6. **健康检查接口** `/api/health`：检查数据库能读，返回 200，供监控和部署脚本使用。
7. **依赖更新**：开启 Dependabot，每周合并安全更新；CI 里跑 `pnpm audit` 和镜像扫描。

### 5.4 账号安全

- 管理员账号只有你一个，用密码管理器生成的长密码。
- 店主一个账号一人，不共用；离职或停止合作当天在后台删除账号，同时从 Cloudflare Access 名单移除。
- 所有第三方服务（Cloudflare、Hetzner、GitHub、R2、发信服务）都开两步验证。GitHub 和 Cloudflare 是整个系统的"总钥匙"，丢了就等于丢了网站。

### 5.5 隐私与合规（红娘站特有）

红娘站保存的是**真实个人的照片和资料**，以及访客的联系方式，属于敏感数据，风险比普通商品站高得多。

- 页面上要有 **Privacy Policy** 和 **Terms**：说明收集什么、存多久、怎么申请删除。纽约州适用 SHIELD Act（数据安全和泄露通知义务），如果有加州访客还涉及 CCPA。
- 每个被展示的人都要有**书面授权**（同意公开照片和资料），由店主保存。网站上只放获得授权的内容。
- **数据最小化**：询盘只收必要字段；处理完的询盘定期清理（比如 12 个月后删除），在后台写进 SOP。
- **删除请求**：收到"删除我的资料"请求时，除了在后台删除，还要知道备份里仍保留旧数据，到期后自然轮换掉。这一点写进隐私政策。
- 业务边界：成人交友 / 红娘业务在美国要特别注意不能涉及任何形式的有偿陪伴暗示（FOSTA-SESTA 相关法律对平台方责任很重）。上线前建议请当地律师看一遍站点文案和条款。

## 6. 备份方案（3-2-1 原则）

至少 **3 份**数据，放在 **2 种**不同的存储上，其中 **1 份**在异地。

| 层 | 方式 | 频率 | 保留 | 防的是什么 |
|---|---|---|---|---|
| A. 应用级加密备份 | 现有的 `BACKUP_*` 功能：整站导出（内容 + 图片 + 询盘），加密后存本地并上传到 R2 | 每 24 小时，外加每次部署前 | 本地 14 份；R2 按生命周期规则保留 30 天日备份 + 12 个月的月备份 | 误删、改坏、升级出错、服务器整机丢失 |
| B. 整机快照 | Hetzner Backups | 每天自动，保留 7 份 | 7 天 | 系统被搞坏、需要快速整机回滚 |
| C. 持续复制（可选） | Litestream 把 SQLite 实时复制到 R2 | 秒级 | 7 天 | 把 RPO 从 24 小时降到 1 分钟以内 |
| D. 离线冷备份 | 每月把一份 A 下载到你的电脑或移动硬盘 | 每月 | 12 份 | 云账号被盗、被锁、R2 数据被删 |

要点：

- **R2 开启对象锁定 / 保留规则**：备份写进去之后，在规定天数内谁也删不掉，包括拿到你密钥的攻击者。
- **R2 访问密钥权限最小化**：服务器上那把密钥只能写入备份桶，不能读、不能删、看不到其他桶。
- **备份口令（`BACKUP_PASSPHRASE`）保存在两个地方**：密码管理器 + 一份纸质记录放在安全的地方。没有它，所有备份都打不开。
- **备份失败要告警**：每次备份成功后向 Healthchecks.io 发一次心跳，超过 26 小时没收到就发邮件给你。没有告警的备份等于没有备份。

## 7. 恢复方案

每种情况都有对应的操作手册，平时写好，出事时照着做。

| 场景 | 怎么恢复 | 预计用时 |
|---|---|---|
| 店主误删了一条资料 | 在本地或预发导入最近的备份，找到那条数据，手动补回生产 | 15～30 分钟 |
| 新版本上线后数据出错 | 回滚镜像；如果迁移已经改动了数据，用部署前的那份备份恢复 | 15～30 分钟 |
| 服务器系统被搞坏 / 被入侵 | **不要在原机上修**。新开一台服务器 → 跑初始化脚本 → 导入最近一份**确认干净**的备份 → 改 DNS → 换掉所有密钥和口令 | 1～2 小时 |
| 服务商整个不可用 | 同上，换另一家服务商（比如 DigitalOcean） | 1～2 小时 |
| R2 / Cloudflare 账号出问题 | 用 D 层的离线冷备份恢复 | 1～2 小时 |

**恢复演练**：每月一次，从 R2 下载最新备份，导入预发环境，确认页面、图片、询盘都在，并记下用时。**没演练过的备份不能算数。**

## 8. 迁移方案

迁移就是"在新地方做一次恢复"，所以和第 7 节共用同一套工具：

1. 提前把 DNS 的 TTL 调到 5 分钟。
2. 新服务器跑初始化脚本，部署同一个镜像版本。
3. 在旧站后台发一条"维护中"公告（或者直接短暂停机）。
4. 旧站 `pnpm odyssey export`（或后台 API 导出）→ 新站导入。导出文件包含所有语言和图片，SQLite 和 Postgres 之间也能互导。
5. 新站检查通过后，在 Cloudflare 把 A 记录改到新 IP。
6. 旧服务器保留 7 天再删除。

注意：**新站的 `ODYSSEY_PACK` 必须和旧站一致**（例如都是 `matchmaking`），否则导入会被拒绝并提示要改的设置。行业版决定了站点的文案、可上传的文件类型和专属页面，不随导出文件走。

注意：**账号不会被导出**，迁移后要在新站重新建管理员和店主账号（这是有意的安全设计）。

## 9. 监控与日常运维

**监控**

- 存活：UptimeRobot 每 5 分钟检查首页和 `/api/health`，挂了就发邮件或推送。
- 备份：Healthchecks.io 心跳（见第 6 节）。
- 资源：Hetzner 控制台看 CPU、硬盘、流量；硬盘用量超过 80% 时告警。
- 证书：Cloudflare 和 Caddy 都会自动续期，UptimeRobot 也能监控证书到期。

**例行检查表**

| 频率 | 做什么 |
|---|---|
| 每周 | 看一眼告警邮件；合并 Dependabot 的安全更新 |
| 每月 | 恢复演练；下载一份离线冷备份；重启服务器；检查硬盘空间 |
| 每季度 | 轮换 R2 密钥和 SMTP 密码；检查 Cloudflare Access 名单和后台账号，删掉不用的 |
| 每年 | 续费域名（建议开自动续费）；复查隐私政策和条款 |

## 10. 落地计划

### 阶段 1：补齐代码（上线前，在仓库里完成）

- [x] 生产环境 `PAYLOAD_SECRET` 缺失、为 `change-me` 或少于 32 个字符时拒绝启动
- [x] 新增 `/api/health`
- [x] `Users` 显式配置登录失败锁定（5 次锁 15 分钟），HTTPS 下 Cookie 加 `Secure`
- [x] 询盘表单接入 Cloudflare Turnstile（配置了密钥才启用），加按 IP 限流（默认每 10 分钟 5 条）
- [x] 上传：单个文件 15 MB 上限；只收 JPEG/PNG/WebP/AVIF/GIF（拒绝 SVG）；原图重新编码，去掉 EXIF/GPS，长边缩到 2560 px
- [x] 定时备份后发心跳（`BACKUP_HEARTBEAT_URL`）
- [x] `deploy/`：共享 Caddy（TLS、安全头、请求体上限）+ 每站点 compose（GHCR 镜像、不暴露端口、日志限额、健康检查）
- [x] `deploy/server-init.sh`：新服务器一键初始化
- [x] `deploy/site-create.sh`、`deploy.sh`、`backup.sh`、`restore.sh`
- [x] GitHub Actions：PR 检查（类型、lint、测试）；打标签构建镜像推到 GHCR 并用 Trivy 扫描
- [ ] 可选：Litestream 持续复制（暂未做，先靠每日备份 + 部署前备份）

已在本地 Docker 里端到端验证过：建站、部署、部署前备份、取回备份、跨站恢复（换口令）、Caddy 安全头和跳转、运维令牌从外部访问被拒、带 GPS 的照片上传后原图无 EXIF、SVG 上传被拒。Turnstile 和限流只有单元测试，还没在浏览器里实测。

### 阶段 2：开通账号（需要你本人操作）

- [ ] Cloudflare：注册账号、开两步验证、购买域名
- [ ] Hetzner：注册账号、开两步验证、在 Ashburn 开一台 Ubuntu 24.04 服务器，开启 Backups
- [ ] R2：建备份桶，开对象锁定，建一把"只能写"的 API 密钥
- [ ] 发信服务：注册，在 Cloudflare DNS 里配置 SPF / DKIM / DMARC
- [ ] UptimeRobot、Healthchecks.io：注册
- [ ] 把所有口令和密钥存进密码管理器；备份口令另外写一份纸质的

### 阶段 3：预发上线

- [ ] 跑 `server-init.sh` 初始化服务器
- [ ] 部署预发环境，接上 Cloudflare Access
- [ ] 把本地调好的内容导出，导入预发
- [ ] 跑一遍检查：手机和电脑各看一遍、提交询盘、收到邮件通知、18+ 门槛页、多语言、`sitemap.xml`
- [ ] 第一次恢复演练

### 阶段 4：生产上线

- [ ] 部署生产，导入内容，改 DNS
- [ ] 打开 Cloudflare 安全设置、限流规则、Access
- [ ] 打开监控和告警，确认第一次自动备份成功并出现在 R2
- [ ] 在 Google Search Console 提交 sitemap

### 阶段 5：交给店主

- [ ] 为店主建 `editor` 账号，把邮箱加进 Cloudflare Access 名单
- [ ] 给店主一份一页纸的使用说明：怎么登录、发资料、处理询盘、标记垃圾信息
- [ ] 约定支持方式：店主遇到问题找你；店主**不需要**任何服务器信息
- [ ] 约定数据规则：资料必须有本人授权，处理完的询盘定期清理

## 11. 操作手册（命令）

以下命令都在服务器上以 `deploy` 用户执行，目录 `/srv/odysseystoa`。站点 id 举例：生产 `nyc-match`，预发 `nyc-match-staging`。

### 11.1 准备（一次性）

1. **Hetzner**：建服务器（Ubuntu 24.04，美国 Ashburn），加上你的 SSH 公钥。建一个 **Cloud Firewall** 并挂到服务器上：
   - 入站 22：只允许你的 IP；
   - 入站 80、443：只允许 [Cloudflare 的 IP 段](https://www.cloudflare.com/ips/)。
   
   注意：Docker 发布的端口会绕过服务器里的 ufw，所以 80/443 **必须**靠这个云防火墙来限制。
2. **初始化服务器**（在你的电脑上）：
   ```bash
   scp -r deploy root@<服务器IP>:/root/
   ssh root@<服务器IP> 'ADMIN_SSH_IP=<你的IP> bash /root/deploy/server-init.sh'
   ```
   结束前，**另开一个终端**确认 `ssh deploy@<服务器IP>` 能登录，再关掉 root 的会话。
3. **证书**：Cloudflare → SSL/TLS → Origin Server → Create Certificate（包含 `example.com` 和 `*.example.com`），把证书和私钥分别保存为 `/srv/odysseystoa/caddy/certs/origin.pem`、`origin-key.pem`，权限 `640`。SSL/TLS 模式设为 **Full (strict)**。
4. **启动 Caddy**：
   ```bash
   cd /srv/odysseystoa && docker compose -p caddy -f deploy/compose.caddy.yml up -d
   ```
5. **镜像仓库**：如果 GitHub 仓库是私有的，GHCR 镜像也是私有的。在 GitHub 生成一个只有 `read:packages` 权限的令牌，然后在服务器上 `docker login ghcr.io -u <GitHub 用户名>`，粘贴令牌。

### 11.2 新建站点

```bash
deploy/site-create.sh nyc-match-staging staging.example.com --pack matchmaking --staging --image ghcr.io/<账号小写>/odysseystoa:latest
deploy/site-create.sh nyc-match example.com --pack matchmaking --www --image ghcr.io/<账号小写>/odysseystoa:latest
```

然后：
- 把 `sites/<站点>/.env` 里的 `BACKUP_PASSPHRASE` 存进密码管理器（再抄一份纸质的）；
- 填好 `BACKUP_S3_*`（R2 只写密钥）、`BACKUP_HEARTBEAT_URL`、`TURNSTILE_*`、`SMTP_*`；
- 在 Cloudflare DNS 加 A 记录指向服务器（橙色云朵开启）。

### 11.3 发布新版本

在你的电脑上：
```bash
git tag v0.2.0 && git push origin v0.2.0
```
等 GitHub Actions 的 "Release image" 跑完，然后在服务器上：
```bash
deploy/deploy.sh nyc-match-staging v0.2.0
deploy/deploy.sh nyc-match v0.2.0
```

### 11.4 备份

```bash
deploy/backup.sh nyc-match            # 立刻备份一次
deploy/backup.sh nyc-match --list     # 列出服务器上保留的备份
deploy/backup.sh nyc-match --fetch    # 把最新一份复制到 ~/backups/nyc-match/
```
每月的离线冷备份（在你的电脑上）：
```bash
scp 'deploy@<服务器IP>:backups/nyc-match/*' ~/OdysseyStoa-backups/
```

### 11.5 恢复

```bash
deploy/restore.sh nyc-match ~/backups/nyc-match/<文件>.ostoa.enc
```
会要求输入站点 id 确认，并先给当前状态做一份安全备份。内容、图片、询盘全部替换，账号保留。

**每月恢复演练**：把生产的最新备份恢复到预发，备份是生产的口令加密的，所以加 `--ask-passphrase`：
```bash
deploy/restore.sh nyc-match-staging ~/backups/nyc-match/<文件>.ostoa.enc --ask-passphrase
```

### 11.6 迁移到新服务器

1. 新服务器按 11.1 初始化，按 11.2 建同名站点，部署同一个版本。
2. 旧服务器 `deploy/backup.sh nyc-match --fetch`，把文件 `scp` 到新服务器。
3. 新服务器 `deploy/restore.sh nyc-match <文件> --ask-passphrase`，输入**旧站**的备份口令。
4. 在新站后台重新建管理员和店主账号（账号不随备份迁移）。
5. Cloudflare 里把 A 记录改到新服务器 IP。旧服务器保留 7 天再删。

### 11.7 Cloudflare 设置清单

- SSL/TLS：Full (strict)；Always Use HTTPS；最低 TLS 1.2。
- Security：Bot Fight Mode 开；WAF 托管规则开。
- 限流规则：路径包含 `/api/users/login` 或以 `/admin` 开头，同一 IP 每分钟超过 10 次请求，拦截 10 分钟。
- Zero Trust → Access：为 `example.com/admin*` 建一个应用，策略只允许你和店主的邮箱（一次性验证码登录）。
- Turnstile：建一个 widget（域名填生产和预发），把 site key 和 secret key 填进各站 `.env`。

### 11.8 上线后待办

- 内容安全策略（CSP）目前是只报告模式。在预发上打开前台和 `/admin`，看浏览器控制台有没有 CSP 报错；没有的话，把 `deploy/Caddyfile` 里的 `Content-Security-Policy-Report-Only` 改成 `Content-Security-Policy`，然后 `docker compose -p caddy -f deploy/compose.caddy.yml exec caddy caddy reload --config /etc/caddy/Caddyfile`。
