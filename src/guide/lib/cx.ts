/** Join class names, skipping empty ones: cx('btn', active && 'is-on'). */
export function cx(...names: (string | false | null | undefined)[]) {
  return names.filter(Boolean).join(' ');
}
