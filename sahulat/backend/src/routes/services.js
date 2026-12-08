const router = require('express').Router();
const Service = require('../models/Service');
const { wrap } = require('../utils/helpers');

router.get('/', wrap(async (req, res) => {
  res.json(await Service.find({ active: true }).sort({ category: 1, name: 1 }));
}));

module.exports = router;
