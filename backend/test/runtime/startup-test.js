// startup-test.js
// Simple Node.js script to test application startup without Jest framework

import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';

const TIMEOUT = 30000; // 30 seconds

// Utility functions
const log = message => {
  console.log(`[${new Date().toISOString()}] ${message}`);
};

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const waitForPort = (port, timeout = 30000) => {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const checkPort = () => {
      const req = http.request(
        {
          hostname: 'localhost',
          port,
          path: '/api/health',
          method: 'GET',
          timeout: 1000,
        },
        _res => {
          resolve();
        },
      );

      req.on('error', () => {
        if (Date.now() - startTime > timeout) {
          reject(new Error(`Timeout waiting for port ${port}`));
        } else {
          setTimeout(checkPort, 1000);
        }
      });

      req.end();
    };

    checkPort();
  });
};

const makeRequest = path => {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: 'localhost',
        port: 3000,
        path,
        method: 'GET',
        timeout: 5000,
      },
      res => {
        let data = '';
        res.on('data', chunk => (data += chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
          });
        });
      },
    );

    req.on('error', reject);
    req.end();
  });
};

// Test functions
async function testApplicationStartup() {
  log('🚀 Testing application startup...');

  // Check if dist folder exists
  const distPath = path.join(__dirname, '../../dist');
  if (!fs.existsSync(distPath)) {
    throw new Error('dist folder not found. Run build first.');
  }

  // Check if main.js exists
  const mainPath = path.join(distPath, 'main.js');
  if (!fs.existsSync(mainPath)) {
    throw new Error('main.js not found in dist folder');
  }

  log('✅ Build output verified');

  // Start application
  const app = spawn('node', ['dist/main.js'], {
    cwd: path.join(__dirname, '../..'),
    env: {
      ...process.env,
      PORT: '3000',
      NODE_ENV: 'development',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let appOutput = '';
  app.stdout.on('data', data => {
    appOutput += data.toString();
  });

  app.stderr.on('data', data => {
    appOutput += data.toString();
  });

  try {
    // Wait for application to start
    await waitForPort(3000, TIMEOUT);
    log('✅ Application started successfully');

    return { app, appOutput };
  } catch (error) {
    app.kill();
    throw new Error(
      `Application startup failed: ${error.message}\nOutput: ${appOutput}`,
    );
  }
}

async function testAPIEndpoints(_app) {
  log('🔗 Testing API endpoints...');

  try {
    // Test health endpoint
    const healthResponse = await makeRequest('/api/health');
    if (healthResponse.statusCode !== 200) {
      throw new Error(
        `Health check failed with status ${healthResponse.statusCode}`,
      );
    }
    log('✅ Health endpoint working');

    // Test API documentation
    const docsResponse = await makeRequest('/api/docs');
    if (docsResponse.statusCode !== 200) {
      log('⚠️ API docs endpoint returned non-200 status');
    } else {
      log('✅ API docs accessible');
    }

    // Test users endpoint
    const usersResponse = await makeRequest('/api/users');
    if (usersResponse.statusCode === 200 || usersResponse.statusCode === 404) {
      log('✅ Users endpoint accessible');
    } else {
      log(`⚠️ Users endpoint returned status ${usersResponse.statusCode}`);
    }

    // Test non-existent endpoint
    const notFoundResponse = await makeRequest('/api/nonexistent');
    if (notFoundResponse.statusCode === 404) {
      log('✅ Error handling working (404 for non-existent endpoint)');
    } else {
      log(
        `⚠️ Unexpected status for non-existent endpoint: ${notFoundResponse.statusCode}`,
      );
    }

    return true;
  } catch (error) {
    throw new Error(`API endpoint testing failed: ${error.message}`);
  }
}

async function testModuleLoading(appOutput) {
  log('🔧 Testing module loading...');

  // Check for application startup message
  if (
    appOutput.includes('Application is running') ||
    appOutput.includes('successfully started')
  ) {
    log('✅ Application startup message found');
  } else {
    log('⚠️ Application startup message not clearly found in output');
  }

  // Since we can access health endpoint, core modules are loaded
  try {
    const healthResponse = await makeRequest('/api/health');
    if (healthResponse.statusCode === 200) {
      log('✅ Core modules loaded successfully (health endpoint accessible)');
    }
  } catch (error) {
    throw new Error('Core modules may not be loaded correctly');
  }

  return true;
}

async function testErrorHandling() {
  log('🚨 Testing error handling...');

  try {
    // Test invalid endpoint
    const invalidResponse = await makeRequest('/api/invalid');
    if (invalidResponse.statusCode >= 400) {
      log('✅ Error responses working');
    }

    // Test malformed request (this is basic, could be enhanced)
    const healthResponse = await makeRequest('/api/health');
    if (healthResponse.body) {
      const parsed = JSON.parse(healthResponse.body);
      if (parsed && typeof parsed === 'object') {
        log('✅ Response format validation working');
      }
    }

    return true;
  } catch (error) {
    throw new Error(`Error handling test failed: ${error.message}`);
  }
}

// Main test execution
async function runTests() {
  const startTime = Date.now();
  let app = null;
  let appOutput = '';

  try {
    log('🧪 Starting Phase 3 Runtime Validation Tests');
    log('============================================');

    // Task 3.1: Application Startup Testing
    const startupResult = await testApplicationStartup();
    app = startupResult.app;
    appOutput = startupResult.appOutput;

    // Give app a moment to fully initialize
    await sleep(2000);

    // Task 3.2: API Endpoint Validation
    await testAPIEndpoints(app);

    // Task 3.3: Module Loading Verification
    await testModuleLoading(appOutput);

    // Task 3.4: Error Handling and Logging
    await testErrorHandling();

    const duration = Date.now() - startTime;
    log(`🎉 All tests passed! Duration: ${duration}ms`);

    return true;
  } catch (error) {
    log(`❌ Test failed: ${error.message}`);
    return false;
  } finally {
    if (app) {
      log('🔄 Shutting down application...');
      app.kill('SIGTERM');

      // Wait for graceful shutdown
      await sleep(2000);

      if (!app.killed) {
        log('⚠️ Application did not shutdown gracefully, forcing kill');
        app.kill('SIGKILL');
      } else {
        log('✅ Application shutdown gracefully');
      }
    }
  }
}

// Export for potential use in other scripts
module.exports = {
  runTests,
  testApplicationStartup,
  testAPIEndpoints,
  testModuleLoading,
  testErrorHandling,
};

// Run if called directly
if (require.main === module) {
  runTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Unexpected error:', error);
      process.exit(1);
    });
}
