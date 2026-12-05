const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  // 401 Unauthorized. The client is unauthenticated and must provide
  // valid credentials to access the requested resource.
  return res.sendStatus(401);
};

export { ensureAuthenticated };
