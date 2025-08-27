#!/usr/bin/env node

/**
 * Sleemuu API デバッグテストスクリプト
 * 本番エンドポイント: sleemuu_api.ken20051205.workers.dev
 * 
 * 使用方法:
 * 1. デバッグトークンを生成: node scripts/issue-debug-token.mjs --sub=test-user --secret=your-secret
 * 2. このスクリプトを実行: node debug-test-script.js
 */

const BASE_URL = 'https://sleemuu_api.ken20051205.workers.dev/v1';

// テスト用のデバッグトークン（実際の値に置き換えてください）
const DEBUG_TOKEN = 'YOUR_DEBUG_TOKEN_HERE';

// テスト用のデータ
const TEST_DATA = {
  team: {
    name: 'テストチーム',
    description: 'デバッグテスト用のチーム'
  },
  sleepRecord: {
    start_intent_at: new Date().toISOString()
  },
  todoCompletion: {
    todo_id: 'test-todo-id',
    completed_at: new Date().toISOString()
  }
};

// ユーティリティ関数
function log(message, data = null) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
  if (data) {
    console.log(JSON.stringify(data, null, 2));
  }
  console.log('─'.repeat(80));
}

function logError(message, error = null) {
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] ❌ ERROR: ${message}`);
  if (error) {
    console.error('Error details:', error);
  }
  console.error('─'.repeat(80));
}

function logSuccess(message, data = null) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ✅ SUCCESS: ${message}`);
  if (data) {
    console.log(JSON.stringify(data, null, 2));
  }
  console.log('─'.repeat(80));
}

// HTTP リクエスト関数
async function makeRequest(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const defaultOptions = {
    headers: {
      'Authorization': `Bearer ${DEBUG_TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'Sleemuu-API-Debug-Test/1.0'
    },
    ...options
  };

  try {
    log(`🌐 Making request to: ${url}`);
    log(`📤 Request options:`, {
      method: defaultOptions.method || 'GET',
      headers: defaultOptions.headers,
      body: defaultOptions.body
    });

    const response = await fetch(url, defaultOptions);
    const responseText = await response.text();
    
    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = responseText;
    }

    log(`📥 Response status: ${response.status} ${response.statusText}`);
    log(`📥 Response headers:`, Object.fromEntries(response.headers.entries()));
    log(`📥 Response body:`, responseData);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return { response, data: responseData };
  } catch (error) {
    logError(`Request failed for ${url}`, error);
    throw error;
  }
}

// テスト関数
async function testHealthCheck() {
  log('🏥 Testing Health Check Endpoint');
  try {
    const { data } = await makeRequest('/health');
    logSuccess('Health check passed', data);
    return true;
  } catch (error) {
    logError('Health check failed', error);
    return false;
  }
}

async function testUsersEndpoints() {
  log('👤 Testing Users Endpoints');
  
  try {
    // GET /users/me
    log('Testing GET /users/me');
    const { data: userData } = await makeRequest('/users/me');
    logSuccess('GET /users/me successful', userData);
    
    return true;
  } catch (error) {
    logError('Users endpoints test failed', error);
    return false;
  }
}

async function testTodosEndpoints() {
  log('📝 Testing Todos Endpoints');
  
  try {
    // GET /todos
    log('Testing GET /todos');
    const { data: todosData } = await makeRequest('/todos');
    logSuccess('GET /todos successful', todosData);
    
    return true;
  } catch (error) {
    logError('Todos endpoints test failed', error);
    return false;
  }
}

async function testSleepRecordsEndpoints() {
  log('😴 Testing Sleep Records Endpoints');
  
  try {
    // POST /sleep-records
    log('Testing POST /sleep-records');
    const { data: createData } = await makeRequest('/sleep-records', {
      method: 'POST',
      body: JSON.stringify(TEST_DATA.sleepRecord)
    });
    logSuccess('POST /sleep-records successful', createData);
    
    if (createData.record_id) {
      // PUT /sleep-records/:id
      log(`Testing PUT /sleep-records/${createData.record_id}`);
      const updateData = {
        phone_locked_at: new Date().toISOString(),
        end_intent_at: new Date().toISOString(),
        healthkit_data: {
          in_bed_start: new Date().toISOString(),
          in_bed_end: new Date().toISOString(),
          deep_sleep_minutes: 120,
          rem_sleep_minutes: 90
        }
      };
      
      const { data: updateResponse } = await makeRequest(`/sleep-records/${createData.record_id}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
      });
      logSuccess('PUT /sleep-records/:id successful', updateResponse);
    }
    
    return true;
  } catch (error) {
    logError('Sleep records endpoints test failed', error);
    return false;
  }
}

