import {
  spring,
  animate,
  set,
  createTimeline,
  onScroll,
  splitText,
  stagger,
  type TargetsParam,
  type AnimationParams,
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

export const textAnimationConfig = {
  duration: 700,
  ease: spring({
    bounce: 0.214,
    duration: 700
  }),
  stagger: 100
}

let tweenTextElements: HTMLElement[]
let tweenSplitTextElements: HTMLElement[]
let tweenWrappers: HTMLElement[]

const processedElements = new WeakSet()

export function initTextAnimation(): void {
  requestAnimationFrame(() => {
    gather()
    new AnimatedItemsObserver('text', gather)
  })
}

function gather(): void {
  // Get all wrappers
  tweenWrappers = Array.from(
    document.querySelectorAll('[data-tweentext-wrapper]')
  )

  tweenWrappers.forEach(tweenWrapper => {
    if (
      !tweenWrapper.isConnected ||
      !tweenWrapper.parentElement ||
      processedElements.has(tweenWrapper)
    ) {
      return
    }

    const textItems = Array.from(
      tweenWrapper.querySelectorAll<HTMLElement>('[data-tweentext-item]')
    )

    if (textItems.length === 0) return

    const offset = getOffsetValue(tweenWrapper, 'text')
    const stgr = getStaggerValue(
      tweenWrapper,
      'text',
      textAnimationConfig.stagger
    )

    const timeline = createTimeline({
      autoplay: onScroll({
        target: tweenWrapper,
        enter: buildEnterString(offset),
        leave: 'top top',
        sync: 'play'
      })
    })

    textItems.forEach((item, index) => {
      if (!item.isConnected) return

      // Handle Split text items inside wrapper
      const shouldSplit = item.hasAttribute('data-tweentext-split')
      const duration = getDurationValue(
        item,
        'text',
        textAnimationConfig.duration
      )
      const ease = getEaseValue(item, 'text', textAnimationConfig.ease)

      if (shouldSplit) {
        const hasNoAccessible = item.hasAttribute(
          'data-tweentext-split-no-accessible'
        )
        const isHeading = item.hasAttribute('data-tweentext-is-heading')
        const splittedItems = splitText(item, {
          words: false,
          chars: false,
          lines: true,
          accessible: !hasNoAccessible
        })

        if (isHeading) {
          // @ts-ignore
          splittedItems.addEffect(({ lines }) => {
            item.style.position = 'relative'
            item.style.paddingTop = '.2em'
            item.style.marginBottom = '-.2em'
            applyLineStylesForSplitHeading(lines)
          })
        }

        splittedItems.addEffect(({ lines }) => {
          const revealTimeline = createTimeline().sync(
            animate(lines, {
              y: ['100%', '0%'],
              skewX: ['10deg', '0deg'],
              scale: ['1.04', '1'],
              opacity: ['0', '1'],
              duration: duration,
              ease: ease,
              delay: stagger(stgr),
              onComplete: () => {
                splittedItems.resizeObserver.disconnect()
              }
            }),
            0
          )
          timeline.sync(revealTimeline, index)
          return revealTimeline
        })
      } else {
        const anim = animate(item, {
          y: ['100%', '0%'],
          skewX: ['10deg', '0deg'],
          scale: ['1.04', '1'],
          opacity: ['0', '1'],
          duration: duration,
          ease: ease
        })
        timeline.sync(anim, index * stgr)
      }

      processedElements.add(item)
    })

    processedElements.add(tweenWrapper)
  })

  // Handle global Split text items
  tweenSplitTextElements = Array.from(
    document.querySelectorAll('[data-tweentext-split]')
  )

  tweenSplitTextElements.forEach(item => {
    if (
      processedElements.has(item) ||
      !item.isConnected ||
      !item.parentElement
    ) {
      return
    }

    const offset = getOffsetValue(item, 'text')
    const duration = getDurationValue(
      item,
      'text',
      textAnimationConfig.duration
    )
    const ease = getEaseValue(item, 'text', textAnimationConfig.ease)
    const hasNoAccessible = item.hasAttribute(
      'data-tweentext-split-no-accessible'
    )
    const isHeading = item.hasAttribute('data-tweentext-is-heading')
    const splittedItems = splitText(item, {
      words: false,
      chars: false,
      lines: true,
      accessible: !hasNoAccessible
    })

    if (isHeading) {
      // @ts-ignore
      splittedItems.addEffect(({ lines }) => {
        item.style.position = 'relative'
        item.style.paddingTop = '.2em'
        item.style.marginBottom = '-.2em'
        applyLineStylesForSplitHeading(lines)
      })
    }

    splittedItems.addEffect(({ lines }) =>
      animate(lines, {
        y: ['100%', '0%'],
        skewX: ['10deg', '0deg'],
        scale: ['1.04', '1'],
        opacity: ['0', '1'],
        duration: duration,
        ease: ease,
        delay: stagger(50),
        onComplete: () => {
          splittedItems.resizeObserver.disconnect()
        },
        autoplay: onScroll({
          target: item,
          enter: buildEnterString(offset),
          leave: 'top top',
          sync: 'play'
        })
      })
    )
    processedElements.add(item)
  })

  // Handle global tweentext
  tweenTextElements = Array.from(document.querySelectorAll('[data-tweentext]'))

  tweenTextElements.forEach(item => {
    if (
      processedElements.has(item) ||
      item.hasAttribute('data-tweentext-split') ||
      !item.isConnected ||
      !item.parentElement
    )
      return
    const offset = getOffsetValue(item, 'text')
    const duration = getDurationValue(
      item,
      'text',
      textAnimationConfig.duration
    )
    const ease = getEaseValue(item, 'text', textAnimationConfig.ease)
    animate(item, {
      y: ['100%', '0%'],
      skewX: ['10deg', '0deg'],
      scale: ['1.04', '1'],
      opacity: ['0', '1'],
      duration: duration,
      ease: ease,
      autoplay: onScroll({
        target: item,
        enter: buildEnterString(offset),
        leave: 'top top',
        sync: 'play'
      })
    })
    processedElements.add(item)
  })
}

export function revealText(
  tragets: TargetsParam,
  params?: AnimationParams
): JSAnimation {
  return animate(tragets, {
    y: ['100%', '0%'],
    skewX: ['10deg', '0deg'],
    scale: ['1.04', '1'],
    opacity: ['0', '1'],
    duration: textAnimationConfig.duration,
    ease: textAnimationConfig.ease,
    autoplay: false,
    ...params
  })
}

export function initTextTween(
  target: TargetsParam,
  params?: AnimationParams
): void {
  set(target, {
    y: '100%',
    skewX: '10deg',
    scale: '1.04',
    opacity: '0',
    ...params
  })
}

export function hideTextTween(
  e: TargetsParam,
  params?: AnimationParams
): JSAnimation {
  return animate(e, {
    y: ['0%', '-104%'],
    skewX: ['0deg', '-12deg'],
    scale: ['1', '.96'],
    opacity: '.2',
    duration: textAnimationConfig.duration,
    ease: textAnimationConfig.ease,
    autoplay: false,
    ...params
  })
}

export function applyLineStylesForSplitHeading(
  els: HTMLElement[],
  styles: Record<string, string> = {}
) {
  els.forEach(el => {
    Object.assign(el.style, {
      paddingBottom: '.2em',
      position: 'relative',
      marginTop: '-.2em',
      whiteSpace: 'nowrap',
      ...styles
    })
  })
}
