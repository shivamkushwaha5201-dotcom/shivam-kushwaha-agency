import express from 'express';
import serverless from 'serverless-http';
import portfolioApi from '../../api/index';

const app = express();

// Netlify may forward either the public path or the rewritten function path.
app.use((req, res) => {
  const match = req.path.match(/^\/(?:api|\.netlify\/functions\/portfolio)(?:\/(.*))?$/);
  if (!match || !match[1]) {
    res.status(404).json({ error: 'Not found.' });
    return;
  }
  req.query.route = match[1];
  portfolioApi(req, res);
});

export const handler = serverless(app);
