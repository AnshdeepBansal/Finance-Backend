function paginate(page = 1, limit = 20) {
  const safePage = Number(page) > 0 ? Number(page) : 1;
  const safeLimit = Number(limit) > 0 ? Number(limit) : 20;

  return {
    skip: (safePage - 1) * safeLimit,
    take: safeLimit,
  };
}

module.exports = { paginate };