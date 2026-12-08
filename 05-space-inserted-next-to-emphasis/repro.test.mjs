// Emphasis that starts or ends with punctuation, written directly against a
// letter, gets a space inserted next to it, which changes the text.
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

// The expected Markdown writes the letter outside the delimiters as a numeric
// character reference: punctuation to the flanking rules, the same letter
// when read back.
const cases = [
  {
    name: 'bold "(a)" followed directly by a letter',
    doc: paragraph(text("see "), text("(a)", "strong"), text("b")),
    expected: paragraph(text("see "), text("(a)", "strong"), text("b")),
    expectedMarkdown: "see **(a)**&#x62;",
  },
  {
    name: 'italic "(a)" directly after a letter',
    doc: paragraph(text("see"), text("(a)", "em"), text(" b")),
    expected: paragraph(text("see"), text("(a)", "em"), text(" b")),
    expectedMarkdown: "se&#x65;*(a)* b",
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
