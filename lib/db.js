const { MongoClient } = require("mongodb");

async function getDb() {
  if (!global._svjMongo) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not set");
    global._svjMongo = new MongoClient(uri, { maxPoolSize: 5 })
      .connect()
      .catch((e) => {
        global._svjMongo = null;
        throw e;
      });
  }
  const client = await global._svjMongo;
  return client.db(process.env.MONGODB_DB || "svj_manpower");
}

module.exports = { getDb };
