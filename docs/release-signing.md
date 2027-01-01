# TypeStory 发布签名公钥（v0.1.0）

TypeStory 使用 **Ed25519** 对每次 Release 的 Windows 安装包与 `latest.json` 生成分离签名（两枚 `.sig`）：

- `TypeStory-<version>-win-x64.exe.sig`：对安装包原始字节的 Ed25519 签名（Base64）。
- `latest.json.sig`：对 `latest.json` 原始字节的 Ed25519 签名（Base64）。

## 公钥（v0.1.0 起）

```text
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAhdXgUcUmpvTCk/zbhD58VJB7U72twA7e4/WsXHquANw=
-----END PUBLIC KEY-----
```

## 私钥纪律

- 私钥存于仓库外本机安全目录（默认 `%USERPROFILE%\.typestory\signing-key.pem`），**不入库、不写进提交说明或日志**。
- 构建/签名脚本只通过环境变量 `TYPESTORY_SIGNING_KEY_PATH` 读取私钥路径；`scripts/build-guard.mjs` 在路径位于仓库内时直接失败。
- 替换密钥必须走新版本并同步更新本文件公钥；不覆盖旧签名资产。

## 校验方法

```powershell
# 安装包签名
node scripts/typestory/verify-signature.mjs `
  --public-key "C:\Users\<you>\.typestory\signing-key.pub.pem" `
  --file release\TypeStory-0.1.0-win-x64.exe `
  --signature release\TypeStory-0.1.0-win-x64.exe.sig

# 更新清单签名
node scripts/typestory/verify-signature.mjs `
  --public-key "C:\Users\<you>\.typestory\signing-key.pub.pem" `
  --file release\latest.json `
  --signature release\latest.json.sig
```

也可以使用 `openssl pkeyutl -verify -rawin -pubin -inkey signing-key.pub.pem -in <file> -sigfile <decoded .sig>` 进行独立校验。
