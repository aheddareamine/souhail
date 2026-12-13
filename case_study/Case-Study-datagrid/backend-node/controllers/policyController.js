// HTTP layer: read the request, call the service, shape the response.
// No file access or business rules here.
const policyService = require('../services/policyService');

exports.getAll = async (req, res, next) => {
  try {
    const policies = await policyService.listPolicies();
    res.status(200).json({ count: policies.length, data: policies });
  } catch (err) {
    next(err); // delegate to the central error handler
  }
};
