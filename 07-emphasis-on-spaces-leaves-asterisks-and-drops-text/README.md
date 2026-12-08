# 07 · Emphasis on spaces leaves stray asterisks, or deletes text

Spaces with emphasis of their own leave stray `**` in the output. With two such spaces in a paragraph, text after the second is deleted.

```sh
node --test 07-emphasis-on-spaces-leaves-asterisks-and-drops-text/
```

## Current behavior (1.14.1)

| Document | Written as | Reads back as |
|---|---|---|
| `"a" · " " (em) · "b" · " " (em) · "c"` | `a b**` | `"a b**"`: the `c` is gone |
| `"a" · " " (em, strong) · "b"` | `a ** b` | `"a ** b"` |

## Desired behavior

Emphasis on a lone space can't be written, so the spaces lose it.

| Written as | Reads back as |
|---|---|
| `a b c` | `"a b c"` |
| `a b` | `"a b"` |

## Cause

`processInline` moves whitespace out of emphasis. That can leave empty delimiter pairs, which its "Drop empty marks" loop then removes. The loop has two bugs:

- **Stale offsets.** It cuts the text with `text.slice` but doesn't shift the offsets of the markup after the cut. A second empty pair is then cut at its old position. In the first case, that removes ` c` instead of the second `**`.
- **Off-by-one when widening.** To find an empty pair around one it just found, it starts at `startI = i - 1` and reads `markup[startI - 1]`. That is two entries back, and it stops when `startI` is 0. So an enclosing empty pair is never found, and in the second case the italic's `**` stays.

Fixing both (cut with `patchInline`, and widen from `markup[startI - 1]` and `markup[endI + 1]` with `startI = i`) makes the first case pass. It also fixes the second case of [02](../02-whitespace-only-text-written-before-marks-close/).

The second case then reads back as `"a  b"`, with an extra space. The flanking pass runs before empty pairs are removed. It sees the closing run with `*` before it and `b` after it, and inserts a space that's no longer needed once the pair is gone. [02](../02-whitespace-only-text-written-before-marks-close/) and [03](../03-emphasis-closes-after-trailing-space/) have the same ordering problem.
