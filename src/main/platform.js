// Small differences between the systems, without Electron: easy to test.

/**
 * On a Linux Wayland session an app may not place its own windows or read where
 * the cursor is, so the strip could not sit at the bottom of the screen or let
 * clicks through. Under X11 (XWayland, there by default on GNOME and KDE) both
 * work. Returns the arguments to start again with, or null when all is well.
 */
export function x11Args({ platform, env, argv }) {
  if (platform !== 'linux' || !env.WAYLAND_DISPLAY || !env.DISPLAY) return null;
  if (argv.some((a) => a.startsWith('--ozone-platform'))) return null; // the player's own choice, or already done
  return [...argv.slice(1), '--ozone-platform=x11'];
}
