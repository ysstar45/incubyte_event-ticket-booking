function isPositiveInteger(value) {
  return Number.isInteger(value) && value >= 1;
}

module.exports = { isPositiveInteger };
