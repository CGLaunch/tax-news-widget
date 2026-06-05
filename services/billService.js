const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 86400 });

const getMockFederalBill = () => {
  return {
    title: 'Tax Fairness and Economic Growth Act of 2024',
    number: 'H.R. 5555',
    introducedDate: '2024-01-15',
    latestAction: 'Referred to Committee on Ways and Means',
    summary: 'A bill to reform the federal tax code, including changes to corporate tax rates and individual deductions.',
    url: 'https://congress.gov/bill/118/hr/5555',
    status: 'active'
  };
};

const getMockArkansasBill = () => {
  return {
    title: 'Arkansas Tax Reform and Economic Development Act',
    number: 'HB 2847',
    introducedDate: '2024-02-01',
    latestAction: 'Passed Committee',
    summary: 'An act to reform state tax policy and provide economic development incentives.',
    url: 'https://www.arkleg.state.ar.us/Bills/Detail?q=HB2847',
    status: 'active'
  };
};

const getFederalTaxBill = async () => {
  const cacheKey = 'federal_tax_bill';
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const bill = getMockFederalBill();
  cache.set(cacheKey, bill);
  return bill;
};

const getArkansasTaxBill = async () => {
  const cacheKey = 'arkansas_tax_bill';
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const bill = getMockArkansasBill();
  cache.set(cacheKey, bill);
  return bill;
};

module.exports = {
  getFederalTaxBill,
  getArkansasTaxBill
};
