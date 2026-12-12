const REPO = process.env.GITHUB_REPO || "butphamarketing-png/xecauthienphu";
const BRANCH = process.env.GITHUB_BRANCH || "master";

function token() {
  return process.env.GITHUB_TOKEN || "";
}

async function gh(urlPath, options) {
  const res = await fetch("https://api.github.com" + urlPath, {
    method: options && options.method ? options.method : "GET",
    headers: {
      Authorization: "Bearer " + token(),
      Accept: "application/vnd.github+json",
      "User-Agent": "thien-phu-cms",
      "Content-Type": "application/json"
    },
    body: options && options.body ? JSON.stringify(options.body) : undefined
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const error = new Error(data.message || "GitHub từ chối");
    error.status = res.status;
    throw error;
  }
  return data;
}

async function readRemote(filePath) {
  const data = await gh("/repos/" + REPO + "/contents/" + filePath + "?ref=" + BRANCH);
  return Buffer.from(String(data.content || "").replace(/\n/g, ""), "base64").toString("utf8");
}

async function commitFiles(files, message) {
  if (!token()) {
    const error = new Error("Chưa có GITHUB_TOKEN trên Vercel");
    error.status = 500;
    throw error;
  }
  const ref = await gh("/repos/" + REPO + "/git/ref/heads/" + BRANCH);
  const parent = await gh("/repos/" + REPO + "/git/commits/" + ref.object.sha);
  const treeItems = [];
  for (const file of files) {
    const blob = await gh("/repos/" + REPO + "/git/blobs", {
      method: "POST",
      body: { content: Buffer.from(file.content, "utf8").toString("base64"), encoding: "base64" }
    });
    treeItems.push({ path: file.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  const tree = await gh("/repos/" + REPO + "/git/trees", {
    method: "POST",
    body: { base_tree: parent.tree.sha, tree: treeItems }
  });
  const commit = await gh("/repos/" + REPO + "/git/commits", {
    method: "POST",
    body: { message: message, tree: tree.sha, parents: [ref.object.sha] }
  });
  await gh("/repos/" + REPO + "/git/refs/heads/" + BRANCH, {
    method: "PATCH",
    body: { sha: commit.sha }
  });
  return commit.sha;
}

module.exports = { readRemote, commitFiles, token };
