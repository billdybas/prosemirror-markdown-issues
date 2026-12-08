# 03 · Italic closes after a trailing space

Italic text that ends in a space, followed by a space that is both italic and bold, is written with the closing `*` after both spaces, where it can't close.

```sh
node --test 03-emphasis-closes-after-trailing-space/
```

## Current behavior (1.14.1)

| Document | Written as | Reads back as |
|---|---|---|
| `"a " (em) · " " (em, strong) · "b"` | `*a  * b` | `"*a  * b"` |

The italic is lost and the asterisks show as text.

## Desired behavior

Markdown that keeps `a` italic. Emphasis on a lone space can't be written, so the spaces lose theirs.

| Written as | Reads back as |
|---|---|
| `*a*  b` | `"a" (em) · "  b"` |

## Cause

The same as the first case of [02](../02-whitespace-only-text-written-before-marks-close/). The closing run is checked for flanking while the bold space's empty `****` is still in front of it, so it looks right-flanking. That empty pair is removed afterwards, which leaves the italic's `*` after the spaces.
