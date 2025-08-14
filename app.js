const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.static("public"));

// Main comparison page
app.get("/", (req, res) => {
  res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Input Validation Lab</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    max-width: 1000px;
                    margin: 0 auto;
                    padding: 20px;
                    background-color: #f5f5f5;
                }
                .container {
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                .apps {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 30px;
                    margin-top: 30px;
                }
                .app-card {
                    padding: 20px;
                    border-radius: 8px;
                    text-align: center;
                }
                .vulnerable {
                    background-color: #ffe6e6;
                    border: 2px solid #ff4444;
                }
                .secure {
                    background-color: #e6ffe6;
                    border: 2px solid #44aa44;
                }
                .btn {
                    display: inline-block;
                    padding: 12px 24px;
                    margin: 10px;
                    border-radius: 5px;
                    text-decoration: none;
                    font-weight: bold;
                    transition: background-color 0.3s;
                }
                .btn-danger {
                    background-color: #ff4444;
                    color: white;
                }
                .btn-danger:hover {
                    background-color: #cc3333;
                }
                .btn-success {
                    background-color: #44aa44;
                    color: white;
                }
                .btn-success:hover {
                    background-color: #339933;
                }
                .feature-list {
                    text-align: left;
                    margin: 20px 0;
                }
                .feature-list li {
                    margin: 8px 0;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Input Validation Security Lab</h1>
                <p><strong>Author:</strong> Raymond Nwambuonwo</p>

                
                <p>This lab demonstrates the difference between vulnerable and secure web application development. 
                Both applications have identical functionality but different security implementations.</p>
                
                <div class="apps">
                    <div class="app-card vulnerable">
                        <h2>Vulnerable Application</h2>
                        <p><strong>WARNING:</strong> Contains intentional security flaws</p>
                        
                        <div class="feature-list">
                            <h3>Vulnerabilities Demonstrated:</h3>
                            <ul>
                                <li>SQL Injection in user search</li>
                                <li>Cross-Site Scripting (XSS) in comments</li>
                                <li>Command Injection in ping tool</li>
                                <li>No input validation or sanitization</li>
                                <li>Direct database query concatenation</li>
                            </ul>
                        </div>
                        
                        <a href="http://localhost:3001/vulnerable" class="btn btn-danger" target="_blank">
                            Launch Vulnerable App
                        </a>
                        <p><em>Port 3001</em></p>
                    </div>
                    
                    <div class="app-card secure">
                        <h2>Secure Application</h2>
                        <p><strong>SECURE:</strong> Implements proper security controls</p>
                        
                        <div class="feature-list">
                            <h3>Security Features:</h3>
                            <ul>
                                <li>Parameterized SQL queries</li>
                                <li>HTML escaping and sanitization</li>
                                <li>Input validation with express-validator</li>
                                <li>Helmet.js security headers</li>
                                <li>Safe command execution</li>
                                <li>Content Security Policy (CSP)</li>
                            </ul>
                        </div>
                        
                        <a href="http://localhost:3002/secure" class="btn btn-success" target="_blank">
                            Launch Secure App
                        </a>
                        <p><em>Port 3002</em></p>
                    </div>
                </div>
                
                <div style="margin-top: 40px; padding: 20px; background-color: #f8f9fa; border-radius: 5px;">
                    <h3>Learning Objectives:</h3>
                    <ul>
                        <li>Understand common web application vulnerabilities</li>
                        <li>Learn proper input validation and sanitization techniques</li>
                        <li>Implement security controls in Node.js applications</li>
                        <li>Compare vulnerable vs. secure coding practices</li>
                        <li>Practice security testing and validation</li>
                    </ul>
                </div>
                
                <div style="margin-top: 20px; text-align: center;">
                    <p><strong>Instructions:</strong> Start both applications using the launch buttons above, then compare the behavior when testing the same inputs on both versions.</p>
                </div>
            </div>
        </body>
        </html>
    `);
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    applications: {
      main: "http://localhost:3000",
      vulnerable: "http://localhost:3001/vulnerable",
      secure: "http://localhost:3002/secure",
    },
  });
});

app.listen(PORT, () => {
  console.log(`🔬 Input Validation Lab running on http://localhost:${PORT}`);
  console.log(`📋 Main dashboard available at http://localhost:${PORT}`);
  console.log(`\n🚀 Next steps:`);
  console.log(`   1. Start vulnerable app: node vulnerable-app.js`);
  console.log(`   2. Start secure app: node secure-app.js`);
  console.log(`   3. Compare the applications using the dashboard\n`);
});

module.exports = app;
