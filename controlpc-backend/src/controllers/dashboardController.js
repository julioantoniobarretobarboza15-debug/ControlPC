const dashboardService = require('../services/dashboardService');
const asyncHandler = require('../utils/asyncHandler');

const visaoGeral = asyncHandler(async (req, res) => {
  res.json(await dashboardService.visaoGeral());
});

module.exports = { visaoGeral };
