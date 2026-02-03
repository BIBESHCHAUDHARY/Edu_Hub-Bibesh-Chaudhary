import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
}
export function requireAdmin(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token provided" });
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "No token provided" });
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (!decoded.userId || !decoded.role) {
            return res.status(401).json({ message: "Invalid token payload" });
        }
        const role = decoded.role;
        if (role !== "admin" && role !== "ADMIN") {
            return res.status(403).json({ message: "Access denied" });
        }
        req.user = {
            userId: decoded.userId,
            role: "admin",
        };
        next();
    }
    catch (error) {
        console.error(error);
        return res.status(401).json({ message: "Invalid token" });
    }
}
//# sourceMappingURL=require-admin.js.map