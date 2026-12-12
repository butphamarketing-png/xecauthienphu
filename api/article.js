const fs = require("fs");
const path = require("path");
const { prepareArticle } = require("../lib/article");
const { readSession, readJson } = require("../lib/session");
const { readRemote, commitFiles } = require("../lib/github");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  const session = readSession(req.headers.cookie || "");
  if (!session) return res.status(401).json({ ok: false });
  if (!process.env.GITHUB_TOKEN) {
    return res.status(500).json({ ok: false, error: "Chưa có GITHUB_TOKEN trên Vercel" });
  }
  try {
    const body = await readJson(req);
    const root = process.cwd();
    const current = {
      template: fs.readFileSync(path.join(root, "boc-xep-pallet.html"), "utf8"),
      sitemap: await readRemote("sitemap.xml"),
      news: await readRemote("tin-tuc.html"),
      site: await readRemote("data/site.json")
    };
    const prepared = prepareArticle(body, current);
    if (!prepared.ok) return res.status(400).json(prepared);
    try {
      await readRemote(prepared.files[0].path);
      return res.status(400).json({ ok: false, error: "Đường dẫn này đã có bài" });
    } catch (missing) {
      if (missing.status !== 404) throw missing;
    }
    const sha = await commitFiles(prepared.files, "Add " + prepared.slug + " from the customer CMS");
    res.status(200).json({ ok: true, url: prepared.url, sha: sha });
  } catch (err) {
    res.status(err.status || 500).json({ ok: false, error: err.message || "Không đăng được bài" });
  }
};
