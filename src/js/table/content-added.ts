export const CONTENT_ADDED_EVENT = 'AC_Table_ContentAdded';

export const dispatchContentAdded = (el: HTMLElement): void => {
    el.dispatchEvent(new CustomEvent(CONTENT_ADDED_EVENT, {bubbles: true}));
};
