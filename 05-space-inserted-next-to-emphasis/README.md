# 05 · A space is inserted next to emphasis that starts or ends with punctuation

CommonMark's flanking rules decide whether a delimiter run can open or close:

- A closing run with punctuation before it and a letter after it can't close.
- An opening run with a letter before it and punctuation after it can't open.

Where emphasis would be written flush against a letter like this, the serializer inserts a space between them. The emphasis survives, but the text changes.

```sh
node --test 05-space-inserted-next-to-emphasis/
```

## Current behavior (1.14.1)

| Document | Written as | Reads back as |
|---|---|---|
| `"see " · "(a)" (strong) · "b"` | `see **(a)** b` | `"see " · "(a)" (strong) · " b"` |
| `"see" · "(a)" (em) · " b"` | `see *(a)* b` | `"see " · "(a)" (em) · " b"` |

## Desired behavior

Markdown that reads back as the same document. One way is to write the outside letter as a numeric character reference. The flanking rules treat a reference as punctuation, but it reads back as the same letter. remark's serializer (`mdast-util-to-markdown`) does this.

| Written as | Reads back as |
|---|---|
| `see **(a)**&#x62;` | the same document |
| `se&#x65;*(a)* b` | the same document |

The reference is only needed where a run would otherwise fail, so ordinary output such as `(*see below*)` is unchanged.
