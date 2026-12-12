const { readSession, readJson } = require("../lib/session");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  const session = readSession(req.headers.cookie || "");
  if (!session) return res.status(401).json({ ok: false });
  await readJson(req);
  res.status(400).json({
    ok: false,
    error: "Mật khẩu trên web đặt bằng ADMIN_PASSWORD ở Vercel. Form này chỉ đổi mật khẩu khi chạy trên máy local."
  });
};