async function testTeamsEndpoints() {
  log('👥 Testing Teams Endpoints');
  
  try {
    // GET /teams
    log('Testing GET /teams');
    const { data: teamsData } = await makeRequest('/teams');
    logSuccess('GET /teams successful', teamsData);
    
    // POST /teams
    log('Testing POST /teams');
    const { data: createTeamData } = await makeRequest('/teams', {
      method: 'POST',
      body: JSON.stringify(TEST_DATA.team)
    });
    logSuccess('POST /teams successful', createTeamData);
    
    if (createTeamData.id) {
      // GET /teams/:id
      log(`Testing GET /teams/${createTeamData.id}`);
      const { data: teamDetailData } = await makeRequest(`/teams/${createTeamData.id}`);
      logSuccess('GET /teams/:id successful', teamDetailData);
      
      // POST /teams/join
      log('Testing POST /teams/join');
      const { data: joinData } = await makeRequest('/teams/join', {
        method: 'POST',
        body: JSON.stringify({ invitation_code: createTeamData.invitation_code })
      });
      logSuccess('POST /teams/join successful', joinData);
    }
    
    return true;
  } catch (error) {
    logError('Teams endpoints test failed', error);
    return false;
  }
}

async function testDashboardEndpoints() {
  log('📊 Testing Dashboard Endpoints');
  
  try {
    // GET /dashboard
    log('Testing GET /dashboard');
    const { data: dashboardData } = await makeRequest('/dashboard');
    logSuccess('GET /dashboard successful', dashboardData);
    
    return true;
  } catch (error) {
    logError('Dashboard endpoints test failed', error);
    return false;
  }
}

async function testTodoCompletionsEndpoints() {
  log('✅ Testing Todo Completions Endpoints');
  
  try {
    // POST /todo-completions
    log('Testing POST /todo-completions');
    const { data: completionData } = await makeRequest('/todo-completions', {
      method: 'POST',
      body: JSON.stringify(TEST_DATA.todoCompletion)
    });
    logSuccess('POST /todo-completions successful', completionData);
    
    return true;
  } catch (error) {
    logError('Todo completions endpoints test failed', error);
    return false;
  }
}

async function testAdminEndpoints() {
  log('🔐 Testing Admin Endpoints');
  
  try {
    // テスト用のチームIDが必要（実際のテストでは既存のチームIDを使用）
    const testTeamId = 'test-team-id';
    
    // GET /admin/teams/:id/report
    log(`Testing GET /admin/teams/${testTeamId}/report`);
    try {
      const { data: reportData } = await makeRequest(`/admin/teams/${testTeamId}/report`);
      logSuccess('GET /admin/teams/:id/report successful', reportData);
    } catch (error) {
      if (error.message.includes('403')) {
        log('⚠️ Admin endpoint returned 403 (expected for non-admin users)');
      } else {
        throw error;
      }
    }
    
    return true;
  } catch (error) {
    logError('Admin endpoints test failed', error);
    return false;
  }
}

