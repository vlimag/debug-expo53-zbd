import React from 'react';
import { View, Text } from 'react-native';

import { BoldLabel, PrimaryLabel } from '../components/atoms/styled-atoms/styled';

type HtmlNode = {
  type: 'tag' | 'text';
  tagName?: string; // e.g. 'p', 'span', 'strong'
  content?: string; // for text nodes
  children?: HtmlNode[];
};

const removeInlineStyles = (html: string): string => {
  return html.replace(/style="[^"]*"/gi, '');
};

/**
 * Converts a small subset of HTML into a tree of HtmlNode objects.
 * NOTE: Very naive, only good for well-formed, simple HTML.
 */
const parseHtml = (html: string): HtmlNode[] => {
  const stack: HtmlNode[] = [{ type: 'tag', tagName: 'root', children: [] }];
  let currentTextBuffer = '';

  // A simple tokenizer that splits on <...> boundaries:
  // e.g. "Hello <strong>World</strong>" => ["Hello ", "<strong>", "World", "</strong>"]
  // This won't handle comments, doctype, etc. It's intentionally minimal.
  const tokens = html
    .split(/(<[^>]*>)/) // keep the tags in the array
    .filter((token) => Boolean(token)); // remove empty strings

  const pushTextIfNeeded = () => {
    const text = currentTextBuffer.trim();
    if (text) {
      const parent = stack[stack.length - 1];
      parent.children?.push({ type: 'text', content: text });
    }
    currentTextBuffer = '';
  };

  tokens.forEach((token) => {
    if (token.startsWith('<')) {
      const isClosingTag = /^<\/\s*/.test(token);
      const tagMatch = token.match(/^<\/?\s*([a-zA-Z0-9]+)/);

      if (!tagMatch) {
        currentTextBuffer += token;
        return;
      }

      const tagName = tagMatch[1].toLowerCase();

      if (tagName === 'br') {
        // handling <br> as a self-closing tag that inserts a newline (or line-break node).
        pushTextIfNeeded();

        // Add a text node with a newline or some marker, e.g. "\n"
        const parent = stack[stack.length - 1];
        parent.children?.push({
          type: 'text',
          content: '\n',
        });

        // Since <br> doesn't have children or a closing tag, we return here.
        return;
      }

      if (isClosingTag) {
        // We encountered something like </p> or </div>
        pushTextIfNeeded();
        // Pop until we find a matching tag:
        while (stack.length > 1) {
          const popped = stack.pop();
          if (popped?.tagName === tagName) {
            break;
          }
        }
      } else {
        // It's an opening tag <p>, <div>, <strong>, ...
        pushTextIfNeeded();
        const parent = stack[stack.length - 1];

        const newNode: HtmlNode = {
          type: 'tag',
          tagName,
          children: [],
        };
        parent.children?.push(newNode);
        stack.push(newNode);
      }
    } else {
      // It's just text outside of angle brackets
      currentTextBuffer += token;
    }
  });

  // Flush any remaining text
  pushTextIfNeeded();

  // The entire parsed tree is in stack[0].children
  // We skip the "root" pseudo-element and return its children
  return stack[0].children || [];
};

/**
 * Recursively transform our HtmlNode tree into actual React elements.
 */
function renderHtmlNodes(nodes: HtmlNode[], parentTag?: string): React.ReactNode[] {
  return nodes.map((node, idx) => {
    // 1) If it's text
    if (node.type === 'text') {
      if (parentTag === 'strong') {
        // no "else" after return
        return <BoldLabel key={`text-${idx}`}>{node.content} </BoldLabel>;
      }
      return <PrimaryLabel key={`text-${idx}`}>{node.content} </PrimaryLabel>;
    }

    // 2) It's a tag node
    const { tagName, children } = node;
    // Recurse, passing `tagName` as the new `parentTag`
    const childElements = renderHtmlNodes(children || [], tagName);

    switch (tagName) {
      case 'p':
      case 'span':
        return <PrimaryLabel key={`el-${idx}`}>{childElements}</PrimaryLabel>;

      case 'strong':
        // We do *not* wrap with BoldLabel here if we already do it at the text level
        return <React.Fragment key={`el-${idx}`}>{childElements}</React.Fragment>;

      case 'ul':
      case 'ol':
        return (
          <View key={`el-${idx}`} style={{ marginVertical: 4 }}>
            {childElements}
          </View>
        );

      case 'li':
        return (
          <View key={`el-${idx}`} style={{ flexDirection: 'row', marginVertical: 2 }}>
            <Text style={{ marginRight: 6 }}>•</Text>
            <PrimaryLabel style={{ flex: 1 }}>{childElements}</PrimaryLabel>
          </View>
        );

      case 'div':
      case 'body':
        return <View key={`el-${idx}`}>{childElements}</View>;
      case 'br':
        return <Text key={`el-${idx}`}>{'\n'}</Text>;

      default:
        return <View key={`el-${idx}`}>{childElements}</View>;
    }
  });
}

/**
 * Public function you call to convert HTML -> React Native components.
 */
export function parseHtmlToComponents(html: string): React.ReactNode {
  if (!html || !html.trim()) {
    return null;
  }

  // 1) Remove inline style attributes if desired
  const sanitized = removeInlineStyles(html);

  // 2) Parse into a minimal AST
  const ast = parseHtml(sanitized);

  // 3) Convert AST nodes into a tree of RN components
  const elements = renderHtmlNodes(ast);

  // wrap in a top-level container
  return <>{elements}</>;
}
