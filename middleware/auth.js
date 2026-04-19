const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization token is missing." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "development-secret");
    req.user = decoded;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: "Token is invalid or expired." });
  }
};

module.exports = authMiddleware;
