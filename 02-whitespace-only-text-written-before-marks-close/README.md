# 02 · Whitespace-only text is written before the marks that end there close

Text that is only whitespace, with emphasis of its own, is written before the emphasis that ends at that point has closed. A closing delimiter after whitespace can't close, so the emphasis is lost and the asterisks show as text.

Editors produce this easily. Bold over `a `, then italic over ` b`, leaves the space between them both bold and italic.

```sh
node --test 02-whitespace-only-text-written-before-marks-close/
```

## Current behavior (1.14.1)

| Document | Written as | Reads back as |
|---|---|---|
| `"a" (strong) · " " (em, strong) · "b" (em)` | `**a ***b*` | `"**a **" · "b" (em)` |
| `"a" (em) · " " (strong) · " " (em) · "b"` | `*a* ** b` | `"a" (em) · " ** b"` |

## Desired behavior

Markdown that keeps the letters' emphasis. Emphasis on a lone space can't be written, so the spaces lose theirs.

| Written as | Reads back as |
|---|---|
| `**a** *b*` | `"a" (strong) · " " · "b" (em)` |
| `*a*  b` | `"a" (em) · "  b"` |

## Notes

- In the second case, the italic on `a` survives, but the bold space leaves a stray `**` behind. That comes from [07](../07-emphasis-on-spaces-leaves-asterisks-and-drops-text/), and with it fixed this case passes.
- In the first case, the pass that fixes flanking runs *before* empty delimiter pairs are removed. It checks bold's closing `**` while the italic space's empty `**` is still in front of it. That `*` counts as punctuation, so the closer looks right-flanking and is left alone. The empty pair is removed afterwards, which leaves the closer after the space. [03](../03-emphasis-closes-after-trailing-space/) has the same cause.
