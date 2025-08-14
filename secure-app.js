const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const helmet = require("helmet");
const { body, query, validationResult } = require("express-validator");
const sanitizeHtml = require("sanitize-html");
const path = require("path");

const app = express();
const PORT = 3002;

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
      },
    },
  })
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

const db = new sqlite3.Database(":memory:");

// Create tables and sample data (same as vulnerable app)
db.serialize(() => {
  db.run(
    "CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, email TEXT, password TEXT)"
  );
  db.run(
    "CREATE TABLE comments (id INTEGER PRIMARY KEY, username TEXT, message TEXT, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)"
  );

  db.run(
    "INSERT INTO users (username, email, password) VALUES ('admin', 'admin@company.com', 'admin123')"
  );
  db.run(
    "INSERT INTO users (username, email, password) VALUES ('user1', 'user1@company.com', 'password')"
  );
  db.run(
    "INSERT INTO users (username, email, password) VALUES ('john', 'john@company.com', 'secret123')"
  );

  db.run(
    "INSERT INTO comments (username, message) VALUES ('admin', 'Welcome to the secure lab!')"
  );
  db.run(
    "INSERT INTO comments (username, message) VALUES ('user1', 'Testing the secure comment system')"
  );
});

// Helper function to escape HTML
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Secure route: Protected against SQL Injection
app.get(
  "/search",
  query("username")
    .trim()
    .isLength({ min: 1, max: 50 })
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage("Username must be alphanumeric with underscores/hyphens only"),
  (req, res) => {
    const errors = validationResult(req);

    if (!req.query.username) {
      return res.send(`
                <h2>User Search (Secure Version)</h2>
                <form method="GET">
                    <input type="text" name="username" placeholder="Enter username" required pattern="[a-zA-Z0-9_-]+">
                    <button type="submit">Search</button>
                </form>
                <p><em>Only alphanumeric characters, underscores, and hyphens allowed</em></p>
                <a href="/secure">Back to Secure App</a>
            `);
    }

    if (!errors.isEmpty()) {
      const errorMessages = errors
        .array()
        .map(error => error.msg)
        .join(", ");
      return res.send(`
                <h2>Validation Error</h2>
                <p style="color: red;">${escapeHtml(errorMessages)}</p>
                <a href="/search">Try Again</a>
            `);
    }

    const { username } = req.query;

    // SECURE: Using parameterized queries
    const query = "SELECT id, username, email FROM users WHERE username = ?";
    console.log(`Executing secure query with parameter: ${username}`);

    db.all(query, [username], (err, rows) => {
      if (err) {
        console.error("Database error:", err);
        return res.send(
          `<h2>Search Error</h2><p>Please try again later</p><a href="/search">Try Again</a>`
        );
      }

      let html = "<h2>Search Results</h2>";
      if (rows.length === 0) {
        html += "<p>No users found</p>";
      } else {
        html +=
          '<table border="1"><tr><th>ID</th><th>Username</th><th>Email</th></tr>';
        rows.forEach(row => {
          // SECURE: Escaping output and not showing passwords
          html += `<tr><td>${escapeHtml(String(row.id))}</td><td>${escapeHtml(
            row.username
          )}</td><td>${escapeHtml(row.email)}</td></tr>`;
        });
        html += "</table>";
      }
      html +=
        '<br><a href="/search">Search Again</a> | <a href="/secure">Back to Secure App</a>';
      res.send(html);
    });
  }
);

// Secure route: Protected against XSS
app.get("/comments", (req, res) => {
  db.all("SELECT * FROM comments ORDER BY timestamp DESC", (err, rows) => {
    if (err) {
      console.error("Database error:", err);
      return res.send(`<h2>Error</h2><p>Unable to load comments</p>`);
    }

    let html = `
            <h2>Comments (Secure Version)</h2>
            <form method="POST" action="/comments">
                <input type="text" name="username" placeholder="Your name" required maxlength="50" pattern="[a-zA-Z0-9\\s_-]+"><br><br>
                <textarea name="message" placeholder="Your comment" required rows="3" cols="50" maxlength="500"></textarea><br><br>
                <button type="submit">Post Comment</button>
            </form>
            <p><em>HTML tags will be sanitized for security</em></p>
            <hr>
            <h3>Recent Comments:</h3>
        `;

    rows.forEach(row => {
      // SECURE: Escaping HTML output
      html += `
                <div style="border: 1px solid #ccc; margin: 10px; padding: 10px;">
                    <strong>${escapeHtml(
                      row.username
                    )}</strong> <em>(${escapeHtml(row.timestamp)})</em><br>
                    ${escapeHtml(row.message)}
                </div>
            `;
    });

    html += '<br><a href="/secure">Back to Secure App</a>';
    res.send(html);
  });
});

