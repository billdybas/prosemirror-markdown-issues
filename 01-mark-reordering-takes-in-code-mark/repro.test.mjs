// Reordering mixable marks can pull in the code mark, so marked inline code
// loses a mark and is written with doubled backticks. See README.md.
import assert from "node:assert/strict";
import { test } from "node:test";
import MarkdownIt from "markdown-it";
import { Schema } from "prosemirror-model";
import {
  schema as base, defaultMarkdownParser, defaultMarkdownSerializer, MarkdownParser, MarkdownSerializer,
} from "prosemirror-markdown";

// The default schema with a third mixable mark, GFM-style strikethrough,
// ranked before code as in common setups.
const schema = new Schema({
  nodes: base.spec.nodes,
  marks: base.spec.marks.addBefore("code", "strikethrough", { parseDOM: [{ tag: "s" }], toDOM: () => ["s", 0] }),
});
const serializer = new MarkdownSerializer(defaultMarkdownSerializer.nodes, {
  ...defaultMarkdownSerializer.marks,
  strikethrough: { open: "~~", close: "~~", mixable: true, expelEnclosingWhitespace: true },
});
const parser = new MarkdownParser(schema, MarkdownIt("commonmark", { html: false }).enable("strikethrough"), {
  ...defaultMarkdownParser.tokens,
  s: { mark: "strikethrough" },
});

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
    name: 'italic-bold-struck "a", then struck code "b"',
    doc: paragraph(text("a", "em", "strong", "strikethrough"), text("b", "strikethrough", "code")),
    expected: paragraph(text("a", "em", "strong", "strikethrough"), text("b", "strikethrough", "code")),
    expectedMarkdown: "***~~a~~***~~`b`~~",
  },
];

for (const { name, doc, expected, expectedMarkdown } of cases) {
  test(name, (t) => {
    const markdown = serializer.serialize(doc);
    t.diagnostic(`serialized as ${JSON.stringify(markdown)}`);
    assert.deepEqual(inlineNodes(parser.parse(markdown)), inlineNodes(expected));
  });

  test(`control: ${JSON.stringify(expectedMarkdown)} reads back as the expected document`, () => {
    assert.deepEqual(inlineNodes(parser.parse(expectedMarkdown)), inlineNodes(expected));
  });
}
