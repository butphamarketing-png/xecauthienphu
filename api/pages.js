const { readArticle, saveBundle } = require("../lib/article");
const { readSession, readJson } = require("../lib/session");
const { readRemote, commitFiles } = require("../lib/github");

function pageName(value) {
  const file = require("path").basename(String(value || ""));
  if (!/^[a-z0-9][a-z0-9-]*\.html$/i.test(file)) return "";
  return file;
}

module.exports = async (req, res) => {
  const session = readSession(req.headers.cookie || "");
  if (!session) return res.status(401).json({ ok: false });
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.searchParams.get("file")) {
    const file = pageName(url.searchParams.get("file"));
    if (!file) return res.status(400).json({ ok: false, error: "Không có trang này" });
    try {
      const html = await readRemote(file);
      return res.status(200).json(Object.assign({ ok: true, file: file }, readArticle(html)));
    } catch (err) {
      return res.status(err.status || 500).json({ ok: false, error: err.message || "Không đọc được trang" });
    }
  }
  if (req.method === "GET") {
    const fs = require("fs");
    const path = require("path");
    const pages = fs.readdirSync(process.cwd())
      .filter((name) => name.endsWith(".html"))
      .sort()
      .map((name) => {
        const html = fs.readFileSync(path.join(process.cwd(), name), "utf8");
        const article = readArticle(html);
        return { file: name, title: article.title, description: article.description, h1: article.h1, editable: article.editable };
      });
    return res.status(200).json(pages);
  }
  if (req.method !== "PUT") return res.status(405).json({ ok: false });
  if (!process.env.GITHUB_TOKEN) {
    return res.status(500).json({ ok: false, error: "Chưa có GITHUB_TOKEN trên Vercel" });
  }
  try {
    const body = await readJson(req);
    const file = pageName(body.file);
    if (!file) return res.status(400).json({ ok: false, error: "Không có trang này" });
    const saved = saveBundle({
      html: await readRemote(file),
      news: await readRemote("tin-tuc.html"),
      site: await readRemote("data/site.json")
    }, body);
    if (!saved.ok) return res.status(400).json(saved);
    await commitFiles(saved.files, "Update " + file + " from the customer CMS");
    res.status(200).json({
      ok: true,
      file: saved.file,
      title: saved.title,
      description: saved.description,
      h1: saved.h1,
      body: saved.body,
      image: saved.image
    });
  } catch (err) {
    res.status(err.status || 500).json({ ok: false, error: err.message || "Không lưu được" });
  }
};
