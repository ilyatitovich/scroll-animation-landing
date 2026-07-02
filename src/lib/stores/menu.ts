import { atom } from 'nanostores'

export const $menuIsOpen = atom(false)

$menuIsOpen.subscribe(isOpen => {
  isOpen
    ? document.documentElement.setAttribute('data-menu-open', '')
    : document.documentElement.removeAttribute('data-menu-open')
})
