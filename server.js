import express from 'express';
import cors from 'cors';
import fs from 'node:fs/promises';
import path from 'node:path';

const app = express();
const PORT = process.env.PORT || 3000;
const dataFile = path.join(process.cwd(), 'data', 'plan.json');

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(process.cwd(), 'dist')));

const readPlan = async () => {
  try {
    const raw = await fs.readFile(dataFile, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
};

const writePlan = async (payload) => {
  await fs.writeFile(dataFile, JSON.stringify(payload, null, 2), 'utf-8');
};

app.get('/api/plan', async (req, res) => {
  const plan = await readPlan();
  res.json(plan);
});

app.post('/api/plan', async (req, res) => {
  const payload = Array.isArray(req.body) ? req.body : [];
  await writePlan(payload);
  res.status(200).json({ success: true, count: payload.length });
});

app.put('/api/day/:date', async (req, res) => {
  const { date } = req.params;
  const dayData = req.body;
  const dayFile = path.join(process.cwd(), 'data', `${date}.json`);

  try {
    await fs.writeFile(dayFile, JSON.stringify(dayData, null, 2), 'utf-8');
    res.status(200).json({ success: true, message: `Saved ${date}.json` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save day file', details: error.message });
  }
});

app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Planner backend running on http://localhost:${PORT}`);
});
