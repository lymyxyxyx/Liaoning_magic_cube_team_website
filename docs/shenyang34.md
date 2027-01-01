# 沈阳第34届公开赛组队

入口在赛事总览的其他赛事与活动，路径为 `/events/shenyang-34`。本工具只记录组队意向。队长仍须按[赛事说明](https://cubing.com/competition/Cubing-Shenyang-34th-Open-2026)线下报名。

## 本地运行

- 在项目根目录运行 `python3 scripts/import-shenyang34.py "/路径/签到表.xlsx"`。导入器只提取编号和姓名，已有名单时会停止。组队数据按编号关联，切勿直接换成重新编号的名单。
- 可运行 `python3 scripts/import-shenyang34-gender.py "/路径/签到表.xlsx"`，从有效身份证号提取性别标记，程序只保存结果。证件号码缺失或无效的选手显示未知，解锁编辑后可以更正。
- 配置 `SHENYANG34_SECRET` 或已有的 `AUTH_SECRET`，运行 `npm run dev`。访客可查看名单，输入编辑密码后可修改。请通过服务端环境变量 `SHENYANG34_PASSWORD` 设置编辑密码。
- 编辑者选择组别，输入队名建队，再拖拽姓名到空位。触屏可依次点击姓名和空位。点击移除后可重新安排。名单没有性别字段，请人工核对男子、女子和混合组资格。未确定分工的队员可先入队，之后再拖动项目分配。
- 解锁编辑后，可在选手名单中手动添加未在粗饼报名的选手；手动添加的名单保存在组队状态文件中。
- 点击同步查看其他人的修改。遇到版本冲突时页面更新数据，请核对后重试。

## 部署边界

当前仅支持单进程和可持久写入的本地 data 目录。名单 `data/shenyang34-roster.json`、性别参考 `data/shenyang34-genders.json`、状态 `data/shenyang34-board.json`（首次编辑时创建）均不随 Git 发布。迁移时单独安全复制并备份，禁止公开访问 data 目录。多实例部署前需迁移到支持事务的共享数据库。部署时配置持久密钥并启用 HTTPS。
