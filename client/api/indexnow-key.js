export default function handler(req, res) {
  const key = process.env.INDEXNOW_KEY;
  if (!key || req.query.key !== key) {
    return res.status(404).send('Not found.');
  }

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.status(200).send(key);
}
