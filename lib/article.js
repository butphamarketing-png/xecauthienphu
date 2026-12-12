const path = require("path");

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function clip(value, max) {
  return String(value == null ? "" : value).trim().slice(0, max);
}

function prepareArticle(input, files) {
  const slug = clip(input.slug, 80).toLowerCase();
  const h1 = clip(input.h1, 180);
  const description = clip(input.description, 320);
  const title = clip(input.title, 180) || (h1 + " | Xe Cẩu Thiên Phú");
  const image = clip(input.image, 180) || "/images/thumb/boc-cont.jpg";
  const paras = String(input.body || "").split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { ok: false, error: "Đường dẫn chỉ gồm chữ thường, số và dấu gạch" };
  }
  if (!h1) return { ok: false, error: "Cần tiêu đề bài" };
  if (description.length < 120 || description.length > 160) {
    return { ok: false, error: "Mô tả cần từ 120 đến 160 ký tự. Hiện có " + description.length };
  }
  if (paras.length < 2) return { ok: false, error: "Nội dung cần ít nhất hai đoạn, cách nhau bằng một dòng trống" };
  if (!image.startsWith("/images/") || image.includes("..")) {
    return { ok: false, error: "Ảnh phải là đường dẫn có sẵn, bắt đầu bằng /images/" };
  }
  const file = slug + ".html";
  if (files.sitemap.includes("https://www.xecauthienphu.com/" + slug + "</loc>") || files.news.includes('href="' + file + '"')) {
    return { ok: false, error: "Đường dẫn này đã có bài" };
  }
  const today = new Date().toISOString().slice(0, 10);
  const html = renderArticle({ slug, h1, title, description, image, paras, today, template: files.template });
  const sitemap = files.sitemap.replace(
    "</urlset>",
    "  <url><loc>https://www.xecauthienphu.com/" + slug + "</loc><lastmod>" + today + "</lastmod></url>\n</urlset>"
  );
  const card = [
    '      <a class="news-item" href="' + file + '">',
    '        <img src="' + esc(image) + '" alt="' + esc(h1) + '">',
    "        <div>",
    "          <h3>" + esc(h1) + "</h3>",
    "          <p>" + esc(description) + "</p>",
    "        </div>",
    "      </a>"
  ].join("\n");
  const news = files.news.replace('<div class="news-list">', '<div class="news-list">\n' + card);
  const site = JSON.parse(files.site);
  site.news.unshift({
    title: h1,
    excerpt: description,
    image: image,
    href: file,
    home: false,
    bullets: []
  });
  return {
    ok: true,
    slug: slug,
    url: "https://www.xecauthienphu.com/" + slug,
    files: [
      { path: file, content: html },
      { path: "sitemap.xml", content: sitemap },
      { path: "tin-tuc.html", content: news },
      { path: "data/site.json", content: JSON.stringify(site, null, 2) + "\n" }
    ]
  };
}

