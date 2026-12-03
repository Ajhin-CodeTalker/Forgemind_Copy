/**
 * Display Limits Configuration (FLOW-2)
 * 
 * Centralized constants for card display limits across the app.
 * These control how many items are shown initially before "See all" buttons.
 */

/**
 * Maximum number of cards to show initially in list sections.
 * When a list has more items than this, show a "See all (N)" button.
 * 
 * Used by:
 * - Projects home: "Briefs waiting for a character" section
 * - Projects home: "My Projects" section
 */
export const MAX_CARDS_INITIAL = 2;
