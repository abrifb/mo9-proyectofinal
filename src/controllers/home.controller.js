const asyncHandler = require('../utils/asyncHandler');
const homeService = require('../services/home.service');

const getHomeData = asyncHandler(async (req, res) => {
  const data = await homeService.getHomeData(req.query);

  res.status(200).json({
    ok: true,
    data
  });
});

module.exports = {
  getHomeData
};
