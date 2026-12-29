const express = require('express');
const natural = require('natural');
const pino = require('pino');

const logger = pino();
const app = express();
const port = process.env.PORT || 3000;

const tokenizer = new natural.WordTokenizer();
const analyzer = new natural.SentimentAnalyzer('English', natural.PorterStemmer, 'afinn');

// POST /sentiment?sentence=... - classify a sentence
app.post('/sentiment', (req, res) => {
  const { sentence } = req.query;
  const words = typeof sentence === 'string' ? tokenizer.tokenize(sentence) : [];
  if (words.length === 0) {
    return res.status(400).json({ error: 'No sentence provided' });
  }

  const sentimentScore = analyzer.getSentiment(words);
  let sentiment = 'neutral';
  if (sentimentScore < 0) sentiment = 'negative';
  else if (sentimentScore > 0.33) sentiment = 'positive';

  res.json({ sentimentScore, sentiment });
});

app.listen(port, () => logger.info(`Sentiment service running on port ${port}`));
