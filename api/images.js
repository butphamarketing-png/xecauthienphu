const { listImages } = require("../lib/article");
const { readSession } = require("../lib/session");

module.exports = async (req, res) => {
  if (req.method !== "GET") return res.status(405).json({ ok: false });
  const session = readSession(req.headers.cookie || "");
  if (!session) return res.status(401).json({ ok: false });
  res.status(200).json(listImages(process.cwd()));
};
