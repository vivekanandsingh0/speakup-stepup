import React from 'react';
import { sanitizeHref } from '@/lib/security/sanitize';

interface LexicalNode {
  type?: string;
  text?: string;
  format?: number;
  tag?: string;
  listType?: 'number' | 'bullet';
  url?: string;
  fields?: { url?: string; newTab?: boolean };
  children?: LexicalNode[];
}

function renderInline(node: LexicalNode, key: number): React.ReactNode {
  if (node.type === 'text') {
    let content: React.ReactNode = node.text ?? '';
    const fmt = node.format ?? 0;
    if (fmt & 1) content = <strong key={`b-${key}`}>{content}</strong>;
    if (fmt & 2) content = <em key={`i-${key}`}>{content}</em>;
    if (fmt & 8) content = <u key={`u-${key}`}>{content}</u>;
    if (fmt & 16) content = <code key={`c-${key}`}>{content}</code>;
    return <React.Fragment key={key}>{content}</React.Fragment>;
  }
  if (node.type === 'linebreak') {
    return <br key={key} />;
  }
  if (node.type === 'link') {
    const href = node.fields?.url || node.url || '#';
    const safeHref = sanitizeHref(href, '#');
    return (
      <a
        key={key}
        href={safeHref}
        target={node.fields?.newTab ? '_blank' : undefined}
        rel={node.fields?.newTab ? 'noopener noreferrer' : undefined}
      >
        {(node.children || []).map((c, idx) => renderInline(c, idx))}
      </a>
    );
  }
  return (node.children || []).map((c, idx) => renderInline(c, idx));
}

function renderBlock(node: LexicalNode, key: number): React.ReactNode {
  switch (node.type) {
    case 'paragraph':
      return <p key={key}>{(node.children || []).map((c, idx) => renderInline(c, idx))}</p>;
    case 'heading': {
      const Tag = (['h2', 'h3', 'h4'].includes(node.tag || '') ? node.tag : 'h2') as 'h2' | 'h3' | 'h4';
      return <Tag key={key}>{(node.children || []).map((c, idx) => renderInline(c, idx))}</Tag>;
    }
    case 'list': {
      const ListTag = node.listType === 'number' ? 'ol' : 'ul';
      return <ListTag key={key}>{(node.children || []).map((c, idx) => renderBlock(c, idx))}</ListTag>;
    }
    case 'listitem':
      return <li key={key}>{(node.children || []).map((c, idx) => renderInline(c, idx))}</li>;
    case 'quote':
      return <blockquote key={key}>{(node.children || []).map((c, idx) => renderBlock(c, idx))}</blockquote>;
    default:
      return (node.children || []).map((c, idx) => renderBlock(c, idx));
  }
}

export function RichTextRenderer({ content }: { content: unknown }) {
  if (!content) return null;
  if (typeof content === 'string') {
    return <p>{content}</p>;
  }
  const root = (content as { root?: LexicalNode }).root;
  if (!root || !Array.isArray(root.children)) return null;
  return <div className="rich-text">{root.children.map((node, idx) => renderBlock(node, idx))}</div>;
}
