// Emphasis on whitespace-only text leaves literal asterisks behind, or deletes
// text that follows. See README.md.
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

// Emphasis on a lone space can't be written, so the spaces lose their marks.
const cases = [
  {
    name: "two italic spaces in one paragraph",
    doc: paragraph(text("a"), text(" ", "em"), text("b"), text(" ", "em"), text("c")),
    expected: paragraph(text("a b c")),
    expectedMarkdown: "a b c",
  },
  {
    name: "one bold-and-italic space",
    doc: paragraph(text("a"), text(" ", "em", "strong"), text("b")),
    expected: paragraph(text("a b")),
    expectedMarkdown: "a b",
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
