const jwt = require('jsonwebtoken');


const jwtAuthMiddleware = (req, res, next) => {

    //First check request headers has authorization or not
    const authorization = req.headers.authorization;
    if(!authorization){
        return res.status(401).json({error: 'Token not found'});
    }

    //Extract token from request header
    const token = req.headers.authorization.split(' ')[1]; //Assuming Bearer token

    if(!token){
        return res.status(401).json({error: 'Unauthorized'});
    }

    try {
        //Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        //Attach decoded user info to request object
        req.user = decoded; 

        //Proceed to next middleware or route handler
        next(); 
    } catch (err) {
        return res.status(401).json({error: 'Invalid token'});
    }
}

//Function to generate JWT token
const generateToken = (userData) => {
    //Generate JWT token with user data
    return jwt.sign(userData, process.env.JWT_SECRET, {expiresIn: '50h'});
}

module.exports = {jwtAuthMiddleware, generateToken};