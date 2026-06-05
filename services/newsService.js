const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 3600 });

const IMPORTANCE_KEYWORDS = {
  critical: ['corporate tax rate', 'tax reform', 'irs reform', 'estate tax', 'capital gains tax', 'tax code change'],
  high: ['federal tax', 'tax bill', 'tax increase', 'tax cut', 'deduction change', 'filing deadline', 'tax deadline'],
  medium: ['tax proposal', 'congress', 'senate', 'treasury', 'irs guidance', 'audit'],
  low: ['tax tip', 'tax planning', 'state tax', 'local tax']
};

const ARKANSAS_KEYWORDS = [
  'arkansas', 'ar tax', 'arkansas tax', 'arkansas revenue', 'little rock'
];

const calculateImportanceScore = (headline, description) => {
  const text = `${headline} ${description}`.toLowerCase();
  let score = 0;

  IMPORTANCE_KEYWORDS.critical.forEach(keyword => {
    if (text.includes(keyword)) score += 100;
  });

  IMPORTANCE_KEYWORDS.high.forEach(keyword => {
    if (text.includes(keyword)) score += 50;
  });

  IMPORTANCE_KEYWORDS.medium.forEach(keyword => {
    if (text.includes(keyword)) score += 25;
  });

  IMPORTANCE_KEYWORDS.low.forEach(keyword => {
    if (text.includes(keyword)) score += 5;
  });

  return score;
};

const isArkansasRelevant = (headline, description) => {
  const text = `${headline} ${description}`.toLowerCase();
  return ARKANSAS_KEYWORDS.some(keyword => text.includes(keyword));
};

const getMockNews = () => {
  return [
    {
      title: 'Corporate Tax Rate Reform Proposal Gains Traction in Congress',
      description: 'A new proposal to increase the corporate tax rate is being debated in Congress with significant implications',
      url: 'https://cnbc.com/example1',
      publishedAt: new Date().toISOString(),
      source: { name: 'CNBC' }
    },
    {
      title: 'IRS Announces New Audit Guidelines for High-Income Earners',
      description: 'The IRS has released updated guidelines for auditing high-income taxpayers',
      url: 'https://cnbc.com/example2',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      source: { name: 'CNBC' }
    },
    {
      title: 'Arkansas Passes New State Tax Credits for Small Businesses',
      description: 'The Arkansas legislature has approved new tax credits aimed at supporting small businesses',
      url: 'https://cnbc.com/example3',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      source: { name: 'CNBC' }
    },
    {
      title: 'Capital Gains Tax Changes Expected in New Tax Bill',
      description: 'Lawmakers are considering significant changes to capital gains tax treatment',
      url: 'https://cnbc.com/example4',
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
      source: { name: 'CNBC' }
    },
    {
      title: 'Estate Tax Exemption Updates Announced',
      description: 'New guidance on estate tax exemptions provides clarity for high-net-worth individuals',
      url: 'https://cnbc.com/example5',
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
      source: { name: 'CNBC' }
    }
  ];
};

const getSmartRankedNews = async (includeArkansas = false) => {
  const cacheKey = `news_${includeArkansas ? 'all' : 'federal'}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  let articles = getMockNews();

  const scoredArticles = articles.map(article => ({
    ...article,
    importanceScore: calculateImportanceScore(article.title, article.description || ''),
    isArkansas: isArkansasRelevant(article.title, article.description || ''),
    ageHours: (Date.now() - new Date(article.publishedAt).getTime()) / 3600000
  }));

  if (!includeArkansas) {
    scoredArticles.forEach(a => {
      if (a.isArkansas) a.importanceScore *= 0.5;
    });
  }

  const rankedArticles = scoredArticles
    .map(article => ({
      ...article,
      finalScore: article.importanceScore + (Math.max(0, 48 - article.ageHours) * 2)
    }))
    .sort((a, b) => b.finalScore - a.finalScore)
    .slice(0, 15)
    .map(({ importanceScore, finalScore, ageHours, ...article }) => ({
      ...article,
      isBreakingNews: article.ageHours < 2 && article.importanceScore > 50
    }));

  cache.set(cacheKey, rankedArticles);
  return rankedArticles;
};

module.exports = {
  getSmartRankedNews
};
