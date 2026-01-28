'use client';

import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { BLOCKS, MARKS, Document } from '@contentful/rich-text-types';
import { ReactNode } from 'react';

interface RichTextRendererProps {
    document: Document | null | undefined;
    className?: string;
}

const options = {
    renderMark: {
        [MARKS.BOLD]: (text: ReactNode) => <strong>{text}</strong>,
        [MARKS.ITALIC]: (text: ReactNode) => <em>{text}</em>,
        [MARKS.UNDERLINE]: (text: ReactNode) => <u>{text}</u>,
        [MARKS.CODE]: (text: ReactNode) => <code>{text}</code>,
    },
    renderNode: {
        [BLOCKS.PARAGRAPH]: (node: unknown, children: ReactNode) => <p>{children}</p>,
        [BLOCKS.HEADING_1]: (node: unknown, children: ReactNode) => <h1>{children}</h1>,
        [BLOCKS.HEADING_2]: (node: unknown, children: ReactNode) => <h2>{children}</h2>,
        [BLOCKS.HEADING_3]: (node: unknown, children: ReactNode) => <h3>{children}</h3>,
        [BLOCKS.HEADING_4]: (node: unknown, children: ReactNode) => <h4>{children}</h4>,
        [BLOCKS.HEADING_5]: (node: unknown, children: ReactNode) => <h5>{children}</h5>,
        [BLOCKS.HEADING_6]: (node: unknown, children: ReactNode) => <h6>{children}</h6>,
        [BLOCKS.UL_LIST]: (node: unknown, children: ReactNode) => <ul>{children}</ul>,
        [BLOCKS.OL_LIST]: (node: unknown, children: ReactNode) => <ol>{children}</ol>,
        [BLOCKS.LIST_ITEM]: (node: unknown, children: ReactNode) => <li>{children}</li>,
        [BLOCKS.QUOTE]: (node: unknown, children: ReactNode) => <blockquote>{children}</blockquote>,
        [BLOCKS.HR]: () => <hr />,
    },
};

export function RichTextRenderer({ document, className }: RichTextRendererProps) {
    if (!document) {
        return null;
    }

    return (
        <div className={className}>
            {documentToReactComponents(document, options)}
        </div>
    );
}
