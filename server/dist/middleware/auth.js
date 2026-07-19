import jwt from 'jsonwebtoken';
export function authenticate(req, res, next) { const token = req.headers.authorization?.replace('Bearer ', ''); if (!token)
    return res.status(401).json({ message: 'Authentication required' }); try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
}
catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
} }
export const authorize = (...roles) => (req, res, next) => !req.user || !roles.includes(req.user.role) ? res.status(403).json({ message: 'Insufficient permission' }) : next();
