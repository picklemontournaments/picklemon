/**
 * On-brand avatar background colors. Used for profile PFP and Edit Avatar modal.
 * All colors align with Picklemon palette: #112652, #1E5A9E, #2563EB, #5BA8DB, #8EC8F0, #D4A843.
 */
export const AVATAR_BG_COLORS = [
  { value: "#112652", label: "Navy" },      // brand dark blue
  { value: "#1E5A9E", label: "Ocean" },     // brand mid blue
  { value: "#2563EB", label: "Sky" },       // brand blue
  { value: "#1E4A3D", label: "Forest" },    // brand teal/green accent
] as const;

export const DEFAULT_AVATAR_BG_COLOR = AVATAR_BG_COLORS[0].value;
