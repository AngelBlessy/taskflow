const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const PORT = 3000;

const client = new MongoClient(
  process.env.MONGO_URL || "mongodb://localhost:27017"
);

app.use(express.json());
app.use(express.static("public"));

let tasks;

app.get("/api/tasks", async (req, res) => {
  try {
    res.json(await tasks.find().sort({ _id: -1 }).toArray());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/tasks", async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    if (!title) {
      return res.status(400).json({ error: "Task is required" });
    }
    const result = await tasks.insertOne({
      title,
      createdAt: new Date()
    });
    res.status(201).json({ id: result.insertedId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    await tasks.deleteOne({
      _id: new ObjectId(req.params.id)
    });
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/health", async (req, res) => {
  try {
    await client.db("admin").command({ ping: 1 });
    res.json({ status: "healthy", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "unhealthy" });
  }
});

async function start() {
  await client.connect();
  tasks = client.db("taskflow").collection("tasks");

  app.listen(PORT, "0.0.0.0", () => {
    console.log("TaskFlow running on port " + PORT);
    console.log("MongoDB connected successfully");
  });
}

start().catch(error => {
  console.error(error);
  process.exit(1);
});
