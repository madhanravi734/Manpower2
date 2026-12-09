const jwt = require("jsonwebtoken");

const NAME = "svj_token";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set");
  return process.env.JWT_SECRET;
}

function sign(user) {
  return jwt.sign({ id: String(user.id), email: user.email }, secret(), { expiresIn: MAX_AGE });
}

function setCookie(res, token) {
  res.setHeader("Set-Cookie", `${NAME}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MAX_AGE}`);
}

function clearCookie(res) {
  res.setHeader("Set-Cookie", `${NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`);
}

function getUser(req) {
  const raw = req.headers.cookie || "";
  const m = raw.split(";").map((c) => c.trim()).find((c) => c.startsWith(NAME + "="));
  if (!m) return null;
  try {
    return jwt.verify(m.slice(NAME.length + 1), secret());
  } catch (e) {
    return null;
  }
}

module.exports = { sign, setCookie, clearCookie, getUser };
