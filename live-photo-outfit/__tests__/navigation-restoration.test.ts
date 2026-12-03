/**
 * Step R1: Navigation Restoration Tests
 * 
 * Verifies that hidden features are accessible:
 * - Marketplace tab is visible (no hidden button)
 * - Home has Characters and My Items shortcuts
 * - All major routes are registered
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const navigatorPath = path.join(projectRoot, 'src', 'navigation', 'CosplayerTabNavigator-v2.tsx');
const projectsScreenPath = path.join(projectRoot, 'src', 'screens', 'cosplayer', 'ProjectsScreen.tsx');
const webLinkingPath = path.join(projectRoot, 'src', 'navigation', 'webLinking.ts');

describe('Step R1: Navigation Restoration', () => {
  it('Marketplace tab is visible (no tabBarButton: () => null)', () => {
    const content = fs.readFileSync(navigatorPath, 'utf-8');
    
    // Find the Marketplace Tab.Screen that's NOT hidden
    const marketplaceMatch = content.match(
      /<Tab\.Screen\s+name="Marketplace"[\s\S]*?\/>/g
    );
    
    assert.ok(marketplaceMatch, 'Marketplace tab should exist');
    
    // There should be exactly one Marketplace tab (not two - one visible, one hidden)
    assert.strictEqual(marketplaceMatch.length, 1, 'Marketplace should appear only once');
    
    // The visible Marketplace should NOT have tabBarButton: () => null
    const visibleMarketplace = marketplaceMatch[0];
    assert.ok(
      !visibleMarketplace.includes('tabBarButton'),
      'Marketplace tab should not have tabBarButton (hidden button)'
    );
    assert.ok(
      !visibleMarketplace.includes('display: \'none\''),
      'Marketplace tab should not have tabBarStyle display:none'
    );
  });

  it('Home screen has Characters and My Items shortcuts', () => {
    const content = fs.readFileSync(projectsScreenPath, 'utf-8');
    
    // Check for Characters shortcut card
    assert.ok(
      content.includes('Characters Entry Point Card') || content.includes('Characters</Text>'),
      'Home should have Characters shortcut'
    );
    assert.ok(
      content.includes('onBrowseCharacters') || content.includes('onOpenCharacters'),
      'Home should call onBrowseCharacters or similar'
    );
    
    // Check for My Items shortcut card
    assert.ok(
      content.includes('My Items Entry Point Card') || content.includes('My Items</Text>'),
      'Home should have My Items shortcut'
    );
    assert.ok(
      content.includes('onOpenItems') || content.includes('OwnedItems'),
      'Home should call onOpenItems or navigate to OwnedItems'
    );
  });

  it('All major routes are registered', () => {
    const navigatorContent = fs.readFileSync(navigatorPath, 'utf-8');
    const webLinkingContent = fs.readFileSync(webLinkingPath, 'utf-8');
    
    // Check navigator registrations
    const routes = [
      'Characters',
      'OwnedItems',
      'Marketplace',
      'Projects',
    ];
    
    routes.forEach(route => {
      assert.ok(
        navigatorContent.includes(`name="${route}"`),
        `${route} should be registered in tab navigator`
      );
    });
    
    // Check web linking
    assert.ok(
      webLinkingContent.includes('Characters:'),
      'Characters should have web linking'
    );
    assert.ok(
      webLinkingContent.includes('OwnedItems:'),
      'OwnedItems should have web linking'
    );
    assert.ok(
      webLinkingContent.includes('Marketplace:'),
      'Marketplace should have web linking'
    );
  });

  it('Visualizer (3D preview) route exists', () => {
    const profileStackPath = path.join(
      projectRoot,
      'src',
      'navigation',
      'ProfileStackNavigator.tsx'
    );
    const content = fs.readFileSync(profileStackPath, 'utf-8');
    
    assert.ok(
      content.includes('Preview3DTest'),
      '3D Preview Test screen should be registered'
    );
  });

  it('Events and Meetups routes exist', () => {
    const eventsStackPath = path.join(
      projectRoot,
      'src',
      'navigation',
      'EventsStackNavigator.tsx'
    );
    
    // Events stack should exist
    assert.ok(
      fs.existsSync(eventsStackPath),
      'EventsStackNavigator should exist'
    );
    
    // Meetups should be in project stack
    const projectStackPath = path.join(
      projectRoot,
      'src',
      'navigation',
      'ProjectStackNavigator.tsx'
    );
    const content = fs.readFileSync(projectStackPath, 'utf-8');
    assert.ok(
      content.includes('EventMeetups') || content.includes('Meetup'),
      'Meetups route should exist in project stack'
    );
  });
});
