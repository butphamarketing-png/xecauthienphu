const crypto = require("crypto");

function secret() {
  return process.env.ADMIN_SECRET || "";
}

function signSession(user) {
  const body = Buffer.from(JSON.stringify({
    u: String(user || "admin"),
    exp: Date.now() + 1000 * 60 * 60 * 12
  })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return body + "." + sig;
}

function readSession(cookieHeader) {
  if (!secret()) return null;
  const match = /(?:^|;\s*)tp=([^;]+)/.exec(cookieHeader || "");
  if (!match) return null;
  const parts = decodeURIComponent(match[1]).split(".");
  if (parts.length !== 2) return null;
  const expect = crypto.createHmac("sha256", secret()).update(parts[0]).digest("base64url");
  const left = Buffer.from(parts[1]);
  const right = Buffer.from(expect);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return null;
  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  } catch (err) {
    return null;
  }
  if (!payload || payload.exp < Date.now()) return null;
  return payload;
}

function cookie(token, secure) {
  return "tp=" + token + "; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200" + (secure ? "; Secure" : "");
}

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

module.exports = { signSession, readSession, cookie, readJson };
