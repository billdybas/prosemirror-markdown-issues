# prosemirror-markdown Issues

Reproductions of Markdown serializer bugs in [prosemirror-markdown](https://code.haverbeke.berlin/prosemirror/prosemirror-markdown). Each folder has a test of the behavior the serializer should have. The tests fail on the current release, and a release that fixes a bug turns its test green.

Each test builds a document, serializes it to Markdown, parses the Markdown back with the default parser, and compares the result with the expected document. The serialized Markdown is printed with each result. Every case also has a passing **control** test: Markdown that would produce the expected document, to show the target can be written at all.

## Running

Needs Node 20 or later. The only dependencies are prosemirror-markdown and the two packages it already depends on. The tests use Node's built-in runner.

```sh
npm install
npm test                                       # all issues
node --test 03-emphasis-closes-after-trailing-space/   # one issue
```

To check a newer release:

```sh
npm install prosemirror-markdown@latest
npm test
```

## Issues

Reproduced with prosemirror-markdown **1.14.1**.

| # | Issue |
|---|---|
| [01](01-mark-reordering-takes-in-code-mark/) | Reordering mixable marks pulls in the code mark |
| [02](02-whitespace-only-text-written-before-marks-close/) | Whitespace-only text is written before the marks that end there close |
| [03](03-emphasis-closes-after-trailing-space/) | Italic closes after a trailing space |
| [04](04-link-on-whitespace-only-text-dropped/) | A link on whitespace-only text that also has emphasis disappears |
| [05](05-space-inserted-next-to-emphasis/) | A space is inserted next to emphasis that starts or ends with punctuation |
| [06](06-bold-and-italic-delimiters-pair-wrongly/) | Bold and italic changing flush against each other pair wrongly |
| [07](07-emphasis-on-spaces-leaves-asterisks-and-drops-text/) | Emphasis on spaces leaves stray asterisks, or deletes text |
