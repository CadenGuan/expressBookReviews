const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => { 
  let usr = users.filter((user) => { return user.username === username; });
  return usr.length > 0;
}

const authenticatedUser = (username, password) => { 
  if (isValid(username)) {
    for (let id in users) {
      if (users[id].username === username && users[id].password === password) {
        return true;
      }
    }
  }
  return false;
};

// Only registered users can login
regd_users.post("/login", (req, res) => {
  const username = req.query.username;
  const password = req.query.password;
  
  if (!username || !password) {
    return res.status(400).send("Error logging in!");
  }

  if (authenticatedUser(username, password)) {
    let access_token = jwt.sign({ data: password }, 'access', { expiresIn: 60 * 60 });

    req.session.authorization = {
      access_token,
      username
    }
    return res.status(200).send("User successfully logged in");
  } else {
    return res.status(401).send("Invalid login");
  }
});

// Task 8: Add or Modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review; 
  
  // We don't need verifyJWT here because index.js already did it!
  // But we still access the session to get the username.
  const username = req.session.authorization.username; 
  
  if (!review) {
    return res.status(400).json({ message: "Review text is required" });
  }

  if (books[isbn]) {
    books[isbn].reviews[username] = review;
    return res.status(200).json({ 
      message: `Review for ISBN ${isbn} successfully posted/modified by ${username}` 
    });
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});

// Task 9: Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization.username;

  if (books[isbn]) {
    if (books[isbn].reviews[username]) {
      delete books[isbn].reviews[username];
      return res.status(200).json({ 
        message: `Review for ISBN ${isbn} deleted successfully for user ${username}` 
      });
    } else {
      return res.status(404).json({ message: "You have not reviewed this book" });
    }
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;