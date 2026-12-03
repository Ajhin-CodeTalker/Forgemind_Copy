/**
 * Merge smoke test: verify key screens render without crashing
 * Tests that context providers return defined values, not undefined
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Providers
import { UserProvider } from '../contexts/UserContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import { OwnedAttireProvider } from '../contexts/OwnedAttireContext';
import { MarketplaceProvider } from '../contexts/MarketplaceContext';
import { OffersProvider } from '../contexts/OffersContext';
import { ProjectsProvider } from '../contexts/ProjectsContext';

// Screens
import { OwnedItemDashboard } from '../screens/cosplayer/OwnedItemDashboard';
import { ItemConfirmationScreen } from '../screens/cosplayer/ItemConfirmationScreen';
import { CreateListingScreen } from '../screens/cosplayer/CreateListingScreen';
import { Home } from '../screens/Home';

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
    addListener: jest.fn(() => jest.fn()),
  }),
  useFocusEffect: jest.fn(),
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

// Mock InventoryService
jest.mock('../services/InventoryService', () => ({
  InventoryService: {
    listItems: jest.fn(),
    createItem: jest.fn(),
  },
}));

// Mock MarketplaceService
jest.mock('../services/MarketplaceService', () => ({
  MarketplaceService: {
    fetchListings: jest.fn(() => Promise.resolve({ listings: [], total: 0 })),
  },
  checkListing: jest.fn(),
}));

// Mock OffersService
jest.mock('../services/OffersService', () => ({
  OffersService: {
    fetchReceivedOffers: jest.fn(() => Promise.resolve([])),
    fetchSentOffers: jest.fn(() => Promise.resolve([])),
  },
}));

// Mock ProjectsService
jest.mock('../services/ProjectsService', () => ({
  ProjectsService: {
    listProjects: jest.fn(() => Promise.resolve([])),
  },
}));

import { InventoryService } from '../services/InventoryService';

const mockUser = {
  user_id: 'test-user-123',
  email: 'test@example.com',
  username: 'testuser',
  role: 'cosplayer' as const,
  created_at: '2024-01-01T00:00:00Z',
};

// Test wrapper with all providers
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <SafeAreaProvider>
    <UserProvider>
      <ThemeProvider>
        <OwnedAttireProvider>
          <ProjectsProvider>
            <MarketplaceProvider>
              <OffersProvider>
                {children}
              </OffersProvider>
            </MarketplaceProvider>
          </ProjectsProvider>
        </OwnedAttireProvider>
      </ThemeProvider>
    </UserProvider>
  </SafeAreaProvider>
);

describe('Merge Smoke Test', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('With 2 items', () => {
    beforeEach(() => {
      (InventoryService.listItems as jest.Mock).mockResolvedValue([
        {
          attire_id: 'item-1',
          original_input_text: 'Red shirt',
          photo_urls: ['/uploads/photo1.jpg'],
          auto_categorized_type: 'top',
          auto_categorized_color: 'red',
          auto_categorized_style: 'casual',
          condition_rating: 5,
          availability_status: 'free',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          version: 1,
        },
        {
          attire_id: 'item-2',
          original_input_text: 'Blue pants',
          photo_urls: ['/uploads/photo2.jpg'],
          auto_categorized_type: 'bottom',
          auto_categorized_color: 'blue',
          auto_categorized_style: 'formal',
          condition_rating: 4,
          availability_status: 'free',
          created_at: '2024-01-02T00:00:00Z',
          updated_at: '2024-01-02T00:00:00Z',
          version: 1,
        },
      ]);
    });

    it('renders OwnedItemDashboard without crashing', async () => {
      const { queryByText, findByText } = render(
        <TestWrapper>
          <OwnedItemDashboard onAddItem={jest.fn()} onOpenItem={jest.fn()} />
        </TestWrapper>
      );

      // Wait for items to load
      await findByText(/My Items/i, {}, { timeout: 3000 });

      // Should not show error boundary
      expect(queryByText(/Something went wrong/i)).toBeNull();
      expect(queryByText(/Cannot read properties of undefined/i)).toBeNull();
    });

    it('renders CreateListingScreen without crashing', async () => {
      const { queryByText } = render(
        <TestWrapper>
          <CreateListingScreen onSuccess={jest.fn()} />
        </TestWrapper>
      );

      // Should not show error boundary
      expect(queryByText(/Something went wrong/i)).toBeNull();
    });

    it('renders ItemConfirmationScreen without crashing', async () => {
      const { queryByText } = render(
        <TestWrapper>
          <ItemConfirmationScreen onSuccess={jest.fn()} />
        </TestWrapper>
      );

      // Should not show error boundary
      expect(queryByText(/Something went wrong/i)).toBeNull();
    });

    it('renders Home without crashing', async () => {
      const { queryByText } = render(
        <NavigationContainer>
          <TestWrapper>
            <Home />
          </TestWrapper>
        </NavigationContainer>
      );

      // Should not show error boundary
      expect(queryByText(/Something went wrong/i)).toBeNull();
    });
  });

  describe('With empty inventory', () => {
    beforeEach(() => {
      (InventoryService.listItems as jest.Mock).mockResolvedValue([]);
    });

    it('renders OwnedItemDashboard with empty state', async () => {
      const { queryByText, findByText } = render(
        <TestWrapper>
          <OwnedItemDashboard onAddItem={jest.fn()} onOpenItem={jest.fn()} />
        </TestWrapper>
      );

      // Wait for load
      await findByText(/My Items/i, {}, { timeout: 3000 });

      // Should not crash
      expect(queryByText(/Something went wrong/i)).toBeNull();
    });
  });

  describe('With network failure', () => {
    beforeEach(() => {
      (InventoryService.listItems as jest.Mock).mockRejectedValue(
        new Error('Network request failed')
      );
    });

    it('renders OwnedItemDashboard with error state', async () => {
      const { queryByText, findByText } = render(
        <TestWrapper>
          <OwnedItemDashboard onAddItem={jest.fn()} onOpenItem={jest.fn()} />
        </TestWrapper>
      );

      // Wait for error
      await findByText(/My Items/i, {}, { timeout: 3000 });

      // Should not crash with undefined
      expect(queryByText(/Something went wrong/i)).toBeNull();
      expect(queryByText(/Cannot read properties of undefined/i)).toBeNull();
    });
  });
});
