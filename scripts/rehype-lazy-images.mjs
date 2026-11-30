import { visit } from 'unist-util-visit';

/**
 * Add safe default loading behavior to markdown/content images.
 * Skips images that already declare loading.
 */
export default function rehypeLazyImages() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'img') return;
      const props = node.properties || (node.properties = {});
      if (props.loading == null) props.loading = 'lazy';
      if (props.decoding == null) props.decoding = 'async';
    });
  };
}
