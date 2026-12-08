# 04 · A link on whitespace-only text that also has emphasis disappears

A space that is both linked and italic loses its link. Emphasis on a lone space can't be written in Markdown, but a link on one can: `[ ](https://example.com)`.

```sh
node --test 04-link-on-whitespace-only-text-dropped/
```

## Current behavior (1.14.1)

| Document | Written as | Reads back as |
|---|---|---|
| `"a" · " " (em, link) · "b"` | `a** b` | `"a** b"` |

The link is gone, and a stray `**` is left in the text.

## Desired behavior

| Written as | Reads back as |
|---|---|
| `a[ ](https://example.com)b` | `"a" · " " (link) · "b"` |

## Notes

- The stray `**` comes from [07](../07-emphasis-on-spaces-leaves-asterisks-and-drops-text/). With that fixed, this case is written `a b`, which still loses the link.
- The space is moved out of the italic and out of the link together: `a*[](https://example.com)* b` before cleanup. The now-empty link is then removed as an empty pair.
- To keep the link, whitespace-only text carrying a mark that can sit on whitespace (a link) could drop the emphasis that opens or closes on it. That's better than moving the whole node out of its marks.
