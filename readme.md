# Input Validation Lab

## Overview

Security lab featuring vulnerable and secure versions of the same web application, demonstrating common vulnerabilities (SQL injection, XSS, command injection) and their proper remediation through input validation and security controls.

## Purpose

- Understand common web application vulnerabilities (OWASP Top 10)
- Learn proper input validation and sanitization techniques
- Compare vulnerable vs. secure coding practices side-by-side
- Practice security testing and vulnerability assessment

## Tech Stack

- Node.js + Express.js (web application framework)
- SQLite3 (in-memory database for demonstrations)
- Helmet.js (security headers and middleware)
- express-validator (input validation and sanitization)
- sanitize-html (HTML content sanitization)
- Child process (secure vs. insecure command execution)

## Features

- ✅ Three applications: main dashboard, vulnerable app, secure app
- ✅ SQL injection demonstration and parameterized query protection
- ✅ Cross-Site Scripting (XSS) with HTML escaping remediation
- ✅ Command injection with safe execution implementation
- ✅ Side-by-side vulnerability comparison interface
- ✅ Real attack vectors that match production security issues
- ✅ Professional security controls and best practices

## How to Run

```bash
# 1. Setup
mkdir input-validation-lab && cd input-validation-lab
npm init -y
npm install express sqlite3 helmet express-validator sanitize-html
npm install --save-dev nodemon

# 2. Create files (app.js, vulnerable-app.js, secure-app.js)

# 3. Start main dashboard
npm start
# Visit http://localhost:3000

# 4. Start vulnerable app (separate terminal)
npm run vulnerable
# Runs on http://localhost:3001/vulnerable

# 5. Start secure app (separate terminal)
npm run secure
# Runs on http://localhost:3002/secure

# 6. Test vulnerabilities:
# SQL Injection: admin' OR '1'='1
# XSS: <script>alert('XSS')</script>
# Command Injection: google.com; ls -la
```

## Stretch Goals

- [ ] File upload vulnerabilities and secure implementations
- [ ] Session management attacks (fixation, hijacking) and protection
- [ ] CSRF (Cross-Site Request Forgery) demonstration and prevention
- [ ] Authentication bypass scenarios and secure authentication flows
- [ ] Rate limiting and brute force protection mechanisms
- [ ] Integration with security scanning tools (OWASP ZAP, Burp Suite)

## What I Learned

- Common web application vulnerabilities and attack vectors (SQL injection, XSS, command injection)
- Input validation techniques using express-validator for comprehensive data sanitization
- Parameterized database queries to prevent SQL injection attacks
- HTML escaping and sanitization to prevent Cross-Site Scripting
- Secure command execution patterns to prevent command injection
- Security headers implementation with Helmet.js and Content Security Policy
- Defensive programming principles and security-by-design methodology
# input-validation
