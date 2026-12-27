const express = require('express'), session = require('express-session');
const bcrypt = require('bcryptjs'), mysql = require('mysql2/promise');

const db = mysql.createPool({ host: 'localhost', user: 'root', password: process.env.DB_PASSWORD || '23ToMa@#', database: 'skillexchange_project', dateStrings: true });
const q = async (sql, p = []) => (await db.execute(sql, p))[0];

const app = express();
app.use(express.json(), express.static('public'));
app.use(session({ secret: process.env.SECRET || 'dev-secret', resave: false, saveUninitialized: false, cookie: { sameSite: 'lax' } }));
const fail = (res, msg, code = 400) => res.status(code).json({ error: msg });

// Signup, login, logout
app.post('/api/register', async (req, res) => {
  const { name, email, university = '', department = '', password } = req.body;
  if (!name || !email || !password || password.length < 6) return fail(res, 'Name, email and a 6+ character password are required');
  if ((await q('SELECT id FROM users WHERE email=?', [email])).length) return fail(res, 'This email already has an account');
  const r = await q('INSERT INTO users(name,email,university,department,password) VALUES(?,?,?,?,?)',
    [name, email, university, department, await bcrypt.hash(password, 10)]);
  req.session.uid = r.insertId;
  res.json({});
});
app.post('/api/login', async (req, res) => {
  const [u] = await q('SELECT * FROM users WHERE email=?', [req.body.email || '']);
  if (!u || !await bcrypt.compare(req.body.password || '', u.password)) return fail(res, 'Wrong email or password', 401);
  req.session.uid = u.id;
  res.json({});
});
app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({})));


app.use('/api', (req, res, next) => req.session.uid ? next() : fail(res, 'Log in first', 401));

app.get('/api/data', async (req, res) => {
  const me = req.session.uid;
  const [user] = await q('SELECT id,name,university,department FROM users WHERE id=?', [me]);
  const skills = await q('SELECT * FROM skills WHERE user_id=?', [me]);
  const others = await q('SELECT id,name,university,department FROM users WHERE id<>?', [me]);
  const all = await q('SELECT * FROM skills WHERE user_id<>?', [me]);
  others.forEach(o => o.skills = all.filter(s => s.user_id === o.id));
  const requests = await q(`SELECT r.*, a.name sender, b.name receiver FROM requests r
    JOIN users a ON a.id=r.sender_id JOIN users b ON b.id=r.receiver_id WHERE ? IN (r.sender_id,r.receiver_id)`, [me]);
  const sessions = await q(`SELECT s.*, r.want, r.offer, IF(r.sender_id=?,b.name,a.name) partner FROM sessions s
    JOIN requests r ON r.id=s.request_id JOIN users a ON a.id=r.sender_id JOIN users b ON b.id=r.receiver_id
    WHERE ? IN (r.sender_id,r.receiver_id)`, [me, me]);
  res.json({ user, skills, others, requests, sessions });
});

// Skills
app.post('/api/skills', async (req, res) => {
  const { name, type, level } = req.body;
  if (!name?.trim()) return fail(res, 'Write a skill name');
  await q('INSERT IGNORE INTO skills(user_id,name,type,level) VALUES(?,?,?,?)', [req.session.uid, name.trim(), type, level]);
  res.json({});
});
app.delete('/api/skills/:id', async (req, res) => {
  await q('DELETE FROM skills WHERE id=? AND user_id=?', [req.params.id, req.session.uid]);
  res.json({});
});

// Requests
app.post('/api/requests', async (req, res) => {
  const me = req.session.uid;
  const [want] = await q("SELECT * FROM skills WHERE id=? AND type='teach' AND user_id<>?", [req.body.skill_id || 0, me]);
  const mine = await q("SELECT name FROM skills WHERE user_id=? AND type='teach'", [me]);
  if (!want || !mine.length) return fail(res, 'Add a skill you can teach in My skills first');
  const dup = await q("SELECT id FROM requests WHERE sender_id=? AND receiver_id=? AND want=? AND status='pending'", [me, want.user_id, want.name]);
  if (dup.length) return fail(res, 'You already sent this request');
  await q('INSERT INTO requests(sender_id,receiver_id,want,offer) VALUES(?,?,?,?)',
    [me, want.user_id, want.name, mine.map(s => s.name).join(', ').slice(0, 60)]);
  res.json({});
});
app.post('/api/requests/:id', async (req, res) => {
  const status = req.body.status === 'accepted' ? 'accepted' : 'rejected';
  const r = await q("UPDATE requests SET status=? WHERE id=? AND receiver_id=? AND status='pending'", [status, req.params.id, req.session.uid]);
  if (r.affectedRows && status === 'accepted') await q('INSERT INTO sessions(request_id) VALUES(?)', [req.params.id]);
  res.json({});
});

// Sessions
app.post('/api/sessions/:id', async (req, res) => {
  const { starts_at, place, status = 'upcoming' } = req.body;
  await q(`UPDATE sessions s JOIN requests r ON r.id=s.request_id SET s.status=?, s.starts_at=COALESCE(?,s.starts_at),
    s.place=COALESCE(?,s.place) WHERE s.id=? AND ? IN (r.sender_id,r.receiver_id)`,
    [status, starts_at || null, place || null, req.params.id, req.session.uid]);
  res.json({});
});

require('./routes')(app, q, fail, bcrypt);
app.use((err, req, res, next) => { console.error(err); fail(res, 'Server error. Check the terminal.', 500); });
app.listen(3000, () => console.log('http://localhost:3000'));