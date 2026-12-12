const { signSession, cookie, readJson } = require("../lib/session");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET) {
    return res.status(500).json({ ok: false, error: "Chưa cấu hình mật khẩu trên Vercel" });
  }
  const body = await readJson(req);
  const loginId = String(body.email || body.user || "").trim().toLowerCase();
  const allowed = ["butphamarketing@gmail.com", "admin"];
  if (!allowed.includes(loginId) || String(body.password || "") !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false, error: "Sai tài khoản hoặc mật khẩu" });
  }
  const secure = req.headers["x-forwarded-proto"] === "https";
  res.setHeader("Set-Cookie", cookie(signSession(loginId), secure));
  res.status(200).json({ ok: true, user: loginId });
};
