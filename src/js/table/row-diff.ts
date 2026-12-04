const parse = (html: string): HTMLTemplateElement => {
    const template = document.createElement('template');
    template.innerHTML = html;

    return template;
}

export const normaliseCellHtml = (html: string): string => {
    const template = parse(html);
    template.content.querySelectorAll('.row-actions').forEach(el => el.remove());

    return template.innerHTML.replace(/>\s+</g, '><').trim();
}

export const removeRowActions = (html: string): string => {
    const template = parse(html);
    template.content.querySelectorAll('.row-actions').forEach(el => el.remove());

    return template.innerHTML;
}

export const extractRowActions = (td: Element): string => {
    return td.querySelector('.row-actions')?.outerHTML ?? '';
}

export const diffClasses = (previousServer: string[], nextServer: string[]): { add: string[], remove: string[] } => {
    return {
        add: nextServer.filter(name => !previousServer.includes(name)),
        remove: previousServer.filter(name => !nextServer.includes(name)),
    };
}
