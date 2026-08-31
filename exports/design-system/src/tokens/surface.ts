/**
 * Liquid-glass material tier class constants.
 */
export const LIQUID_GLASS_FLAT_CLASS = "liquid-glass-flat";
export const LIQUID_GLASS_SUBTLE_CLASS = "liquid-glass-subtle";
export const LIQUID_GLASS_FLOAT_CLASS = "liquid-glass-float";
export const LIQUID_GLASS_MODAL_CLASS = "liquid-glass-modal";
export const LIQUID_GLASS_TRANSLUCENT_CLASS = "liquid-glass-translucent";
export const LIQUID_GLASS_TRANSLUCENT_ACTION_CLASS =
    `${LIQUID_GLASS_TRANSLUCENT_CLASS} liquid-glass-translucent-action`;

/**
 * Interactive liquid-glass state class constants.
 */
export const LIQUID_GLASS_HOVER_CLASS = "liquid-glass-hover";
export const LIQUID_GLASS_SELECTED_CLASS = "liquid-glass-selected";
export const LIQUID_GLASS_PRESSED_CLASS = "liquid-glass-pressed";
export const LIQUID_GLASS_GROUP_HOVER_CLASS = "liquid-glass-group-hover";
export const LIQUID_GLASS_MODAL_ROW_HOVER_CLASS = "liquid-glass-modal-row-hover";
export const LIQUID_GLASS_MODAL_ROW_SELECTED_CLASS = "liquid-glass-modal-row-selected";

/**
 * Composed surface classes for common layout containers.
 */
export const GLASS_CARD_SURFACE_CLASS =
    `rounded-xl ${LIQUID_GLASS_FLAT_CLASS} backdrop-blur-2xl`;

export const LIQUID_TABLE_SURFACE_CLASS =
    `rounded-2xl ${LIQUID_GLASS_FLAT_CLASS}`;

export const LIQUID_FLOAT_PANEL_SURFACE_CLASS =
    `rounded-2xl ${LIQUID_GLASS_FLOAT_CLASS} backdrop-blur-2xl`;

export const LIQUID_SUBTLE_PANEL_SURFACE_CLASS =
    `rounded-2xl ${LIQUID_GLASS_SUBTLE_CLASS} backdrop-blur-2xl`;

/**
 * Standard table and form controls styling constants.
 */
export const TABLE_STICKY_CELL_BG = "bg-app-surface";
export const TABLE_CHECKBOX_CLASS =
    "mr-3 h-2.5 w-2.5 shrink-0 rounded border-gray-200 cursor-pointer accent-black";
