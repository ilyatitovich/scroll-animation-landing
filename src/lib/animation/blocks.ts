import {
  animate,
  createTimeline,
  eases,
  onScroll,
  set,
  type AnimationParams,
  type TargetsParam,
  type JSAnimation
} from 'animejs'
import {
  getOffsetValue,
  getDurationValue,
  getEaseValue,
  getStaggerValue,
  buildEnterString
} from './utils'
import { AnimatedItemsObserver } from './items-observer'

export const blockAnimationConfig = {
  duration: 800,
  ease: eases.outExpo,
  stagger: 100,
  clipFrom: 'inset(100% 0% 0% 0% round calc(var(--spacing) * 4))',
  clipTo: 'inset(0% 0% 0% 0% round calc(var(--spacing) * 4))',
  clipNone: 'inset(0% 0% 0% 0% round calc(var(--spacing) * 0))'
}

let processedElements = new WeakSet()

export function initBlocksAnimation(): void {
  requestAnimationFrame(() => {
    gather()
    new AnimatedItemsObserver('block', gather)
  })
}

function gather(): void {
  const candidates = [
    ...document.querySelectorAll<HTMLElement>('[data-tweenblock-wrapper]'),
    ...document.querySelectorAll<HTMLElement>('[data-tweenblock]')
  ]

  for (const el of candidates) {
    if (!el.isConnected || !el.parentElement || processedElements.has(el)) {
      continue
    }

    const isWrapper = el.hasAttribute('data-tweenblock-wrapper')
    const items = isWrapper
      ? Array.from(el.querySelectorAll<HTMLElement>('[data-tweenblock-item]'))
      : [el]

    if (items.length === 0) continue

    const offset = getOffsetValue(el, 'block')
    const stagger = isWrapper
      ? getStaggerValue(el, 'block', blockAnimationConfig.stagger)
      : 0
    const duration = getDurationValue(
      el,
      'block',
      blockAnimationConfig.duration
    )
    const ease = getEaseValue(el, 'block', blockAnimationConfig.ease)

    items.forEach(item => {
      if (processedElements.has(item)) return

      set(item, {
        scale: '0',
        skewX: '12deg',
        skewY: '10deg',
        opacity: '0',
        clipPath: blockAnimationConfig.clipFrom
      })
      processedElements.add(item)
    })

    const timeline = createTimeline({
      autoplay: onScroll({
        target: el,
        enter: buildEnterString(offset),
        leave: 'top top',
        sync: 'play'
      })
    })

    items.forEach((item, index) => {
      const anim = animate(item, {
        scale: ['0', '1'],
        skewX: ['12deg', '0deg'],
        skewY: ['10deg', '0deg'],
        opacity: ['0', '1'],
        clipPath: [blockAnimationConfig.clipFrom, blockAnimationConfig.clipTo],
        duration,
        ease
      })

      timeline.sync(anim, index * stagger)
    })

    processedElements.add(el)
  }
}

export function revealBlock(
  targets: TargetsParam,
  params?: AnimationParams
): JSAnimation {
  return animate(targets, {
    scale: ['0', '1'],
    skewX: ['12deg', '0deg'],
    skewY: ['10deg', '0deg'],
    opacity: ['0', '1'],
    clipPath: [blockAnimationConfig.clipFrom, blockAnimationConfig.clipTo],
    duration: blockAnimationConfig.duration,
    ease: blockAnimationConfig.ease,
    autoplay: false,
    ...params
  })
}

export function hideBlockTween(
  targets: TargetsParam,
  params?: AnimationParams
): JSAnimation {
  return animate(targets, {
    scale: '0',
    skewX: '12deg',
    skewY: '10deg',
    opacity: '0',
    clipPath: blockAnimationConfig.clipFrom,
    duration: blockAnimationConfig.duration,
    ease: blockAnimationConfig.ease,
    ...params
  })
}

export function initBlocksTween(
  targets: TargetsParam,
  params?: AnimationParams
): JSAnimation {
  return set(targets, {
    scale: '0',
    skewX: '12deg',
    skewY: '10deg',
    opacity: '0',
    clipPath: blockAnimationConfig.clipFrom,
    ...params
  })
}
