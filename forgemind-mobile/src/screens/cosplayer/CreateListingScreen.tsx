/**
 * Create Listing Screen - Sellers Only (FE-6 Step 1)
 * Create marketplace listing with validation
 * 
 * @version 2.2.0
 * @changelog Added filter for free items only (availability_status='free' AND reserved_trade_id IS NULL)
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { useUser } from '../../contexts/UserContext';
import { useMarketplace } from '../../contexts/MarketplaceContext';
import { TextInputField, TextAreaField, Button, ConfirmationModal, PhotoUploadSection } from '../../components';
import { MARKETPLACE_CATEGORIES, CONDITION_LABELS, getAllowedPostTypesForCategory, isPostTypeAllowedForCategory } from '../../constants/marketplaceCategories';
import { MarketplaceCondition, TransactionType } from '../../types/marketplace';
import { checkListing } from '../../services/MarketplaceService';
import { sanitizeDecimalInput } from '../../utils/numericInput';
import { MAX_AMOUNT_PHP } from '../../utils/marketplaceLimits';
import { showNotice } from '../../utils/appNotice';
import PhotoService from '../../services/PhotoService';
import { useOwnedAttire } from '../../contexts/OwnedAttireContext';
import { CrossPlatformImage } from '../../components/CrossPlatformImage';
import { getOwnedItemPhotoUri } from '../../utils/photoUtils';
import { ownedItemLabel } from '../../utils/itemIdentity';
import { buildListingItemPayload, ITEM_REQUIRED_MESSAGE } from '../../utils/listingCreate';

interface CreateListingScreenProps {
  onSuccess: () => void;
}

export const CreateListingScreen: React.FC<CreateListingScreenProps> = ({ onSuccess }) => {
  const navigation = useNavigation();
  const { user } = useUser();
  const { createListing } = useMarketplace();
  const { items, isLoaded } = useOwnedAttire();
  const [itemId, setItemId] = useState('');
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState('all');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [transactionType, setTransactionType] = useState<TransactionType | 'commission' | ''>('');
  const [price, setPrice] = useState('');
  const [tradeWanted, setTradeWanted] = useState('');
  const [condition, setCondition] = useState<MarketplaceCondition | ''>('');
  const [photoIds, setPhotoIds] = useState<string[]>([]);

  const [titleError, setTitleError] = useState('');
  const [descriptionError, setDescriptionError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [transactionTypeError, setTransactionTypeError] = useState('');
  const [priceError, setPriceError] = useState('');
  const [conditionError, setConditionError] = useState('');
  const [itemError, setItemError] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Duplicate listing modal
  const [duplicateModalVisible, setDuplicateModalVisible] = useState(false);
  const [duplicateMessage, setDuplicateMessage] = useState('');

  // Track uploaded photos for cleanup
  const uploadedPhotoIdsRef = useRef<string[]>([]);

  useEffect(() => {
    uploadedPhotoIdsRef.current = photoIds;
  }, [photoIds]);

  // Get allowed post types for current category
  const allowedPostTypes = category ? getAllowedPostTypesForCategory(category) : ['sell', 'trade', 'commission'];
  
  // Check if current transaction type is allowed for category
  const isCurrentTypeAllowed = transactionType && category 
    ? isPostTypeAllowedForCategory(category, transactionType) 
    : true;

  // Handle category change with transaction type validation
  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory);
    setCategoryError('');

    // Check if current transaction type is still valid
    if (transactionType && !isPostTypeAllowedForCategory(newCategory, transactionType)) {
      // Auto-select first allowed type
      const allowed = getAllowedPostTypesForCategory(newCategory);
      if (allowed.length > 0) {
        // Map backend post types back to mobile transaction types
        const newType = allowed[0] === 'sell' ? 'buy' : allowed[0] as TransactionType;
        setTransactionType(newType);
        setTransactionTypeError('');
      } else {
        setTransactionType('');
      }
    }
  };

  // Cleanup unattached photos on unmount
  useEffect(() => {
    return () => {
      const idsToDelete = uploadedPhotoIdsRef.current;
      if (idsToDelete.length > 0) {
        // Best-effort cleanup - fire and forget
        Promise.all(idsToDelete.map((id) => PhotoService.deletePhoto(id))).catch(() => {});
      }
    };
  }, []);

  const validateFields = (): boolean => {
    let isValid = true;

    // Reset errors
    setTitleError('');
    setDescriptionError('');
    setCategoryError('');
    setTransactionTypeError('');
    setPriceError('');
    setConditionError('');
    setGlobalError('');

    // Title
    if (!title.trim()) {
      setTitleError('Title is required');
      isValid = false;
    } else if (title.trim().length < 5) {
      setTitleError('Title must be at least 5 characters');
      isValid = false;
    }

    // Description
    if (!description.trim()) {
      setDescriptionError('Description is required');
      isValid = false;
    } else if (description.trim().length < 20) {
      setDescriptionError('Description must be at least 20 characters');
      isValid = false;
    }

    // Category
    if (!category) {
      setCategoryError('Please select a category');
      isValid = false;
    }

    // Transaction Type
    if (!transactionType) {
      setTransactionTypeError('Please select transaction type');
      isValid = false;
    }
    if (transactionType === 'trade' && !tradeWanted.trim()) {
      setGlobalError('Describe what you want in return.');
      isValid = false;
    }

    setItemError('');
    if (transactionType && !buildListingItemPayload(transactionType, itemId)) {
      setItemError(ITEM_REQUIRED_MESSAGE);
      isValid = false;
    }
    // Price (required for 'buy' or 'both', optional for 'trade')
    const priceNum = price ? Number(price) : NaN;
    if (transactionType === 'buy' || transactionType === 'both') {
      if (!price.trim()) {
        setPriceError('Price is required for Buy transactions');
        isValid = false;
      } else if (isNaN(priceNum) || priceNum <= 0) {
        setPriceError('Please enter a valid price greater than 0');
        isValid = false;
      }
    }

    // Condition
    if (!condition) {
      setConditionError('Please select condition');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateFields()) {
      setGlobalError(transactionType && !buildListingItemPayload(transactionType, itemId) ? ITEM_REQUIRED_MESSAGE : 'Please fix the errors above');
      return;
    }

    if (!user?.email) {
      setGlobalError('User email not found');
      return;
    }

    // Pre-submit moderation check
    setIsLoading(true);
    setGlobalError('');
    setTitleError('');
    setDescriptionError('');

    const checkResult = await checkListing({
      title: title.trim(),
      description: description.trim(),
      category,
    });

    if (!checkResult.ok) {
      setIsLoading(false);
      // Fail closed: network, auth, rate limit, validation, or server error blocks the save
      if (checkResult.error.kind === 'rate_limit') {
        showNotice('error', checkResult.error.message);
        setGlobalError(checkResult.error.message);
      } else if (checkResult.error.kind === 'validation') {
        // Backend validation error (e.g. invalid category) - show specific message
        const msg = checkResult.error.message || 'Please check your information and try again.';
        showNotice('error', msg);
        setGlobalError(msg);
      } else if (checkResult.error.kind === 'network' || checkResult.error.kind === 'server') {
        const msg = "Can't check your listing right now. Try again.";
        showNotice('error', msg);
        setGlobalError(msg);
      } else if (checkResult.error.kind === 'auth') {
        showNotice('error', checkResult.error.message);
        setGlobalError(checkResult.error.message);
      } else {
        const msg = 'Unable to verify listing content. Please try again.';
        showNotice('error', msg);
        setGlobalError(msg);
      }
      return;
    }

    if (!checkResult.data.allowed) {
      // Moderation blocked the listing: show per-field violations
      setIsLoading(false);
      const violations = checkResult.data.violations;
      let scrolled = false;
      for (const violation of violations) {
        if (violation.field === 'title') {
          setTitleError(violation.message);
          if (!scrolled) scrolled = true;
        } else if (violation.field === 'description') {
          setDescriptionError(violation.message);
          if (!scrolled) scrolled = true;
        }
      }
      if (violations.length > 0 && !violations.some((v) => v.field === 'title' || v.field === 'description')) {
        const msg = 'This listing cannot be published. Please review the guidelines.';
        showNotice('warning', msg);
        setGlobalError(msg);
      }
      return;
    }

    // Moderation passed: save the listing
    const input = {
      title: title.trim(),
      description: description.trim(),
      category,
      transaction_type: transactionType as TransactionType,
      price: transactionType === 'trade' ? 0 : Number(price),
      condition: condition as MarketplaceCondition,
      photos: [], // Legacy field
      photo_ids: photoIds, // New - attach uploaded photos
      ...buildListingItemPayload(transactionType, itemId),
    };

    // TEMPORARY: Log request body for verification (REMOVE AFTER CONFIRMATION)
    if (Platform.OS === 'web') {
      console.log('[CreateListing] POST body:', JSON.stringify(input, null, 2));
    }

    try {
      const result = await createListing(user.email, input);
      
      if (!result.success) {
        // Handle field errors (422 listing_quality)
        if (result.fieldErrors) {
          if (result.fieldErrors.title) setTitleError(result.fieldErrors.title);
          if (result.fieldErrors.description) setDescriptionError(result.fieldErrors.description);
          if (result.fieldErrors.trade_offered_item) {
            // For trade item errors, show in global error for now
            const msg = result.error || 'Please check your input and try again.';
            showNotice('error', msg);
            setGlobalError(msg);
          }
          if (result.fieldErrors.trade_wanted_item) {
            const msg = result.error || 'Please check your input and try again.';
            showNotice('error', msg);
            setGlobalError(msg);
          }
        } else {
          // Plain error message (409 duplicate, 422 moderation, 400 item errors, etc.)
          const errorMsg = result.error || 'Failed to create listing. Please try again.';
          
          // Item-specific errors
          if (errorMsg.includes('inventory item') || errorMsg.includes('item does not exist') || errorMsg.includes('item is already')) {
            setItemError(errorMsg);
            showNotice('error', errorMsg);
          }
          // Duplicate listing
          else if (errorMsg.toLowerCase().includes('duplicate') || errorMsg.toLowerCase().includes('already exists')) {
            showNotice('warning', errorMsg);
            setDuplicateMessage(errorMsg);
            setDuplicateModalVisible(true);
          }
          // Other errors
          else {
            showNotice('error', errorMsg);
            setGlobalError(errorMsg);
          }
        }
        setIsLoading(false);
        return;
      }
      
      // Clear the ref so cleanup on unmount doesn't delete attached photos
      uploadedPhotoIdsRef.current = [];
      showNotice('success', 'Listing created successfully!');
      onSuccess();
    } catch (error) {
      const msg = 'Failed to create listing. Please try again.';
      showNotice('error', msg);
      setGlobalError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Field errors clear when the user edits
  const handleTitleChange = (text: string) => {
    setTitle(text);
    if (titleError) setTitleError('');
  };

  const handleDescriptionChange = (text: string) => {
    setDescription(text);
    if (descriptionError) setDescriptionError('');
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
          <Ionicons name="pricetag-outline" size={32} color={colors.tertiary} />
          <Text style={styles.headerTitle}>Create Listing</Text>
          <Text style={styles.headerSubtitle}>
            List your item for sale in the marketplace
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Title */}
          <TextInputField
            label="Title *"
            value={title}
            onChangeText={handleTitleChange}
            placeholder="e.g., Gojo Satoru White Wig - Heat Resistant"
            error={titleError}
          />

          {/* Description */}
          <TextAreaField
            label="Description *"
            value={description}
            onChangeText={handleDescriptionChange}
            placeholder="Describe your item in detail: condition, size, materials, etc."
            error={descriptionError}
            minRows={6}
          />

          {/* Category */}
          <View style={styles.field}>
            <Text style={styles.label}>Category *</Text>
            <View style={styles.chipContainer}>
              {MARKETPLACE_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.chip,
                    category === cat && styles.chipSelected,
                  ]}
                  onPress={() => handleCategoryChange(cat)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.chipText,
                    category === cat && styles.chipTextSelected,
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {categoryError ? <Text style={styles.errorText}>{categoryError}</Text> : null}
          </View>

          {/* Transaction Type */}
          <View style={styles.field}>
            <Text style={styles.label}>Transaction Type *</Text>
            {category && (
              <Text style={styles.helperText}>
                Available for {category}: {allowedPostTypes.map(t => t === 'sell' ? 'Sell' : t.charAt(0).toUpperCase() + t.slice(1)).join(', ')}
              </Text>
            )}
            {!category && <Text style={styles.helperText}>Select a category first</Text>}
            <View style={styles.transactionTypeContainer}>
              {/* Buy/Sell button - only show if 'sell' is allowed */}
              {allowedPostTypes.includes('sell') && (
                <TouchableOpacity
                  style={[
                    styles.transactionTypeButton,
                    transactionType === 'buy' && styles.transactionTypeButtonSelected,
                  ]}
                  onPress={() => {
                    setTransactionType('buy');
                    setTransactionTypeError('');
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="cash-outline" 
                    size={24} 
                    color={transactionType === 'buy' ? colors.backgroundLight : colors.textSecondary} 
                  />
                  <Text style={[
                    styles.transactionTypeText,
                    transactionType === 'buy' && styles.transactionTypeTextSelected,
                  ]}>
                    Sell
                  </Text>
                  <Text style={[
                    styles.transactionTypeSubtext,
                    transactionType === 'buy' && styles.transactionTypeSubtextSelected,
                  ]}>
                    Monetary payment
                  </Text>
                </TouchableOpacity>
              )}

              {/* Trade button - only show if 'trade' is allowed */}
              {allowedPostTypes.includes('trade') && (
                <TouchableOpacity
                  style={[
                    styles.transactionTypeButton,
                    transactionType === 'trade' && styles.transactionTypeButtonSelected,
                  ]}
                  onPress={() => {
                    setTransactionType('trade');
                    setTransactionTypeError('');
                    setPrice(''); // Clear price for trade-only
                    setPriceError('');
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="swap-horizontal-outline" 
                    size={24} 
                    color={transactionType === 'trade' ? colors.backgroundLight : colors.textSecondary} 
                  />
                  <Text style={[
                    styles.transactionTypeText,
                    transactionType === 'trade' && styles.transactionTypeTextSelected,
                  ]}>
                    Trade
                  </Text>
                  <Text style={[
                    styles.transactionTypeSubtext,
                    transactionType === 'trade' && styles.transactionTypeSubtextSelected,
                  ]}>
                    Item for item
                  </Text>
                </TouchableOpacity>
              )}

              {/* Commission button - only show if 'commission' is allowed */}
              {allowedPostTypes.includes('commission') && (
                <TouchableOpacity
                  style={[
                    styles.transactionTypeButton,
                    transactionType === 'commission' && styles.transactionTypeButtonSelected,
                  ]}
                  onPress={() => {
                    setTransactionType('commission');
                    setTransactionTypeError('');
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="create-outline" 
                    size={24} 
                    color={transactionType === 'commission' ? colors.backgroundLight : colors.textSecondary} 
                  />
                  <Text style={[
                    styles.transactionTypeText,
                    transactionType === 'commission' && styles.transactionTypeTextSelected,
                  ]}>
                    Commission
                  </Text>
                  <Text style={[
                    styles.transactionTypeSubtext,
                    transactionType === 'commission' && styles.transactionTypeSubtextSelected,
                  ]}>
                    Custom service
                  </Text>
                </TouchableOpacity>
              )}

{allowedPostTypes.includes('sell') && allowedPostTypes.includes('trade') && (
                <TouchableOpacity
                  style={[
                    styles.transactionTypeButton,
                    transactionType === 'both' && styles.transactionTypeButtonSelected,
                  ]}
                  onPress={() => {
                    setTransactionType('both');
                    setTransactionTypeError('');
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="options-outline" 
                    size={24} 
                    color={transactionType === 'both' ? colors.backgroundLight : colors.textSecondary} 
                  />
                  <Text style={[
                    styles.transactionTypeText,
                    transactionType === 'both' && styles.transactionTypeTextSelected,
                  ]}>
                    Both
                  </Text>
                  <Text style={[
                    styles.transactionTypeSubtext,
                    transactionType === 'both' && styles.transactionTypeSubtextSelected,
                  ]}>
                    Open to either
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            {transactionTypeError ? <Text style={styles.errorText}>{transactionTypeError}</Text> : null}
          </View>

          {transactionType && transactionType !== 'commission' ? (
            <View style={styles.field}>
              <Text style={styles.label}>Choose from your inventory *</Text>
              {!isLoaded ? (
                <Text style={styles.helperText}>Loading your inventory...</Text>
              ) : (() => {
                const freeItems = items.filter(item => 
                  item.availability_status === 'free' && !item.reserved_trade_id
                );
                
                if (freeItems.length === 0) {
                  return (
                    <View>
                      <Text style={styles.helperText}>You have no available items. Add an item to your inventory first.</Text>
                      <TouchableOpacity onPress={() => (navigation.getParent() as any)?.navigate('OwnedItems', { screen: 'EntryMethod' })}>
                        <Text style={styles.inventoryLink}>Add an item</Text>
                      </TouchableOpacity>
                    </View>
                  );
                }

                // Extract unique categories
                const categories = Array.from(new Set(freeItems.map(item => item.auto_categorized_type).filter(Boolean))).sort();
                
                // Filter items based on search and category
                const filteredItems = freeItems.filter(item => {
                  const matchesCategory = inventoryCategoryFilter === 'all' || item.auto_categorized_type === inventoryCategoryFilter;
                  const matchesSearch = !inventorySearch.trim() || [
                    ownedItemLabel(item), 
                    item.auto_categorized_type, 
                    item.auto_categorized_color
                  ].some(value => (value || '').toLowerCase().includes(inventorySearch.trim().toLowerCase()));
                  return matchesCategory && matchesSearch;
                });

                return (
                  <>
                    {/* Search box */}
                    <TextInput
                      accessibilityLabel="Search inventory"
                      value={inventorySearch}
                      onChangeText={setInventorySearch}
                      placeholder="Search your items"
                      style={styles.searchInput}
                      placeholderTextColor={colors.textSecondary}
                    />

                    {/* Category chips */}
                    {categories.length > 0 && (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoryChipContainer}
                      >
                        {['all', ...categories].map(category => (
                          <TouchableOpacity
                            key={category}
                            onPress={() => setInventoryCategoryFilter(category)}
                            style={[
                              styles.categoryChip,
                              inventoryCategoryFilter === category && styles.categoryChipSelected
                            ]}
                          >
                            <Text style={[
                              styles.categoryChipText,
                              inventoryCategoryFilter === category && styles.categoryChipTextSelected
                            ]}>
                              {category === 'all' ? 'All categories' : category}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    )}

                    {/* Item grid */}
                    {filteredItems.length === 0 ? (
                      <Text style={styles.helperText}>No items match your search.</Text>
                    ) : (
                      <View style={styles.inventoryGrid}>
                        {filteredItems.map(item => {
                          const photoUri = getOwnedItemPhotoUri(item.photo_urls?.[0]);
                          const isSelected = itemId === item.attire_id;
                          const conditionLabel = item.condition_rating ? `${item.condition_rating}/5` : 'Unrated';
                          
                          return (
                            <TouchableOpacity
                              key={item.attire_id}
                              style={[
                                styles.inventoryGridCard,
                                isSelected && styles.inventoryGridCardSelected
                              ]}
                              onPress={() => {
                                setItemId(item.attire_id);
                                setItemError('');
                              }}
                              accessibilityRole="button"
                              accessibilityState={{ selected: isSelected }}
                            >
                              {photoUri ? (
                                <CrossPlatformImage 
                                  uri={photoUri} 
                                  itemName={ownedItemLabel(item)}
                                  style={styles.inventoryGridPhoto} 
                                  fallbackIcon={<Ionicons name="shirt-outline" size={32} color={colors.textSecondary} />}
                                  onError={() => console.log('Photo load error for item:', item.attire_id)}
                                />
                              ) : (
                                <View style={[styles.inventoryGridPhoto, styles.inventoryPhotoMissing]}>
                                  <Ionicons name="alert-circle-outline" size={24} color={colors.textDisabled} />
                                  <Text style={styles.photoMissingText}>No photo</Text>
                                </View>
                              )}
                              <View style={styles.inventoryGridInfo}>
                                <Text 
                                  style={[
                                    styles.inventoryGridName,
                                    isSelected && styles.inventoryGridNameSelected
                                  ]}
                                  numberOfLines={2}
                                  ellipsizeMode="tail"
                                >
                                  {ownedItemLabel(item)}
                                </Text>
                                <Text style={styles.inventoryGridMeta} numberOfLines={1}>
                                  {item.auto_categorized_type || 'Uncategorized'}
                                </Text>
                                <Text style={styles.inventoryGridMeta} numberOfLines={1}>
                                  {item.auto_categorized_color || 'Color unspecified'} • {conditionLabel}
                                </Text>
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  </>
                );
              })()}
              {itemError ? <Text style={styles.errorText}>{itemError}</Text> : null}
            </View>
          ) : null}

          {/* Item Photo Preview - shows when inventory item selected */}
          {transactionType && transactionType !== 'commission' && itemId ? (() => {
            const selectedItem = items.find(item => item.attire_id === itemId);
            const itemPhotoUri = selectedItem ? getOwnedItemPhotoUri(selectedItem.photo_urls?.[0]) : null;
            return itemPhotoUri ? (
              <View style={styles.field}>
                <Text style={styles.label}>Item Photo</Text>
                <View style={styles.itemPhotoPreview}>
                  <CrossPlatformImage 
                    uri={itemPhotoUri} 
                    itemName={selectedItem ? ownedItemLabel(selectedItem) : 'Selected item'}
                    style={styles.itemPhotoImage} 
                    fallbackIcon={<Ionicons name="image-outline" size={48} color={colors.textSecondary} />}
                  />
                  <Text style={styles.itemPhotoNote}>This photo will appear on your listing</Text>
                </View>
              </View>
            ) : null;
          })() : null}
          {/* Price */}
          <TextInputField
            label={transactionType === 'trade' ? 'Price (₱) - Optional for Trade' : 'Price (₱) *'}
            value={price}
            onChangeText={(text) => setPrice(sanitizeDecimalInput(text, { maxDecimals: 2, maxDigits: 7 }))}
            placeholder={transactionType === 'trade' ? 'N/A for trade-only' : '0.00'}
            keyboardType="numeric"
            inputMode="decimal"
            error={priceError}
          />
          {price && Number(price) > MAX_AMOUNT_PHP && (
            <Text style={styles.limitMessage}>Maximum is ₱{MAX_AMOUNT_PHP.toLocaleString()}</Text>
          )}

          {/* Condition */}
          <View style={styles.field}>
            <Text style={styles.label}>Condition *</Text>
            <View style={styles.chipContainer}>
              {Object.keys(CONDITION_LABELS).map((cond) => (
                <TouchableOpacity
                  key={cond}
                  style={[
                    styles.chip,
                    condition === cond && styles.chipSelected,
                  ]}
                  onPress={() => {
                    setCondition(cond as MarketplaceCondition);
                    setConditionError('');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.chipText,
                    condition === cond && styles.chipTextSelected,
                  ]}>
                    {CONDITION_LABELS[cond]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {conditionError ? <Text style={styles.errorText}>{conditionError}</Text> : null}
          </View>

          {transactionType === 'trade' ? (
            <TextInputField label="What would you like in return? *" value={tradeWanted} onChangeText={setTradeWanted} placeholder="Describe an item you want" />
          ) : null}

          {/* Photos */}
          <PhotoUploadSection
            onPhotosChange={setPhotoIds}
            disabled={isLoading}
          />

          {/* Prohibited-items notice */}
          <View style={styles.noticeBox}>
            <Ionicons name="shield-outline" size={18} color={colors.warning} />
            <Text style={styles.noticeText}>
              This marketplace is for cosplay-related items and services only. Listings
              involving real weapons/firearms, drugs, real estate, vehicles, live animals,
              counterfeit goods, or other items outside the cosplay community will be
              automatically blocked from publishing.
            </Text>
          </View>

          {globalError ? <Text style={styles.globalError}>{globalError}</Text> : null}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Button
          title={isLoading ? 'Creating...' : 'Create Listing'}
          onPress={handleSubmit}
          variant="primary"
          fullWidth
          disabled={isLoading}
        />
        {isLoading && (
          <ActivityIndicator
            size="small"
            color={colors.primary}
            style={styles.loadingIndicator}
          />
        )}
      </View>

      {/* Duplicate Listing Modal */}
      <ConfirmationModal
        visible={duplicateModalVisible}
        title="Duplicate Listing"
        message={duplicateMessage}
        confirmText="OK"
        cancelText=""
        onConfirm={() => setDuplicateModalVisible(false)}
        onCancel={() => setDuplicateModalVisible(false)}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  // Search input
  searchInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    marginTop: spacing.sm,
  },
  // Category chips
  categoryChipContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  categoryChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  categoryChipTextSelected: {
    color: colors.backgroundLight,
  },
  // Inventory grid
  inventoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  inventoryGridCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 150,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  inventoryGridCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  inventoryGridPhoto: {
    width: '100%',
    height: 120,
    backgroundColor: colors.backgroundLight,
  },
  inventoryGridInfo: {
    padding: spacing.sm,
    gap: spacing.xs,
  },
  inventoryGridName: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
    minHeight: 36, // Reserve space for 2 lines
  },
  inventoryGridNameSelected: {
    color: colors.primary,
  },
  inventoryGridMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  // Legacy inventory styles (kept for compatibility)
  inventoryItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md },
  inventoryPhoto: { width: 48, height: 48, borderRadius: borderRadius.sm },
  inventoryPhotoMissing: { backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  photoMissingText: { ...typography.caption, fontSize: 9, color: colors.textDisabled, marginTop: 2 },
  inventoryLink: { color: colors.primary, textDecorationLine: 'underline', marginTop: spacing.sm },
  itemPhotoPreview: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemPhotoImage: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.md,
  },
  itemPhotoNote: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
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
  transactionTypeContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  transactionTypeButton: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.xs,
  },
  transactionTypeButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  transactionTypeText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  transactionTypeTextSelected: {
    color: colors.backgroundLight,
  },
  transactionTypeSubtext: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  transactionTypeSubtextSelected: {
    color: colors.backgroundLight,
    opacity: 0.9,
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
  limitMessage: {
    ...typography.caption,
    color: colors.warning,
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
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.warning + '12',
    borderWidth: 1,
    borderColor: colors.warning + '30',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  noticeText: {
    ...typography.caption,
    color: colors.textSecondary,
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
