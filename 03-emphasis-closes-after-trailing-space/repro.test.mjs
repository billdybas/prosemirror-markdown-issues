// Italic text ending in a space, followed by an italic-and-bold space, is
// written with the closing `*` after both spaces, where it can't close.
// See README.md.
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

const cases = [
  {
    name: 'italic "a ", italic-and-bold space, plain "b"',
    doc: paragraph(text("a ", "em"), text(" ", "em", "strong"), text("b")),
    // Emphasis on a lone space can't be written, so the spaces lose their marks.
    expected: paragraph(text("a", "em"), text("  b")),
    expectedMarkdown: "*a*  b",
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
