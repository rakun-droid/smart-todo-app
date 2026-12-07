// Smart Todo App — todo list dengan analisa AI (NVIDIA)
// Jalankan: npm start  →  http://localhost:3000
const express = require('express');
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database pakai node:sqlite (bawaan Node.js, tidak perlu install apa-apa)
const db = new DatabaseSync(path.join(__dirname, 'todos.db'));
db.exec(`CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  done INTEGER DEFAULT 0,
  category TEXT DEFAULT 'Umum',
  priority TEXT DEFAULT 'Medium',
  ai_advice TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
)`);

const MODEL = process.env.NVIDIA_MODEL || 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning';

async function askAI(prompt) {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: 'Kamu asisten produktivitas. Ikuti format jawaban yang diminta, tanpa basa-basi.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 1024,
        temperature: 0.3
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.choices?.[0]?.message?.content || null;
  } catch { return null; }
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', nvidia_configured: !!process.env.NVIDIA_API_KEY, model: MODEL }));

app.get('/api/todos', (req, res) => res.json(db.prepare('SELECT * FROM todos ORDER BY id DESC').all()));

app.post('/api/todos', async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'title wajib diisi' });

  // AI menganalisa todo (kalau API key ada)
  let category = 'Umum', priority = 'Medium', advice = '';
  const analysis = await askAI(`Analisa todo berikut. Jawab HANYA dalam format persis ini:
KATEGORI: <satu kata pilih: Kerja/Belajar/Pribadi/Rumah>
PRIORITAS: <pilih: Rendah/Medium/Tinggi>
SARAN: <satu kalimat pendek cara mengerjakannya>

TODO: ${title}`);
  if (analysis) {
    const c = analysis.match(/KATEGORI:\s*([A-Za-z]+)/i);
    const p = analysis.match(/PRIORITAS:\s*([A-Za-z]+)/i);
    const s = analysis.match(/SARAN:\s*(.+)/i);
    if (c) category = c[1];
    if (p) priority = p[1];
    if (s) advice = s[1].trim();
  }

  const r = db.prepare('INSERT INTO todos (title, category, priority, ai_advice) VALUES (?, ?, ?, ?)')
    .run(title, category, priority, advice);
  res.json(db.prepare('SELECT * FROM todos WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/todos/:id', (req, res) => {
  db.prepare('UPDATE todos SET done = 1 - done WHERE id = ?').run(req.params.id);
  res.json(db.prepare('SELECT * FROM todos WHERE id = ?').get(req.params.id));
});

app.delete('/api/todos/:id', (req, res) => {
  db.prepare('DELETE FROM todos WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Smart Todo App jalan di http://localhost:${PORT}`));
