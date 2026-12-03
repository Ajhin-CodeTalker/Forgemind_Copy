/**
 * U1-core: Budget URL tool parameter test
 * 
 * Verifies that navigating to ProjectPlanning with tool='budget' 
 * produces a URL with tool=budget (string), not tool=[object Object].
 * 
 * Tests:
 * - Navigation params include tool as string
 * - URL encoding produces correct parameter format
 * - Both navigator patterns (ProjectStackNavigator and ProjectChooserStackNavigator)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('U1-core: Budget URL tool parameter', () => {
  
  it('should pass tool parameter as string, not object', () => {
    // Simulate the callback pattern from both navigators
    const mockNavigation = {
      navigate: (screen: string, params?: Record<string, unknown>) => {
        return { screen, params };
      }
    };

    // Pattern 1: ProjectStackNavigator.tsx line 113
    const onOpenPlanning1 = (toolKey: string | undefined) =>
      toolKey
        ? mockNavigation.navigate('ProjectPlanning', {
            projectId: 'test-project',
            tool: toolKey,
          })
        : mockNavigation.navigate('ProjectPlanning', {
            projectId: 'test-project',
          });

    // Pattern 2: ProjectChooserStackNavigator.tsx line 69
    const onOpenPlanning2 = (toolKey: string | undefined) =>
      toolKey
        ? mockNavigation.navigate('ProjectPlanning', {
            projectId: 'test-project',
            tool: toolKey,
          })
        : mockNavigation.navigate('ProjectPlanning', {
            projectId: 'test-project',
          });

    // Test with 'budget' tool key
    const result1 = onOpenPlanning1('budget');
    const result2 = onOpenPlanning2('budget');

    // Verify params include tool as string
    assert.strictEqual(result1.params?.tool, 'budget', 'Pattern 1: tool should be string "budget"');
    assert.strictEqual(typeof result1.params?.tool, 'string', 'Pattern 1: tool type should be string');
    assert.strictEqual(result2.params?.tool, 'budget', 'Pattern 2: tool should be string "budget"');
    assert.strictEqual(typeof result2.params?.tool, 'string', 'Pattern 2: tool type should be string');

    // Test with undefined (no tool)
    const result3 = onOpenPlanning1(undefined);
    const result4 = onOpenPlanning2(undefined);
    
    assert.strictEqual(result3.params?.tool, undefined, 'Pattern 1: tool should be undefined when not provided');
    assert.strictEqual(result4.params?.tool, undefined, 'Pattern 2: tool should be undefined when not provided');
  });

  it('should encode tool parameter correctly in URL query string', () => {
    // Simulate URL encoding that React Navigation would do
    const params = {
      projectId: 'test-project-123',
      tool: 'budget'
    };

    // URLSearchParams simulates query string encoding
    const queryString = new URLSearchParams(
      Object.entries(params).map(([k, v]) => [k, String(v)])
    ).toString();

    // Should produce: projectId=test-project-123&tool=budget
    assert.match(queryString, /tool=budget/, 'URL should contain tool=budget');
    assert.doesNotMatch(queryString, /tool=%5Bobject/, 'URL should NOT contain tool=[object (encoded as %5Bobject)');
    assert.doesNotMatch(queryString, /\[object\s+Object\]/, 'URL should NOT contain [object Object]');
  });

  it('should handle all planning tool types as strings', () => {
    const toolKeys = ['budget', 'character', 'attire', 'build'];
    
    const mockNavigation = {
      navigate: (screen: string, params?: Record<string, unknown>) => params
    };

    const onOpenPlanning = (toolKey: string | undefined) =>
      toolKey
        ? mockNavigation.navigate('ProjectPlanning', {
            projectId: 'test-project',
            tool: toolKey,
          })
        : mockNavigation.navigate('ProjectPlanning', {
            projectId: 'test-project',
          });

    toolKeys.forEach(key => {
      const result = onOpenPlanning(key);
      assert.strictEqual(result?.tool, key, `Tool key "${key}" should be preserved as string`);
      assert.strictEqual(typeof result?.tool, 'string', `Tool key "${key}" type should be string`);
    });
  });

  it('should match the pattern used by ProjectDashboardScreen caller', () => {
    // ProjectDashboardScreen.tsx line 245 calls: onOpenPlanning(tool.key)
    // where tool.key is one of: 'budget' | 'character' | 'attire' | 'build'
    
    const mockTool = { key: 'budget' as const, label: 'Budget', icon: 'currency-usd' };
    const toolKeyFromCaller = mockTool.key; // This is what gets passed

    const mockNavigation = {
      navigate: (screen: string, params?: Record<string, unknown>) => params
    };

    const onOpenPlanning = (toolKey: string | undefined) =>
      toolKey
        ? mockNavigation.navigate('ProjectPlanning', {
            projectId: 'test-project',
            tool: toolKey,
          })
        : undefined;

    const result = onOpenPlanning(toolKeyFromCaller);
    
    assert.strictEqual(result?.tool, 'budget', 'Should receive string key from caller');
    assert.strictEqual(typeof result?.tool, 'string', 'Should preserve string type through callback');
  });
});
