import jwt from 'jsonwebtoken';

const protect = (req, res, next) => {
  let token;
  console.log(req.headers.authorization);


  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWTSECRETKEY);
    req.user = 
    {
      id : decoded.id,
      role : decoded.role,
      email : decoded.email,
    };
    console.log("userid :",req.user)
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token invalid' });
  }
};

// module.exports = protect;
export default protect;