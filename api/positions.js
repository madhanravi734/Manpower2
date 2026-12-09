const { getDb } = require("../lib/db");
const { getUser } = require("../lib/auth");

const text = (v, n) => String(v == null ? "" : v).slice(0, n);
const num = (v) => Math.min(9999, Math.max(0, Math.floor(Number(v)) || 0));

module.exports = async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not signed in" });
    const plans = (await getDb()).collection("plans");

    if (req.method === "GET") {
      const d = await plans.findOne({ _id: "main" });
      return res.status(200).json({ rows: d ? d.rows : null, updatedAt: d ? d.updatedAt : null });
    }

    if (req.method === "PUT") {
      if (!(req.headers["content-type"] || "").includes("application/json")) {
        return res.status(415).json({ error: "JSON only" });
      }
      const rows = req.body && req.body.rows;
      if (!Array.isArray(rows) || rows.length > 200) return res.status(400).json({ error: "Invalid data" });
      const clean = rows.map((x) => ({
        n: text(x.n, 80) || "Untitled",
        u: text(x.u, 80),
        r: num(x.r),
        e: num(x.e),
        h: num(x.h),
        j: num(x.j),
      }));
      await plans.updateOne(
        { _id: "main" },
        { $set: { rows: clean, updatedAt: new Date(), updatedBy: user.email } },
        { upsert: true }
      );
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error. Try again." });
  }
};
