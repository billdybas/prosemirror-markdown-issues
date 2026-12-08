# 01 · Reordering mixable marks pulls in the code mark

Inline code that shares text with a mixable mark loses that mark and is written with doubled backticks.

It takes three or more mixable marks, and a schema where code can share text with them. The default schema has only two mixable marks (`em` and `strong`), so the test adds GFM-style strikethrough, ranked before `code`.

```sh
node --test 01-mark-reordering-takes-in-code-mark/
```

## Current behavior (1.14.1)

| Document | Written as | Reads back as |
|---|---|---|
| `"a" (em, strong, strikethrough) · "b" (strikethrough, code)` | ``` ***~~a~~***``b`` ``` | `"a" (em, strong, strikethrough) · "b" (code)` |

The code `b` loses its strikethrough and gets doubled backticks.

## Desired behavior

| Written as | Reads back as |
|---|---|
| `` ***~~a~~***~~`b`~~ `` | the same document |

## Cause and fix

`renderInline` reorders a node's mixable marks to match the order they're already open in. When a mark sits deeper among the open marks than the node has mixable marks, `j` is greater than `len`. Then `marks.slice(i + 1, j)` runs past `len` and takes in the code mark. Code is then opened as an ordinary mark *and* written as a code span. The strikethrough lands past `len` and is never opened.

Keeping the slice within the node's mixable marks makes the test pass:

```diff
             else if (j > i)
-              marks = marks.slice(0, i).concat(marks.slice(i + 1, j)).concat(mark).concat(marks.slice(j, len))
+              marks = marks.slice(0, i).concat(marks.slice(i + 1, Math.min(j, len))).concat(mark).concat(marks.slice(Math.min(j, len), len))
```
