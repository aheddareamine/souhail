// Business-logic layer. Today it only forwards to the repository, but this is
// where filtering, validation rules and computations (e.g. premium stats) go.
const policyRepository = require('../repositories/policyRepository');

const listPolicies = async () => policyRepository.findAll();

module.exports = { listPolicies };
