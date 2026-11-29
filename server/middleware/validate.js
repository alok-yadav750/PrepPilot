const { validationResult } = require('express-validator');

// express-validator ke rules fail hon to 400 error bhejta hai
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array().map((e) => e.msg).join(', '));
  }
  next();
};

module.exports = validate;
