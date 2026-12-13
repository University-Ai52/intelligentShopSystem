const jwt = require("jsonwebtoken")

const SECRET = process.env.JWT_SECRET;
const EXPIRES = process.env.JWT_EXPIRES || "7d";

exports.signToken = function (user) {
  if (!SECRET) throw new Error("JWT_SECRET must be configured");
  return jwt.sign(
    { sub: String(user._id), role: user.role },
    SECRET,
    { expiresIn: EXPIRES, algorithm: "HS256" }
  );
}

exports.verifyToken = function (token) {
  if (!SECRET) throw new Error("JWT_SECRET must be configured");
  return jwt.verify(token, SECRET, { algorithms: ["HS256"] });
}
