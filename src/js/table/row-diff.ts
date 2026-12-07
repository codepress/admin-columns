const parse = (html: string): HTMLTemplateElement => {
    const template = document.createElement('template');
    template.innerHTML = html;

    return template;
}

const HYDRATION_MARKERS = ['data-ac-tooltip-init', 'data-ac-json-init', 'data-show-more-init'];

// Undo what hydrateContent() does to markup, so hydrated and freshly rendered content compare equal.
const removeHydration = (root: ParentNode): void => {
    HYDRATION_MARKERS.forEach(marker => {
        root.querySelectorAll(`[${marker}]`).forEach(el => el.removeAttribute(marker));
    });

    root.querySelectorAll('[data-ac-tip], .row-actions a').forEach(el => el.removeAttribute('title'));
    root.querySelectorAll('[data-component="ac-json"]').forEach(el => el.replaceChildren());
}

const serialise = (template: HTMLTemplateElement): string => {
    return template.innerHTML.replace(/>\s+</g, '><').trim();
}

export const normaliseCellHtml = (html: string): string => {
    const template = parse(html);
    template.content.querySelectorAll('.row-actions').forEach(el => el.remove());
    removeHydration(template.content);

    return serialise(template);
}

export const removeRowActions = (html: string): string => {
    const template = parse(html);
    template.content.querySelectorAll('.row-actions').forEach(el => el.remove());

    return template.innerHTML;
}

export const extractRowActions = (td: Element): string => {
    const actions = td.querySelector('.row-actions');

    if (!actions) {
        return '';
    }

    const template = parse(actions.outerHTML);
    removeHydration(template.content);

    return serialise(template);
}

export const diffClasses = (previousServer: string[], nextServer: string[]): { add: string[], remove: string[] } => {
    return {
        add: nextServer.filter(name => !previousServer.includes(name)),
        remove: previousServer.filter(name => !nextServer.includes(name)),
    };
}
