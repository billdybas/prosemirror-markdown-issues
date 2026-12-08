// A whitespace-only text node with emphasis of its own is written before the
// emphasis that ends there closes, so it can't close. See README.md.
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

// Emphasis on a lone space can't be written, so in each case the spaces lose
// their marks. The letters keep theirs.
const cases = [
  {
    // Bold over "a ", then italic over " b": the space between is both.
    name: 'bold "a", bold-and-italic space, italic "b"',
    doc: paragraph(text("a", "strong"), text(" ", "em", "strong"), text("b", "em")),
    expected: paragraph(text("a", "strong"), text(" "), text("b", "em")),
    expectedMarkdown: "**a** *b*",
  },
  {
    name: 'italic "a", bold space, italic space, plain "b"',
    doc: paragraph(text("a", "em"), text(" ", "strong"), text(" ", "em"), text("b")),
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