function renderArticle(page) {
  const chrome = page.template;
  const headEnd = chrome.indexOf('    <div class="crumb">');
  const footAt = chrome.indexOf('  <footer class="footer">');
  if (headEnd < 0 || footAt < 0) throw new Error("Thiếu khung bài");
  let head = chrome.slice(0, headEnd).replace("css/style.css?v=30", "css/style.css?v=31");
  const seo = [
    "  <title>" + esc(page.title) + "</title>",
    "  <!-- seo -->",
    '  <meta name="description" content="' + esc(page.description) + '">',
    '  <link rel="canonical" href="https://www.xecauthienphu.com/' + page.slug + '">',
    '  <meta property="og:type" content="website">',
    '  <meta property="og:locale" content="vi_VN">',
    '  <meta property="og:site_name" content="Nâng Cẩu Thiên Phú">',
    '  <meta property="og:title" content="' + esc(page.title) + '">',
    '  <meta property="og:description" content="' + esc(page.description) + '">',
    '  <meta property="og:url" content="https://www.xecauthienphu.com/' + page.slug + '">',
    '  <meta property="og:image" content="https://www.xecauthienphu.com' + page.image + '">',
    "  <!-- /seo -->",
    ""
  ].join("\n");
  head = head.replace(/<title>[\s\S]*?<!-- \/seo -->\n/, seo);
  const bodyParas = page.paras.slice(1).map((part) => "<p>" + esc(part) + "</p>").join("\n");
  const body = [
    '    <div class="crumb"><div class="wrap"><a href="index.html">Trang chủ</a> » <a href="dich-vu.html">Dịch vụ</a> » <strong>' + esc(page.h1) + "</strong></div></div>",
    '  <main class="page" data-static="1"><div class="wrap article">',
    "    <h1>" + esc(page.h1) + "</h1>",
    '    <p class="lead">' + esc(page.paras[0]) + "</p>",
    '    <figure><img class="fit" src="' + esc(page.image) + '" alt="' + esc(page.h1) + '"></figure>',
    "<h2>Nội dung</h2>",
    bodyParas,
    '<p class="more-links">Xem thêm: <a href="dich-vu.html">dịch vụ</a>, <a href="lien-he.html">liên hệ</a>.</p>',
    '<aside class="call-card">',
    '  <p class="call-lead">' + esc(page.h1) + " bắt đầu bằng địa chỉ, ảnh hiện trường và tên việc.</p>",
    '  <div class="call-phones">',
    '    <a href="tel:0908685815">0908.685.815</a>',
    '    <a href="tel:0938766815">0938.766.815</a>',
    '    <a href="https://zalo.me/0908685815" target="_blank" rel="noopener">Zalo</a>',
    "  </div>",
    '  <p class="call-mail"><a href="mailto:xenangthienphu@gmail.com">xenangthienphu@gmail.com</a></p>',
    '  <p class="call-addr"><b>Văn phòng</b><br>354/16/6/12C QL1A, KP3, P. Bình Hưng Hòa B, Q. Bình Tân<br>MST 0317284567</p>',
    '  <p class="call-addr"><b>Bãi xe</b></p>',
    '  <ul class="call-yards">',
    "    <li>KCN Vĩnh Lộc, Bình Tân</li>",
    "    <li>KCX Tân Thuận, Quận 7</li>",
    "    <li>KCN Thuận Đạo, Bến Lức</li>",
    "    <li>KCN Hải Sơn, Đức Hòa Đông</li>",
    "    <li>KCN Biên Hòa 2, Đồng Nai</li>",
    "    <li>Ngã Tư 550, Thuận An</li>",
    "  </ul>",
    '  <p class="call-note">Giá không niêm yết một mức chung. Nói việc trước khi xếp ca. <a href="lien-he.html">Bản đồ văn phòng</a>.</p>',
    "</aside>",
    "  </div></main>",
    ""
  ].join("\n");
  return head + body + chrome.slice(footIndex(chrome));
}

function footIndex(chrome) {
  return chrome.indexOf('  <footer class="footer">');
}

function unescape(value) {
  return String(value || "")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&");
}

