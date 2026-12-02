import DOMPurify from 'dompurify';
import { marked } from 'marked';
import type { ParsedWikiDocument, WikiTocItem } from './types';

marked.setOptions({
    gfm: true,
    breaks: false,
});

function slugify(input: string): string {
    return input
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

function parseFrontMatter(rawMarkdown: string): { data: Record<string, string>; content: string } {
    if (!rawMarkdown.startsWith('---')) {
        return { data: {}, content: rawMarkdown };
    }

    const lines = rawMarkdown.split('\n');
    let endIndex = -1;

    for (let index = 1; index < lines.length; index += 1) {
        if (lines[index].trim() === '---') {
            endIndex = index;
            break;
        }
    }

    if (endIndex === -1) {
        return { data: {}, content: rawMarkdown };
    }

    const data: Record<string, string> = {};
    const matterLines = lines.slice(1, endIndex);

    matterLines.forEach((line) => {
        const separatorIndex = line.indexOf(':');
        if (separatorIndex < 0) {
            return;
        }

        const key = line.slice(0, separatorIndex).trim();
        const rawValue = line.slice(separatorIndex + 1).trim();

        if (!key) {
            return;
        }

        data[key] = rawValue.replace(/^['\"]|['\"]$/g, '');
    });

    const content = lines.slice(endIndex + 1).join('\n').trimStart();
    return { data, content };
}

export async function parseWikiMarkdown(rawMarkdown: string): Promise<ParsedWikiDocument> {
    const { data, content } = parseFrontMatter(rawMarkdown);
    const rendered = await marked.parse(content);
    const html = typeof rendered === 'string' ? rendered : '';

    const parser = new DOMParser();
    const parsedDocument = parser.parseFromString(html, 'text/html');
    const toc: WikiTocItem[] = [];
    const slugCount = new Map<string, number>();

    parsedDocument.querySelectorAll('h2, h3').forEach((heading) => {
        const headingText = (heading.textContent ?? '').trim();
        if (!headingText) {
            return;
        }

        const baseSlug = slugify(headingText) || 'section';
        const count = slugCount.get(baseSlug) ?? 0;
        slugCount.set(baseSlug, count + 1);
        const id = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;

        heading.id = id;

        toc.push({
            id,
            text: headingText,
            level: heading.tagName.toLowerCase() === 'h2' ? 2 : 3,
        });
    });

    parsedDocument.querySelectorAll('table').forEach((table) => {
        const wrapper = parsedDocument.createElement('div');
        wrapper.className = 'wiki__table-container';
        table.parentNode?.insertBefore(wrapper, table);
        wrapper.appendChild(table);
    });

    parsedDocument.querySelectorAll('pre').forEach((pre) => {
        const wrapper = parsedDocument.createElement('div');
        wrapper.className = 'wiki__code-wrapper';
        pre.parentNode?.insertBefore(wrapper, pre);
        wrapper.appendChild(pre);
    });

    const sanitizedHtml = DOMPurify.sanitize(parsedDocument.body.innerHTML);

    return {
        meta: {
            title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : 'Untitled',
            updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : undefined,
            description: typeof data.description === 'string' ? data.description : undefined,
        },
        html: sanitizedHtml,
        toc,
    };
}
