const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const doesExist = (username) => {
  let name = users.filter((user) => {
    return user.username === username;
  });
  return name.length > 0;
};

public_users.post("/register", (req, res) => {
  const username = req.query.username;
  const password = req.query.password;
  if (username && password) {
    if (!doesExist(username)) {
      users.push({ "username": username, "password": password });
      return res.send("User successfully registered!");
    } else {
      return res.send("Username already exists!");
    }
  }
  return res.send("Unable to register user");
});

// ==========================================
// ASYNC GET ROUTES
// ==========================================

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
  try {
    // Simulate a database call with a Promise
    const getBooks = () => {
      return new Promise((resolve, reject) => {
        if (books) {
          resolve(books);
        } else {
          reject("Books not found");
        }
      });
    };

    const bookList = await getBooks();
    return res.send(JSON.stringify(bookList, null, 2));
  } catch (err) {
    return res.status(500).json({ message: err });
  }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
  try {
    const isbn = req.params.isbn;
    
    const getByIsbn = () => {
      return new Promise((resolve, reject) => {
        if (books[isbn]) {
          resolve(books[isbn]);
        } else {
          reject("Book not found");
        }
      });
    };

    const book = await getByIsbn();
    return res.send(book);
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  try {
    const author = req.params.author.replace(/\+/g, ' ');
    
    const getByAuthor = () => {
      return new Promise((resolve, reject) => {
        let result = {};
        for (let id in books) {
          if (books[id].author === author) {
            result[id] = books[id];
          }
        }
        // If result is empty, reject
        if (Object.keys(result).length > 0) {
          resolve(result);
        } else {
          reject("No books found by this author");
        }
      });
    };

    const foundBooks = await getByAuthor();
    return res.send(foundBooks);
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
  try {
    const title = req.params.title.replace(/\+/g, ' ');
    
    const getByTitle = () => {
      return new Promise((resolve, reject) => {
        for (let id in books) {
          if (books[id].title === title) {
            resolve(books[id]);
          }
        }
        reject("No book found with this title");
      });
    };

    const book = await getByTitle();
    return res.send(book);
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

// Get book review
public_users.get('/review/:isbn', async function (req, res) {
  try {
    const isbn = req.params.isbn;
    
    const getReviews = () => {
      return new Promise((resolve, reject) => {
        if (books[isbn] && books[isbn].reviews) {
          resolve(books[isbn].reviews);
        } else {
          reject("No reviews found or book does not exist");
        }
      });
    };

    const reviews = await getReviews();
    return res.send(reviews);
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

module.exports.general = public_users;