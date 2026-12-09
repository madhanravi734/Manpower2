const bcrypt = require("bcryptjs");
const { getDb } = require("../lib/db");
const { sign, setCookie, clearCookie, getUser } = require("../lib/auth");

module.exports = async (req, res) => {
  try {
    const action = req.query.action;

    if (action === "me") {
      const u = getUser(req);
      return u ? res.status(200).json({ user: { email: u.email } }) : res.status(401).json({ error: "Not signed in" });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    if (action === "logout") {
      clearCookie(res);
      return res.status(200).json({ ok: true });
    }
    if (action !== "login" && action !== "register") return res.status(404).json({ error: "Not found" });

    const body = req.body || {};
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      return res.status(400).json({ error: "Enter a valid email address." });
    }

    const users = (await getDb()).collection("users");

    if (action === "register") {
      if (process.env.ALLOW_SIGNUP === "false") {
        return res.status(403).json({ error: "Sign-ups are closed. Ask an admin for an account." });
      }
      if (password.length < 8 || password.length > 100) {
        return res.status(400).json({ error: "Password must be 8 to 100 characters." });
      }
      await users.createIndex({ email: 1 }, { unique: true });
      const first = (await users.countDocuments({}, { limit: 1 })) === 0;
      const hash = await bcrypt.hash(password, 10);
      try {
        const r = await users.insertOne({ email, hash, role: first ? "admin" : "member", createdAt: new Date() });
        setCookie(res, sign({ id: r.insertedId, email }));
        return res.status(201).json({ user: { email } });
      } catch (e) {
        if (e.code === 11000) return res.status(409).json({ error: "An account with this email already exists." });
        throw e;
      }
    }

    const u = await users.findOne({ email });
    const ok = u && (await bcrypt.compare(password, u.hash));
    if (!ok) return res.status(401).json({ error: "Incorrect email or password." });
    setCookie(res, sign({ id: u._id, email }));
    return res.status(200).json({ user: { email } });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error. Try again." });
  }
};
