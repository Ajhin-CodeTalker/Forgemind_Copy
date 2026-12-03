/**
 * Make Offer Screen (FE-6 Step 3)
 * Structured purchase / trade / commission offers, gated by role + listing state.
 * Price/fairness suggestions are explicitly out of scope (AI layer later).
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { useUser } from '../../contexts/UserContext';
import { useMarketplace } from '../../contexts/MarketplaceContext';
import { useOffers } from '../../contexts/OffersContext';
import { TextInputField, TextAreaField, Button, ConfirmationModal, CrossPlatformImage } from '../../components';
import { CONDITION_LABELS } from '../../constants/marketplaceCategories';
import { OfferType } from '../../types/offers';
import { MarketplaceCondition } from '../../types/marketplace';
import { isOfferTypeAllowed } from '../../utils/offerRules';
import { formatOfferType } from '../../utils/formatStatus';
import { getListingPriceLabel } from '../../utils/marketplaceMapping';
import { MarketplaceStackParamList } from '../../navigation/MarketplaceStackNavigator';
import { sanitizeDecimalInput, sanitizeIntegerInput } from '../../utils/numericInput';
import { MAX_AMOUNT_PHP } from '../../utils/marketplaceLimits';
import { InventoryService } from '../../services/InventoryService';
import { OwnedAttire } from '../../types/owned-attire';
import { ownedItemLabel } from '../../utils/itemIdentity';
import { getOwnedItemPhotoUri } from '../../utils/photoUtils';

type MakeOfferRouteProp = RouteProp<
  { params: { listingId: string; offerType: OfferType } },
  'params'
>;

export const MakeOfferScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<MarketplaceStackParamList>>();
  const route = useRoute<MakeOfferRouteProp>();
  const { listingId, offerType } = route.params;

  const { user } = useUser();
  const { getListingById } = useMarketplace();
  const { createOffer } = useOffers();
  const { width } = useWindowDimensions();

  const [offeredPrice, setOfferedPrice] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [offerNotes, setOfferNotes] = useState('');
  const [inventoryError, setInventoryError] = useState('');
  const [tradeEstValue, setTradeEstValue] = useState('');
  const [selectedOfferedItemId, setSelectedOfferedItemId] = useState<string | null>(null);
  const [inventoryItems, setInventoryItems] = useState<OwnedAttire[]>([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [commissionDescription, setCommissionDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');

  const [priceError, setPriceError] = useState('');
  const [itemError, setItemError] = useState('');
  const [estValueError, setEstValueError] = useState('');
  const [descriptionError, setDescriptionError] = useState('');
  const [budgetError, setBudgetError] = useState('');
  const [timelineError, setTimelineError] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [successVisible, setSuccessVisible] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [sellerPortfolio, setSellerPortfolio] = useState<string[]>([]);

  const listing = getListingById(listingId);
  const selectedItem = inventoryItems.find(item => item.attire_id === selectedOfferedItemId);
  const categories = Array.from(new Set(inventoryItems.map(item => item.auto_categorized_type))).sort();
  const filteredItems = inventoryItems.filter(item => (categoryFilter === 'all' || item.auto_categorized_type === categoryFilter) && [ownedItemLabel(item), item.auto_categorized_type, item.auto_categorized_color].some(value => (value || '').toLowerCase().includes(search.trim().toLowerCase())));

  // Load seller's portfolio for commission offers
  // Seller portfolio (commission offers only). A locally stored account has no
  // server id to match the listing's seller_user_id against, so the portfolio is
  // not shown rather than looked up by an email the server does not return.
  useEffect(() => {
    setSellerPortfolio([]);
  }, [listing, offerType]);

  // Load inventory for trade offers
  useEffect(() => {
    if (offerType === 'trade') {
      loadInventory();
    }
  }, [offerType]);

  const loadInventory = async () => {
    setInventoryLoading(true);
    setInventoryError('');
    try {
      const items = await InventoryService.listItems();
      // Filter for free items only
      const freeItems = items.filter(item => item.availability_status === 'free' && !item.reserved_trade_id);
      setInventoryItems(freeItems);
    } catch (error) {
      console.error('Failed to load inventory:', error);
      setInventoryError('Failed to load your inventory. Please try again.');
    } finally {
      setInventoryLoading(false);
    }
  };

  const isSeller = listing?.is_owner === true;
  const roleIsSellerOnly = user?.marketplace_registration?.marketplace_role === 'seller';
  const isVerified = user?.verification_status === 'verified';
  const listingIsActive = listing?.status === 'active';
  const typeAllowed = listing ? isOfferTypeAllowed(listing.category, offerType) : false;

  // Route-level guard: the acting user must be a verified, non-seller
  // participant on an active listing that allows this offer type.
  if (
    !user ||
    !listing ||
    !isVerified ||
    isSeller ||
    roleIsSellerOnly ||
    !listingIsActive ||
    !typeAllowed
  ) {
    let reason = 'You are not able to make this offer right now.';
    if (isSeller) {
      reason = 'You cannot make an offer on your own listing.';
    } else if (roleIsSellerOnly) {
      reason = 'Seller-only accounts cannot make offers. They can only receive them.';
    } else if (listing && !listingIsActive) {
      reason = 'This listing is no longer accepting offers.';
    } else if (listing && !typeAllowed) {
      reason = 'This offer type is not available for this listing.';
    } else if (!isVerified) {
      reason = 'Your marketplace registration must be verified to send offers.';
    }

    return (
      <BlockedView
        reason={reason}
        onBack={() => navigation.goBack()}
      />
    );
  }

  const clearingErrors = (): void => {
    setPriceError('');
    setItemError('');
    setEstValueError('');
    setDescriptionError('');
    setBudgetError('');
    setTimelineError('');
    setGlobalError('');
  };

  const validateFields = (): boolean => {
    clearingErrors();
    let isValid = true;

    if (offerType === 'purchase') {
      const priceNum = offeredPrice ? Number(offeredPrice) : NaN;
      if (!offeredPrice.trim() || isNaN(priceNum) || priceNum <= 0) {
        setPriceError('Enter an offer price greater than 0');
        isValid = false;
      }
    }

    if (offerType === 'trade') {
      if (!selectedItem) {
        setItemError('Please select an item from your inventory');
        isValid = false;
      }
      if (tradeEstValue.trim()) {
        const estNum = tradeEstValue ? Number(tradeEstValue) : NaN;
        if (isNaN(estNum) || estNum <= 0) {
          setEstValueError('Estimated value must be greater than 0');
          isValid = false;
        }
      }
    }

    if (offerType === 'commission') {
      if (commissionDescription.trim().length < 3) {
        setDescriptionError('Describe what you want made or done (at least 3 characters)');
        isValid = false;
      }
      const budgetNum = budget ? Number(budget) : NaN;
      if (!budget.trim() || isNaN(budgetNum) || budgetNum <= 0) {
        setBudgetError('Enter a budget greater than 0');
        isValid = false;
      }
      const timelineNum = Number(timeline);
      if (!timeline.trim() || !/^\d+$/.test(timeline) || timelineNum < 1 || timelineNum > 365) {
        setTimelineError('Enter a timeline between 1 and 365 days');
        isValid = false;
      }
    }

    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateFields()) {
      setGlobalError('Please fix the errors above');
      return;
    }
    if (!user?.email) {
      setGlobalError('User email not found');
      return;
    }

    const input = {
      listing_id: listing.id,
      offer_type: offerType,
      offered_price: offerType === 'purchase' ? Number(offeredPrice) : offerType === 'commission' ? Number(budget) : undefined,
      offered_item_id: offerType === 'trade' ? selectedOfferedItemId : undefined,
      trade_offered_item: offerType === 'trade' && selectedItem ? ownedItemLabel(selectedItem) : undefined,
      trade_offered_condition: offerType === 'trade' && selectedItem ? (['well_loved', 'fair', 'good', 'like_new', 'new'][Math.max(0, Math.min(4, selectedItem.condition_rating - 1))] as MarketplaceCondition) : undefined,
      offer_notes: offerNotes.trim() || undefined,
      trade_offered_est_value: offerType === 'trade' && tradeEstValue.trim() ? Number(tradeEstValue) : undefined,
      commission_description: offerType === 'commission' ? commissionDescription.trim() : undefined,
      timeline_days: offerType === 'commission' ? Number(timeline) : undefined,
    };

    setIsLoading(true);
    try {
      const result = await createOffer(user.email, input);
      if (result.success) {
        setSuccessVisible(true);
      } else {
        setErrorMessage(result.error ?? 'Failed to send the offer. Please try again.');
        setErrorVisible(true);
      }
    } catch (error) {
      setErrorMessage('Failed to send the offer. Please try again.');
      setErrorVisible(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessDone = () => {
    setSuccessVisible(false);
    navigation.navigate('OfferLog', { initialTab: 'sent' });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="paper-plane-outline" size={32} color={colors.tertiary} />
          <Text style={styles.headerTitle}>{formatOfferType(offerType)}</Text>
          <Text style={styles.headerSubtitle}>
            Send a structured offer to the seller
          </Text>
        </View>

        {/* Listing summary (read-only) */}
        <View style={styles.listingCard}>
          <Text style={styles.listingLabel}>Seller's Item</Text><CrossPlatformImage uri={listing.photos[0]?.url || null} itemName={listing.title} style={styles.summaryPhoto} /><Text style={styles.itemMeta}>{listing.category} / {listing.condition}</Text>
          <Text style={styles.listingTitle}>{listing.title}</Text>
          <View style={styles.listingRow}>
            <Text style={styles.listingPrice}>
              {getListingPriceLabel(listing)}
            </Text>
            <View style={styles.transactionTypeBadge}>
              <Ionicons 
                name={
                  listing.post_type === 'sell' ? 'cash-outline' :
                  listing.post_type === 'trade' ? 'swap-horizontal-outline' :
                  'hammer-outline'
                } 
                size={14} 
                color={colors.primary} 
              />
              <Text style={styles.transactionTypeText}>
                {listing.post_type === 'sell' ? 'Selling' :
                 listing.post_type === 'trade' ? 'Trading' :
                 'Commission'}
              </Text>
            </View>
          </View>
        </View>

        {/* Seller Portfolio (commission offers only) */}
        {offerType === 'commission' && sellerPortfolio.length > 0 && (
          <View style={styles.portfolioSection}>
            <Text style={styles.portfolioTitle}>Crafter's Portfolio</Text>
            <Text style={styles.portfolioSubtitle}>
              {sellerPortfolio.length} {sellerPortfolio.length === 1 ? 'example' : 'examples'} of past work
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.portfolioScroll}
              contentContainerStyle={styles.portfolioContent}
            >
              {sellerPortfolio.map((photoUri, index) => (
                <View key={index} style={styles.portfolioCard}>
                  <Image source={{ uri: photoUri }} style={styles.portfolioImage} />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Form */}
        <View style={styles.form}>
          {/* Transaction type mismatch warning */}
          {((offerType === 'purchase' && listing.post_type === 'trade') ||
            (offerType === 'trade' && listing.post_type === 'sell' && !listing.open_to_trade)) && (
            <View style={styles.warningBox}>
              <Ionicons name="alert-circle" size={18} color={colors.warning} />
              <Text style={styles.warningText}>
                {offerType === 'purchase' 
                  ? 'This listing is trade-only. The seller may not accept monetary offers.'
                  : 'This listing is buy-only. The seller may not accept trade offers.'}
              </Text>
            </View>
          )}

          {offerType === 'purchase' && (
            <>
              <TextInputField
                label="Offer price (₱) *"
                value={offeredPrice}
                onChangeText={(text) => setOfferedPrice(sanitizeDecimalInput(text, { maxDecimals: 2, maxDigits: 7 }))}
                placeholder="0.00"
                keyboardType="numeric"
                inputMode="decimal"
                error={priceError}
              />
              {offeredPrice && Number(offeredPrice) > MAX_AMOUNT_PHP && (
                <Text style={styles.limitMessage}>Maximum is ₱{MAX_AMOUNT_PHP.toLocaleString()}</Text>
              )}
            </>
          )}

          {offerType === 'trade' && (
            <>
              <Text style={styles.label}>Your Item</Text>
              <TextInput accessibilityLabel="Search inventory" value={search} onChangeText={setSearch} placeholder="Search your items" style={styles.searchInput} />
              <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.chipContainer}>{['all', ...categories].map(category => <TouchableOpacity key={category} onPress={() => setCategoryFilter(category)} style={[styles.chip, categoryFilter === category && styles.chipSelected]}><Text style={styles.chipText}>{category === 'all' ? 'All categories' : category}</Text></TouchableOpacity>)}</ScrollView>
              {inventoryLoading ? <ActivityIndicator accessibilityLabel="Loading inventory" /> : inventoryError ? <View><Text style={styles.errorText}>{inventoryError}</Text><Button title="Retry" onPress={loadInventory} /></View> : inventoryItems.length === 0 ? <View><Text style={styles.helperText}>No available items. Add an item in My Items.</Text><TouchableOpacity onPress={() => (navigation.getParent() as any)?.navigate('OwnedItems')}><Text style={styles.linkText}>Go to My Items</Text></TouchableOpacity></View> : filteredItems.length === 0 ? <Text style={styles.helperText}>No items match your search.</Text> : <View style={styles.itemGrid}>{filteredItems.map(item => <TouchableOpacity key={item.attire_id} accessibilityRole="button" accessibilityState={{selected:selectedOfferedItemId === item.attire_id}} onPress={() => {setSelectedOfferedItemId(item.attire_id); setItemError('');}} style={[styles.gridCard, selectedOfferedItemId === item.attire_id && styles.itemCardSelected]}><CrossPlatformImage uri={getOwnedItemPhotoUri(item.photo_urls?.[0])} itemName={ownedItemLabel(item)} style={styles.gridPhoto} /><Text style={styles.itemName}>{ownedItemLabel(item)}</Text><Text style={styles.itemMeta}>{item.auto_categorized_type} / {item.auto_categorized_color || 'Color unspecified'}</Text><Text style={styles.itemMeta}>Condition {item.condition_rating}/5</Text></TouchableOpacity>)}</View>}
              {itemError ? <Text style={styles.errorText}>{itemError}</Text> : null}
              <Text style={styles.label}>Trade Comparison</Text>
              <View style={[styles.comparison, width < 400 && { flexDirection: 'column' }]}><View style={styles.comparisonCard}><Text style={styles.listingLabel}>SELLER'S ITEM</Text><CrossPlatformImage uri={listing.photos[0]?.url || null} itemName={listing.title} style={styles.gridPhoto} /><Text style={styles.itemName}>{listing.title}</Text><Text style={styles.itemMeta}>{listing.category} / {listing.condition}</Text></View><View style={styles.comparisonCard}><Text style={styles.listingLabel}>YOUR OFFER</Text>{selectedItem ? <><CrossPlatformImage uri={getOwnedItemPhotoUri(selectedItem.photo_urls?.[0])} itemName={ownedItemLabel(selectedItem)} style={styles.gridPhoto} /><Text style={styles.itemName}>{ownedItemLabel(selectedItem)}</Text><Text style={styles.itemMeta}>{selectedItem.auto_categorized_type} / {selectedItem.auto_categorized_color || 'Color unspecified'} / {selectedItem.condition_rating}/5</Text></> : <Text style={styles.helperText}>Select an item above</Text>}</View></View>
              <TextAreaField label="Message (optional)" value={offerNotes} onChangeText={setOfferNotes} placeholder="Add a message to the seller" minRows={3} />

              <TextInputField
                label="Estimated value (₱)"
                value={tradeEstValue}
                onChangeText={(text) => setTradeEstValue(sanitizeDecimalInput(text, { maxDecimals: 2, maxDigits: 7 }))}
                placeholder="Optional"
                keyboardType="numeric"
                inputMode="decimal"
                error={estValueError}
              />
            </>
          )}

          {offerType === 'commission' && (
            <>
              <TextAreaField
                label="What do you want made or done? *"
                value={commissionDescription}
                onChangeText={setCommissionDescription}
                placeholder="Describe the commission: item, size, materials, deadline..."
                error={descriptionError}
                minRows={5}
              />
              <TextInputField
                label="Budget (₱) *"
                value={budget}
                onChangeText={(text) => setBudget(sanitizeDecimalInput(text, { maxDecimals: 2, maxDigits: 7 }))}
                placeholder="0.00"
                keyboardType="numeric"
                inputMode="decimal"
                error={budgetError}
              />
              {budget && Number(budget) > MAX_AMOUNT_PHP && (
                <Text style={styles.limitMessage}>Maximum is ₱{MAX_AMOUNT_PHP.toLocaleString()}</Text>
              )}
              <TextInputField
                label="Timeline (days) *"
                value={timeline}
                onChangeText={(text) => setTimeline(sanitizeIntegerInput(text, { maxDigits: 3 }))}
                placeholder="e.g., 14"
                keyboardType="number-pad"
                inputMode="numeric"
                error={timelineError}
              />
            </>
          )}

          {/* AI-layer notice */}
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={18} color={colors.info} />
            <Text style={styles.infoText}>
              Price and fairness suggestions will arrive with the AI layer in a later phase.
              Offers are not checked against the Value Reference yet.
            </Text>
          </View>

          {globalError ? <Text style={styles.globalError}>{globalError}</Text> : null}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Button
          title={isLoading ? 'Sending...' : 'Send Offer'}
          onPress={handleSubmit}
          variant="primary"
          fullWidth
          disabled={isLoading || (offerType === 'trade' && !selectedItem)}
        />
        {isLoading && (
          <ActivityIndicator
            size="small"
            color={colors.primary}
            style={styles.loadingIndicator}
          />
        )}
      </View>

      <ConfirmationModal
        visible={successVisible}
        title="Offer Sent"
        message="Your offer has been sent to the seller. Track it in your Offer Log."
        confirmText="OK"
        cancelText=""
        onConfirm={handleSuccessDone}
        onCancel={handleSuccessDone}
      />

      <ConfirmationModal
        visible={errorVisible}
        title="Couldn't send offer"
        message={errorMessage}
        confirmText="OK"
        cancelText=""
        onConfirm={() => setErrorVisible(false)}
        onCancel={() => setErrorVisible(false)}
      />
    </KeyboardAvoidingView>
  );
};

