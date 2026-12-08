// Bold and italic changing flush against each other produce `*` runs that
// CommonMark pairs differently from what the document means. See README.md.
import assert from "node:assert/strict";
import { test } from "node:test";
import { schema, defaultMarkdownParser, defaultMarkdownSerializer } from "prosemirror-markdown";

const text = (value, ...marks) => schema.text(value, marks.map((name) => schema.marks[name].create()));
const paragraph = (...content) => schema.node("doc", null, [schema.node("paragraph", null, content)]);
// One entry per inline node, like `"a" (em, strong)`, so a failure shows a readable diff.
const inlineNodes = (doc) => {
  const nodes = [];
  doc.descendants((node) => {
    if (!node.isInline) return;
    const marks = node.marks.map((mark) => mark.type.name).join(", ");
    nodes.push(`${node.isText ? JSON.stringify(node.text) : node.type.name}${marks ? ` (${marks})` : ""}`);
  });
  return nodes;
};

// The expected Markdown writes italic as `_` where `*` would merge with bold's
// delimiters. `_` runs never merge or pair with `*` runs.
const cases = [
  {
    name: 'bold "a", italic "a", bold-and-italic "a"',
    doc: paragraph(text("x "), text("a", "strong"), text("a", "em"), text("a", "em", "strong"), text(" x")),
    expected: paragraph(text("x "), text("a", "strong"), text("a", "em"), text("a", "em", "strong"), text(" x")),
    expectedMarkdown: "x **a**_a**a**_ x",
  },
  {
    name: 'italic "a", bold-and-italic "a", bold "a"',
    doc: paragraph(text("x "), text("a", "em"), text("a", "em", "strong"), text("a", "strong"), text(" x")),
    expected: paragraph(text("x "), text("a", "em"), text("a", "em", "strong"), text("a", "strong"), text(" x")),
    expectedMarkdown: "x _a**a**_**a** x",
  },
];

for (const { name, doc, expected, expectedMarkdown } of cases) {
  test(name, (t) => {
    const markdown = defaultMarkdownSerializer.serialize(doc);
    t.diagnostic(`serialized as ${JSON.stringify(markdown)}`);
    assert.deepEqual(inlineNodes(defaultMarkdownParser.parse(markdown)), inlineNodes(expected));
  });

  test(`control: ${JSON.stringify(expectedMarkdown)} reads back as the expected document`, () => {
    assert.deepEqual(inlineNodes(defaultMarkdownParser.parse(expectedMarkdown)), inlineNodes(expected));
  });
}
