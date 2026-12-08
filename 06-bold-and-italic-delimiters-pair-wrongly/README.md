# 06 · Bold and italic changing flush against each other pair wrongly

`em` and `strong` are both written with `*`. Where they change flush against each other, their delimiters run together, and CommonMark pairs the merged run differently from what the document means:

- When bold closes and italic opens at the same point, the two make one `***` run, which can pair either way.
- When italic ends inside bold, the serializer closes bold, closes italic and reopens bold, which makes `*****`. CommonMark's "rule of 3" (emphasis rules 9 and 10) then won't pair that run with the italic's opening `*`.

```sh
node --test 06-bold-and-italic-delimiters-pair-wrongly/
```

## Current behavior (1.14.1)

| Document | Written as | Reads back as |
|---|---|---|
| `"x " · "a" (strong) · "a" (em) · "a" (em, strong) · " x"` | `x **a***a**a*** x` | `"x " · "a" (strong) · "aa" (em) · "** x"` |
| `"x " · "a" (em) · "a" (em, strong) · "a" (strong) · " x"` | `x *a**a*****a** x` | `"x *a" · "a" (strong) · "*" · "a" (strong) · " x"` |

## Desired behavior

Markdown that reads back as the same document. For example, write italic as `_` where `*` would merge with bold's delimiters. `_` runs never merge or pair with `*` runs.

| Written as | Reads back as |
|---|---|
| `x **a**_a**a**_ x` | the same document |
| `x _a**a**_**a** x` | the same document |

`_` can't open after a letter or close before one, whatever is inside. A `_` run next to a letter would need the same treatment as [05](../05-space-inserted-next-to-emphasis/).
