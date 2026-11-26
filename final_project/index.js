const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session')
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.use(express.json());

app.use("/customer",session({secret:"fingerprint_customer",resave: true, saveUninitialized: true}))

app.use("/customer/auth/*", function auth(req,res,next){
//Write the authenication mechanism here
// Check if session exists and has a token
  if (!req.session.authorization) {
    return res.status(401).json({ message: "User not logged in" });
  }
  
  const token = req.session.authorization['access_token'];
  
  // Verify the token using JWT
  jwt.verify(token, 'access', (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "User not authenticated" });
    }
    // Token is valid! Attach the decoded data to the request
    req.user = decoded;
    next(); // Proceed to the route handler
  });
});
 
const PORT =5001;

app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.listen(PORT,()=>console.log("Server is running"));