function readArticle(html) {
  const title = unescape((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
  const description = unescape((html.match(/name="description" content="([^"]*)"/) || [])[1] || "");
  const h1 = unescape((html.match(/<h1>([^<]*)<\/h1>/) || [])[1] || "");
  const lead = (html.match(/<p class="lead">([\s\S]*?)<\/p>/) || [])[1];
  const image = (html.match(/<img class="fit" src="([^"]*)"/) || [])[1] || "";
  const chunk = html.split("<h2>Nội dung</h2>")[1] || "";
  const until = chunk.split('<p class="more-links"')[0] || "";
  const paras = [];
  const re = /<p>([\s\S]*?)<\/p>/g;
  let match;
  while ((match = re.exec(until))) paras.push(unescape(match[1]));
  const editable = Boolean(lead && paras.length && html.includes('<p class="more-links"'));
  return {
    title: title,
    description: description,
    h1: h1,
    image: image,
    editable: editable,
    body: editable ? [unescape(lead)].concat(paras).join("\n\n") : ""
  };
}

function applyArticle(html, body) {
  const saved = applyMeta(html, body);
  if (!saved.ok) return saved;
  let next = saved.html;
  const h1 = saved.h1;
  if (next.includes('<div class="crumb">')) {
    next = next.replace(/(<div class="crumb">[\s\S]*?<strong>)[\s\S]*?(<\/strong>)/, "$1" + esc(h1) + "$2");
  }
  const image = clip(body.image, 180);
  const hasImage = /<img class="fit" src="[^"]*"/.test(next);
  if (image) {
    if (!image.startsWith("/images/") || image.includes("..")) {
      return { ok: false, error: "Ảnh phải là đường dẫn có sẵn, bắt đầu bằng /images/" };
    }
    if (!hasImage) return { ok: false, error: "Trang này không có ô ảnh của bài mới" };
    next = next.replace(/(<img class="fit" src=")[^"]*(")/, "$1" + esc(image) + "$2");
    saved.image = image;
  }
  const text = String(body.body == null ? "" : body.body).trim();
  if (text) {
    if (!/<p class="lead">/.test(next) || !/<h2>Nội dung<\/h2>/.test(next) || !next.includes('<p class="more-links"')) {
      return { ok: false, error: "Trang này chỉ sửa được tiêu đề, mô tả và H1" };
    }
    if (saved.description.length < 120 || saved.description.length > 160) {
      return { ok: false, error: "Mô tả cần từ 120 đến 160 ký tự. Hiện có " + saved.description.length };
    }
    const paras = text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
    if (paras.length < 2) return { ok: false, error: "Nội dung cần ít nhất hai đoạn, cách nhau bằng một dòng trống" };
    next = next.replace(/<p class="lead">[\s\S]*?<\/p>/, '<p class="lead">' + esc(paras[0]) + "</p>");
    const rest = paras.slice(1).map((part) => "<p>" + esc(part) + "</p>").join("\n");
    next = next.replace(/<h2>Nội dung<\/h2>\s*[\s\S]*?(?=<p class="more-links")/, "<h2>Nội dung</h2>\n" + rest + "\n");
    saved.body = paras.join("\n\n");
  }
  saved.html = next;
  return saved;
}

function patchNewsCard(news, file, page) {
  const token = '<a class="news-item" href="' + file + '">';
  const start = news.indexOf(token);
  if (start < 0) return news;
  const end = news.indexOf("</a>", start);
  if (end < 0) return news;
  let card = news.slice(start, end);
  card = card.replace(/<h3>[\s\S]*?<\/h3>/, "<h3>" + esc(page.h1) + "</h3>");
  card = card.replace(/<p>[\s\S]*?<\/p>/, "<p>" + esc(page.description) + "</p>");
  if (page.image) card = card.replace(/(<img src=")[^"]*(")/, "$1" + esc(page.image) + "$2");
  return news.slice(0, start) + card + news.slice(end);
}

function patchSiteNews(raw, file, page) {
  const marker = '"href": "' + file + '"';
  const at = raw.indexOf(marker);
  if (at < 0) return raw;
  const start = raw.lastIndexOf("{", at);
  const end = raw.indexOf("}", at);
  if (start < 0 || end < 0) return raw;
  let block = raw.slice(start, end + 1);
  block = block.replace(/"title":\s*"(?:\\.|[^"\\])*"/, '"title": ' + JSON.stringify(page.h1));
  block = block.replace(/"excerpt":\s*"(?:\\.|[^"\\])*"/, '"excerpt": ' + JSON.stringify(page.description));
  if (page.image && block.includes('"image"')) {
    block = block.replace(/"image":\s*"(?:\\.|[^"\\])*"/, '"image": ' + JSON.stringify(page.image));
  }
  return raw.slice(0, start) + block + raw.slice(end + 1);
}

function saveBundle(current, input) {
  const saved = applyArticle(current.html, input);
  if (!saved.ok) return saved;
  const file = path.basename(String(input.file || ""));
  const files = [{ path: file, content: saved.html }];
  if (current.news) {
    const news = patchNewsCard(current.news, file, saved);
    if (news !== current.news) files.push({ path: "tin-tuc.html", content: news });
  }
  if (current.site) {
    const site = patchSiteNews(current.site, file, saved);
    if (site !== current.site) files.push({ path: "data/site.json", content: site });
  }
  return {
    ok: true,
    file: file,
    title: saved.title,
    description: saved.description,
    h1: saved.h1,
    body: saved.body || "",
    image: saved.image || "",
    files: files
  };
}

function listImages(root) {
  const fs = require("fs");
  const out = [];
  function walk(dir, prefix) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
      if (entry.name.startsWith(".")) return;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, prefix + entry.name + "/");
      else if (/\.(png|jpe?g|webp|gif)$/i.test(entry.name)) out.push(prefix + entry.name);
    });
  }
  const images = path.join(root, "images");
  if (fs.existsSync(images)) walk(images, "/images/");
  return out.sort();
}

function applyMeta(html, body) {
  const title = clip(body.title, 180);
  const description = clip(body.description, 320);
  const h1 = clip(body.h1, 180);
  if (!title || !h1) return { ok: false, error: "Cần tiêu đề và H1" };
  let next = html;
  next = next.replace(/<title>[^<]*<\/title>/, "<title>" + esc(title) + "</title>");
  next = next.replace(/name="description" content="[^"]*"/, 'name="description" content="' + esc(description) + '"');
  next = next.replace(/property="og:title" content="[^"]*"/, 'property="og:title" content="' + esc(title) + '"');
  next = next.replace(/property="og:description" content="[^"]*"/, 'property="og:description" content="' + esc(description) + '"');
  next = next.replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(h1) + "</h1>");
  return { ok: true, html: next, title: title, description: description, h1: h1 };
}

module.exports = { prepareArticle, applyMeta, applyArticle, readArticle, saveBundle, listImages, esc, clip };