app.post(
  "/comments",
  body("username")
    .trim()
    .isLength({ min: 1, max: 50 })
    .matches(/^[a-zA-Z0-9\s_-]+$/)
    .withMessage(
      "Username must contain only letters, numbers, spaces, underscores, and hyphens"
    ),
  body("message")
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage("Message must be between 1 and 500 characters"),
  (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const errorMessages = errors
        .array()
        .map(error => error.msg)
        .join(", ");
      return res.send(`
                <h2>Validation Error</h2>
                <p style="color: red;">${escapeHtml(errorMessages)}</p>
                <a href="/comments">Try Again</a>
            `);
    }

    let { username, message } = req.body;

    // SECURE: Sanitize HTML input
    username = sanitizeHtml(username, {
      allowedTags: [],
      allowedAttributes: {},
    });
    message = sanitizeHtml(message, { allowedTags: [], allowedAttributes: {} });

    db.run(
      "INSERT INTO comments (username, message) VALUES (?, ?)",
      [username, message],
      err => {
        if (err) {
          console.error("Database error:", err);
          return res.send(
            `<h2>Error</h2><p>Unable to post comment</p><a href="/comments">Try Again</a>`
          );
        }
        res.redirect("/comments");
      }
    );
  }
);

// Secure route: Protected against Command Injection
app.get(
  "/ping",
  query("host")
    .optional()
    .trim()
    .matches(/^[a-zA-Z0-9.-]+$/)
    .withMessage("Host must contain only letters, numbers, dots, and hyphens"),
  (req, res) => {
    if (!req.query.host) {
      return res.send(`
                <h2>Network Ping Tool (Secure Version)</h2>
                <form method="GET">
                    <input type="text" name="host" placeholder="Enter hostname or IP" required pattern="[a-zA-Z0-9.-]+">
                    <button type="submit">Ping</button>
                </form>
                <p><em>Only valid hostnames and IP addresses allowed</em></p>
                <a href="/secure">Back to Secure App</a>
            `);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors
        .array()
        .map(error => error.msg)
        .join(", ");
      return res.send(`
                <h2>Validation Error</h2>
                <p style="color: red;">${escapeHtml(errorMessages)}</p>
                <a href="/ping">Try Again</a>
            `);
    }

    const { host } = req.query;

    // SECURE: Using spawn with array arguments instead of exec
    const { spawn } = require("child_process");
    const ping = spawn("ping", ["-c", "4", host]);

    let output = "";
    let errorOutput = "";

    ping.stdout.on("data", data => {
      output += data.toString();
    });

    ping.stderr.on("data", data => {
      errorOutput += data.toString();
    });

    ping.on("close", code => {
      let html = "<h2>Ping Results</h2>";
      if (code !== 0) {
        html += `<p style="color: red;">Ping failed (exit code: ${code})</p>`;
      }
      if (errorOutput) {
        html += `<pre style="color: orange;">${escapeHtml(errorOutput)}</pre>`;
      }
      html += `<pre>${escapeHtml(output)}</pre>`;
      html +=
        '<br><a href="/ping">Ping Again</a> | <a href="/secure">Back to Secure App</a>';
      res.send(html);
    });

    ping.on("error", err => {
      res.send(`
                <h2>Ping Error</h2>
                <p>Unable to execute ping command</p>
                <a href="/ping">Try Again</a>
            `);
    });
  }
);

// Main secure app page
app.get("/secure", (req, res) => {
  res.send(`
        <h1>Secure Web Application</h1>
        <p><strong>SECURE:</strong> This application demonstrates proper security controls and input validation.</p>
        
        <h2>Security Features Implemented:</h2>
        <ul>
            <li><a href="/search">SQL Injection Protection</a> - Parameterized queries and input validation</li>
            <li><a href="/comments">XSS Protection</a> - HTML escaping and sanitization</li>
            <li><a href="/ping">Command Injection Protection</a> - Input validation and safe command execution</li>
        </ul>
        
        <h3>Security Controls:</h3>
        <ul>
            <li>Helmet.js for security headers</li>
            <li>Input validation with express-validator</li>
            <li>HTML sanitization with sanitize-html</li>
            <li>Parameterized database queries</li>
            <li>Safe command execution with spawn</li>
            <li>Content Security Policy (CSP)</li>
        </ul>
        
        <hr>
        <p><a href="/">Return to Main Menu</a></p>
        
        <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 20px auto; padding: 20px; }
            a { color: #28a745; text-decoration: none; }
            a:hover { text-decoration: underline; }
            ul { line-height: 1.6; }
        </style>
    `);
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Secure app running on http://localhost:${PORT}/secure`);
  console.log(`🛡️  Security controls enabled and input validation active`);
});

module.exports = app;
