# Chrome Web Store 上架检查

最后检查时间：2026-07-30

## 已处理

1. `manifest_version` 已使用 `3`。
2. 权限已收敛为 `downloads`，未继续保留 `debugger`、`tabs`、`webRequest` 等高敏感权限。
3. 站点匹配范围已收紧到 `https`，避免使用 `*://` 这类过宽写法。
4. 已补充 `minimum_chrome_version: 120`，与当前构建目标保持一致。
5. 发布脚本改为读取 `manifest.json` 版本号，避免发布包名称和商店版本不一致。
6. 已新增 `pnpm check:store`，用于发版前自动检查基础合规项。
7. 已补充项目内隐私政策文档 `docs/privacy-policy.md`。

## 仍需你在商店后台人工完成

1. 上传 `docs/privacy-policy.md` 对应的公开可访问 URL，并填到 Chrome Web Store 后台。
2. 如实填写数据使用情况。如果扩展不收集、出售、共享用户数据，需要在后台按真实情况选择。
3. 准备商店素材，包括：
   - 128x128 图标
   - 至少一张商店截图
   - 扩展简介、详细描述、分类
4. 确认商店文案与扩展真实行为一致，尤其是权限用途、适用站点、下载方式。

## 发布前建议执行

```bash
pnpm check:store
pnpm build
pnpm release
```
