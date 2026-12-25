const jwt = require('jsonwebtoken');

const middleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token is required (Bearer token)' });
  }

  const token = authHeader.split(' ')[1];
  try {
    if (!process.env.SECRET_KEY) {
      return res.status(500).json({ message: 'Server authentication is not configured' });
    }
    req.user = jwt.verify(token, process.env.SECRET_KEY);
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const ownerMiddleware = (req, res, next) => {
  if (req.user?.role !== 'owner') {
    return res.status(403).json({ message: 'Only owners can access this resource' });
  }
  next();
};

const borrowerMiddleware = (req, res, next) => {
  if (req.user?.role !== 'borrower') {
    return res.status(403).json({ message: 'Only borrowers can access this resource' });
  }
  next();
};

module.exports = { middleware, ownerMiddleware, borrowerMiddleware };
