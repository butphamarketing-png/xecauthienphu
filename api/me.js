const { readSession } = require("../lib/session");

module.exports = async (req, res) => {
  const session = readSession(req.headers.cookie || "");
  if (!session) return res.status(200).json({ ok: false });
  res.status(200).json({ ok: true, user: session.u || "admin" });
};
