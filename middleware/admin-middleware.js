function isAdminUser(req, res, next) {
  if (req.userInfo.role !== "admin") {
    // 403 is used to denote GRANT ACCESS
    res.status(403).json({
      success: false,
      message: "Access denied. Admin rights required",
    });
  }

  next();
}

module.exports = isAdminUser;
