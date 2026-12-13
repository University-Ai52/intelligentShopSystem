const {verifyToken } = require("../lib/token.js")
const User = require("../models/user.js")

exports.auth = async function (req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Authentication required" });

    let payload;
    try {
        payload = verifyToken(token);
    } catch {
        return res.status(401).json({ message: "Invalid token" });
    }

    if (
        !payload ||
        typeof payload !== "object" ||
        typeof payload.sub !== "string" ||
        typeof payload.exp !== "number"
    ) {
        return res.status(401).json({ message: "Invalid token" });
    }
    if (!/^[a-f\d]{24}$/i.test(payload.sub)) {
        return res.status(401).json({ message: "Invalid token" });
    }

    try {
        const user = await User.findById(payload.sub);
        if (!user || !user.isActive) return res.status(401).json({ message: "Invalid token" });
        req.user = user;
        return next();
    } catch (error) {
        return next(error);
    }
}

exports.requireAdmin = function (req, res, next) {
    if (!req.user) return res.status(401).json({ message: "Authentication required" });
    if (req.user.role !== "admin") return res.status(403).json({ message: "Admin only" });
    next();
}
