const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3001;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

const db = new sqlite3.Database(":memory:");

// Create tables and sample data
db.serialize(() => {
  db.run(
    "CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, email TEXT, password TEXT)"
  );
  db.run(
    "CREATE TABLE comments (id INTEGER PRIMARY KEY, username TEXT, message TEXT, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)"
  );

  // Insert sample users
  db.run(
    "INSERT INTO users (username, email, password) VALUES ('admin', 'admin@company.com', 'admin123')"
  );
  db.run(
    "INSERT INTO users (username, email, password) VALUES ('user1', 'user1@company.com', 'password')"
  );
  db.run(
    "INSERT INTO users (username, email, password) VALUES ('john', 'john@company.com', 'secret123')"
  );

  // Insert sample comments
  db.run(
    "INSERT INTO comments (username, message) VALUES ('admin', 'Welcome to the security lab!')"
  );
  db.run(
    "INSERT INTO comments (username, message) VALUES ('user1', 'Testing the comment system')"
  );
});

// Vulnerable route: SQL Injection
app.get("/search", (req, res) => {
  const { username } = req.query;

  if (!username) {
    return res.send(`
            <h2>User Search (Vulnerable to SQL Injection)</h2>
            <form method="GET">
                <input type="text" name="username" placeholder="Enter username" required>
                <button type="submit">Search</button>
            </form>
            <p><em>Try searching for: admin' OR '1'='1</em></p>
            <a href="/vulnerable">Back to Vulnerable App</a>
        `);
  }

  // VULNERABILITY: Direct string concatenation in SQL query
  const query = `SELECT * FROM users WHERE username = '${username}'`;
  console.log(`Executing query: ${query}`);

  db.all(query, (err, rows) => {
    if (err) {
      return res.send(
        `<h2>Database Error</h2><p>${err.message}</p><a href="/search">Try Again</a>`
      );
    }

    let html = "<h2>Search Results</h2>";
    if (rows.length === 0) {
      html += "<p>No users found</p>";
    } else {
      html +=
        '<table border="1"><tr><th>ID</th><th>Username</th><th>Email</th><th>Password</th></tr>';
      rows.forEach(row => {
        html += `<tr><td>${row.id}</td><td>${row.username}</td><td>${row.email}</td><td>${row.password}</td></tr>`;
      });
      html += "</table>";
    }
    html +=
      '<br><a href="/search">Search Again</a> | <a href="/vulnerable">Back to Vulnerable App</a>';
    res.send(html);
  });
});

// Vulnerable route: XSS (Cross-Site Scripting)
app.get("/comments", (req, res) => {
  db.all("SELECT * FROM comments ORDER BY timestamp DESC", (err, rows) => {
    if (err) {
      return res.send(`<h2>Error</h2><p>${err.message}</p>`);
    }

    let html = `
            <h2>Comments (Vulnerable to XSS)</h2>
            <form method="POST" action="/comments">
                <input type="text" name="username" placeholder="Your name" required><br><br>
                <textarea name="message" placeholder="Your comment" required rows="3" cols="50"></textarea><br><br>
                <button type="submit">Post Comment</button>
            </form>
            <p><em>Try posting: &lt;script&gt;alert('XSS Attack!')&lt;/script&gt;</em></p>
            <hr>
            <h3>Recent Comments:</h3>
        `;

    rows.forEach(row => {
      // VULNERABILITY: Direct output without escaping HTML
      html += `
                <div style="border: 1px solid #ccc; margin: 10px; padding: 10px;">
                    <strong>${row.username}</strong> <em>(${row.timestamp})</em><br>
                    ${row.message}
                </div>
            `;
    });

    html += '<br><a href="/vulnerable">Back to Vulnerable App</a>';
    res.send(html);
  });
});

app.post("/comments", (req, res) => {
  const { username, message } = req.body;

  // VULNERABILITY: No input validation or sanitization
  db.run(
    "INSERT INTO comments (username, message) VALUES (?, ?)",
    [username, message],
    err => {
      if (err) {
        return res.send(`<h2>Error</h2><p>${err.message}</p>`);
      }
      res.redirect("/comments");
    }
  );
});

// Vulnerable route: Command Injection
app.get("/ping", (req, res) => {
  const { host } = req.query;

  if (!host) {
    return res.send(`
            <h2>Network Ping Tool (Vulnerable to Command Injection)</h2>
            <form method="GET">
                <input type="text" name="host" placeholder="Enter hostname or IP" required>
                <button type="submit">Ping</button>
            </form>
            <p><em>Try: google.com; cat /etc/passwd</em></p>
            <a href="/vulnerable">Back to Vulnerable App</a>
        `);
  }

  // VULNERABILITY: Direct command execution without validation
  const { exec } = require("child_process");
  const command = `ping -c 4 ${host}`;
  console.log(`Executing command: ${command}`);

  exec(command, (error, stdout, stderr) => {
    let html = "<h2>Ping Results</h2>";
    if (error) {
      html += `<pre style="color: red;">${error.message}</pre>`;
    }
    if (stderr) {
      html += `<pre style="color: orange;">${stderr}</pre>`;
    }
    html += `<pre>${stdout}</pre>`;
    html +=
      '<br><a href="/ping">Ping Again</a> | <a href="/vulnerable">Back to Vulnerable App</a>';
    res.send(html);
  });
});

// Main vulnerable app page
app.get("/vulnerable", (req, res) => {
  res.send(`
        <h1>Vulnerable Web Application</h1>
        <p><strong>WARNING:</strong> This application contains intentional security vulnerabilities for educational purposes.</p>
        
        <h2>Available Vulnerabilities:</h2>
        <ul>
            <li><a href="/search">SQL Injection Demo</a> - Search users with vulnerable query</li>
            <li><a href="/comments">XSS Demo</a> - Comment system without input sanitization</li>
            <li><a href="/ping">Command Injection Demo</a> - Network ping tool with command execution</li>
        </ul>
        
        <hr>
        <p><a href="/">Return to Main Menu</a></p>
        
        <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 20px auto; padding: 20px; }
            a { color: #007bff; text-decoration: none; }
            a:hover { text-decoration: underline; }
            ul { line-height: 1.6; }
        </style>
    `);
});

// Start server
app.listen(PORT, () => {
  console.log(
    `🚨 Vulnerable app running on http://localhost:${PORT}/vulnerable`
  );
  console.log(`⚠️  WARNING: This application is intentionally vulnerable!`);
});

module.exports = app;
