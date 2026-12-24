module.exports = (app, q, fail, bcrypt) => {
  const linked = async (a, b) => (await q("SELECT id FROM requests WHERE status='accepted' AND ((sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?))", [a, b, b, a])).length;

  app.get('/api/extra', async (req, res) => {
    const me = req.session.uid;
    const [account] = await q('SELECT email FROM users WHERE id=?', [me]);
    res.json({
      account,
      profiles: await q('SELECT * FROM profiles'),
      messages: await q('SELECT * FROM messages WHERE ? IN (sender_id,receiver_id) ORDER BY id', [me]),
      reviews: await q('SELECT v.*, u.name reviewer FROM reviews v JOIN users u ON u.id=v.reviewer_id')
    });
  });

  // Messages
  app.post('/api/messages', async (req, res) => {
    const me = req.session.uid, to = Number(req.body.to), body = String(req.body.body || '').trim();
    if (!body || !await linked(me, to)) return fail(res, 'You can message only accepted matches');
    await q('INSERT INTO messages(sender_id,receiver_id,body) VALUES(?,?,?)', [me, to, body.slice(0, 1000)]);
    res.json({});
  });

  // Reviews
  app.post('/api/reviews', async (req, res) => {
    const me = req.session.uid, stars = Number(req.body.stars);
    const [s] = await q("SELECT r.sender_id a, r.receiver_id b FROM sessions s JOIN requests r ON r.id=s.request_id WHERE s.id=? AND s.status='completed'", [req.body.session_id || 0]);
    if (!s || ![s.a, s.b].includes(me) || ![1, 2, 3, 4, 5].includes(stars)) return fail(res, 'This session cannot be reviewed');
    await q('REPLACE INTO reviews VALUES(?,?,?,?,?)', [req.body.session_id, me, s.a === me ? s.b : s.a, stars, String(req.body.body || '').slice(0, 500)]);
    res.json({});
  });

  // Profile
  app.post('/api/profile', async (req, res) => {
    const b = req.body, link = v => /^https?:\/\//i.test(v || '') ? v.slice(0, 200) : '';
    await q('REPLACE INTO profiles VALUES(?,?,?,?,?,?)', [req.session.uid, String(b.about || '').slice(0, 500),
      link(b.github), link(b.blog), link(b.video), String(b.availability || '').slice(0, 200)]);
    res.json({});
  });

  // Settings
  app.post('/api/account', async (req, res) => {
    const { name, password } = req.body, me = req.session.uid;
    if (name?.trim()) await q('UPDATE users SET name=? WHERE id=?', [name.trim(), me]);
    if (password) {
      if (password.length < 6) return fail(res, 'Password needs 6+ characters');
      await q('UPDATE users SET password=? WHERE id=?', [await bcrypt.hash(password, 10), me]);
    }
    res.json({});
  });

  // Skill edit
  app.put('/api/skills/:id', async (req, res) => {
    const name = String(req.body.name || '').trim();
    if (name) await q('UPDATE IGNORE skills SET name=? WHERE id=? AND user_id=?', [name.slice(0, 60), req.params.id, req.session.uid]);
    res.json({});
  });
};