async function testErrorHandling() {
  log('🚨 Testing Error Handling');
  
  try {
    // 無効なトークンでのテスト
    log('Testing with invalid token');
    try {
      await makeRequest('/users/me', {
        headers: {
          'Authorization': 'Bearer invalid-token',
          'Content-Type': 'application/json'
        }
      });
      logError('Expected error for invalid token but request succeeded');
    } catch (error) {
      logSuccess('Invalid token correctly rejected', { error: error.message });
    }
    
    // 存在しないエンドポイント
    log('Testing non-existent endpoint');
    try {
      await makeRequest('/non-existent-endpoint');
      logError('Expected 404 for non-existent endpoint but request succeeded');
    } catch (error) {
      logSuccess('Non-existent endpoint correctly returned 404', { error: error.message });
    }
    
    return true;
  } catch (error) {
    logError('Error handling test failed', error);
    return false;
  }
}

async function testPerformance() {
  log('⚡ Testing Performance');
  
  try {
    const startTime = Date.now();
    const promises = [];
    
    // 複数のリクエストを並行実行
    for (let i = 0; i < 5; i++) {
      promises.push(makeRequest('/health'));
    }
    
    await Promise.all(promises);
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    logSuccess(`Performance test completed in ${duration}ms`, {
      requests: 5,
      duration_ms: duration,
      avg_per_request: duration / 5
    });
    
    return true;
  } catch (error) {
    logError('Performance test failed', error);
    return false;
  }
}

// メイン実行関数
async function runAllTests() {
  log('🚀 Starting Sleemuu API Debug Tests');
  log(`🎯 Target: ${BASE_URL}`);
  log(`🔑 Token: ${DEBUG_TOKEN.substring(0, 20)}...`);
  
  const results = {
    healthCheck: false,
    users: false,
    todos: false,
    sleepRecords: false,
    teams: false,
    dashboard: false,
    todoCompletions: false,
    admin: false,
    errorHandling: false,
    performance: false
  };
  
  try {
    // 基本的なヘルスチェック
    results.healthCheck = await testHealthCheck();
    
    if (results.healthCheck) {
      // 各エンドポイントのテスト
      results.users = await testUsersEndpoints();
      results.todos = await testTodosEndpoints();
      results.sleepRecords = await testSleepRecordsEndpoints();
      results.teams = await testTeamsEndpoints();
      results.dashboard = await testDashboardEndpoints();
      results.todoCompletions = await testTodoCompletionsEndpoints();
      results.admin = await testAdminEndpoints();
      results.errorHandling = await testErrorHandling();
      results.performance = await testPerformance();
    }
    
  } catch (error) {
    logError('Test execution failed', error);
  }
  
  // 結果サマリー
  log('📊 Test Results Summary');
  const passed = Object.values(results).filter(Boolean).length;
  const total = Object.keys(results).length;
  
  Object.entries(results).forEach(([test, result]) => {
    const status = result ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} ${test}`);
  });
  
  console.log(`\n🎯 Overall: ${passed}/${total} tests passed`);
  
  if (passed === total) {
    logSuccess('🎉 All tests passed!');
  } else {
    logError(`⚠️ ${total - passed} tests failed`);
  }
  
  return results;
}

// スクリプト実行
if (require.main === module) {
  if (DEBUG_TOKEN === 'YOUR_DEBUG_TOKEN_HERE') {
    console.error('❌ Please set DEBUG_TOKEN to a valid debug token');
    console.error('💡 Generate one using: node scripts/issue-debug-token.mjs --sub=test-user --secret=your-secret');
    process.exit(1);
  }
  
  runAllTests()
    .then(() => {
      console.log('\n🏁 Debug test script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Debug test script failed:', error);
      process.exit(1);
    });
}

module.exports = {
  runAllTests,
  makeRequest,
  testHealthCheck,
  testUsersEndpoints,
  testTodosEndpoints,
  testSleepRecordsEndpoints,
  testTeamsEndpoints,
  testDashboardEndpoints,
  testTodoCompletionsEndpoints,
  testAdminEndpoints,
  testErrorHandling,
  testPerformance
};
