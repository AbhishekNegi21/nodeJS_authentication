const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  // extracting the authorization property from request.header
  const authHeader = req.headers["authorization"];
  // && checks if A is false return A else return B, so if there is a token the split method
  // will be executed
  // const token = authHeader && authHeader.split(" ")[1];
  const token = authHeader?.startsWith("Bearer")
    ? authHeader.split(" ")[1]
    : undefined;

  if (!token) {
    // 401 is used to denote UNAUTHORIZED ERROR
    return res.status(401).json({
      success: false,
      message: "Access denied. No token provided. Please login to continue",
    });
  }

  // decode the token
  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
    // attaching the user info to the request handler
    req.userInfo = decodedToken;
    next();
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "An error occured. Please try again",
    });
  }
}

module.exports = authMiddleware;