const BlockedView: React.FC<{ reason: string; onBack: () => void }> = ({ reason, onBack }) => {
  return (
    <View style={styles.blockedContainer}>
      <View style={styles.blockedCard}>
        <View style={styles.blockedIcon}>
          <Ionicons name="lock-closed-outline" size={64} color={colors.textSecondary} />
        </View>
        <Text style={styles.blockedTitle}>Can't make this offer</Text>
        <Text style={styles.blockedText}>{reason}</Text>
        <Button title="Back" onPress={onBack} variant="primary" fullWidth />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  headerSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  listingCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
    gap: spacing.xs,
  },
  listingLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  listingTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  listingPrice: {
    ...typography.body,
    color: colors.tertiary,
    fontWeight: '700',
  },
  listingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  transactionTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '15',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  transactionTypeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.warning + '12',
    borderWidth: 1,
    borderColor: colors.warning + '30',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  warningText: {
    ...typography.caption,
    color: colors.warning,
    flex: 1,
    lineHeight: 18,
  },
  limitMessage: {
    ...typography.caption,
    color: colors.warning,
    marginTop: spacing.xs,
  },
  portfolioSection: {
    marginBottom: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  portfolioTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  portfolioSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  portfolioScroll: {
    marginHorizontal: -spacing.lg,
  },
  portfolioContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  portfolioCard: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    backgroundColor: colors.backgroundLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  portfolioImage: {
    width: '100%',
    height: '100%',
  },
  form: {
    gap: spacing.lg,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  helperText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    backgroundColor: colors.tertiary,
    borderColor: colors.tertiary,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: colors.backgroundLight,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.info + '10',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  infoText: {
    ...typography.caption,
    color: colors.info,
    flex: 1,
    lineHeight: 18,
  },
  globalError: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
    backgroundColor: colors.error + '10',
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.backgroundLight,
  },
  loadingIndicator: {
    marginTop: spacing.sm,
  },
  blockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.surface,
  },
  blockedCard: {
    backgroundColor: colors.backgroundLight,
    borderRadius: borderRadius.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    gap: spacing.md,
  },
  blockedIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.textDisabled + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  blockedTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
  },
  blockedText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  searchInput: { borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, padding: spacing.md, color: colors.textPrimary },
  linkText: { color: colors.primary, paddingVertical: spacing.sm },
  summaryPhoto: { width: '100%', height: 180, resizeMode: 'contain' },
  gridPhoto: { width: '100%', height: 105, resizeMode: 'contain' },
  itemGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  gridCard: { width: '48%', flexGrow: 1, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, padding: spacing.sm },
  comparison: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  comparisonCard: { flex: 1, minWidth: 130, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, padding: spacing.sm },
  itemList: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  itemCard: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  itemCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  itemCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  itemNameSelected: {
    color: colors.primary,
  },
  itemMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
