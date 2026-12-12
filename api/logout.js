module.exports = async (req, res) => {
  res.setHeader("Set-Cookie", "tp=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
  res.status(200).json({ ok: true });
};
