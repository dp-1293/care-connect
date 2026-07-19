export function errorHandler(err, _req, res, _next) { console.error(err); if (err.name === 'ZodError')
    return res.status(400).json({ message: 'Validation failed', issues: err.issues }); return res.status(err.status || 500).json({ message: err.message || 'Internal server error' }); }
