import {
  createTimeline,
  eases,
  splitText,
  spring,
  stagger,
  TextSplitter,
  Timeline
} from 'animejs'
import { atom } from 'nanostores'
import { toNumber } from '@/lib/utils'
import {
  applyLineStylesForSplitHeading,
  hideBlockTween,
  hideTextTween,
  initBlocksTween,
  revealBlock,
  revealText
} from '@/lib/animation'

export class StoryChapter extends HTMLElement {
  static DEFAULT_EASE = eases.outExpo
  static BOUNCE_EASE = (duration: number) => spring({ bounce: 0.214, duration })
  static DEFAULT_DURATION = 700

  private tweenMedias: HTMLElement[]
  private taglineSplit: TextSplitter
  private labelSplit: TextSplitter
  private textSplit: TextSplitter

  private isActive = atom(false)
  private chapterIndex: number
  private timeline?: Timeline
  private _unsubActiveState?: () => void

  constructor() {
    super()
    this.chapterIndex = toNumber(this.getAttribute('data-chapter-index'), 0)

    this.tweenMedias = Array.from(this.querySelectorAll('[data-tween-media]'))

    if (this.tweenMedias.length) {
      initBlocksTween(this.tweenMedias, { opacity: 1 })
    }

    const tagline = this.querySelector(
      '[data-story-chapter-tagline]'
    ) as HTMLElement
    const label = this.querySelector(
      '[data-story-chapter-label]'
    ) as HTMLElement
    const text = this.querySelector('[data-story-chapter-text]') as HTMLElement

    const splitOptions = { words: false, chars: false, lines: { wrap: true } }

    this.taglineSplit = splitText(tagline, splitOptions)

    this.taglineSplit.addEffect(
      ({ lines }) => (applyLineStylesForSplitHeading(lines), () => {})
    )

    this.labelSplit = splitText(label, splitOptions)
    this.textSplit = splitText(text, splitOptions)

    if (this.chapterIndex > 0) {
      this.style.opacity = '0'
      this.style.pointerEvents = 'none'
      this.style.touchAction = 'none'
    }
  }

  connectedCallback(): void {
    this.bindEvents()
  }

  disconnectedCallback(): void {
    this.unbindEvents()
  }

  private bindEvents(): void {
    this._unsubActiveState = this.isActive.subscribe(this.handleActiveState)
  }

  private unbindEvents(): void {
    this._unsubActiveState?.()
  }

  private handleActiveState = (isActive: boolean): void => {
    this.style.pointerEvents = isActive ? 'all' : 'none'
    this.style.touchAction = isActive ? 'auto' : 'none'
    this.setAttribute('data-chapter-hidden', isActive ? 'false' : 'true')
  }

  private getTextLines(): Record<string, any[]> {
    return {
      tagline: this.taglineSplit.lines,
      label: this.labelSplit.lines,
      text: this.textSplit.lines
    }
  }

  show(skipAnimation = false, force = false): void {
    if (this.isActive.get() && !force) return

    this.isActive.set(true)

    const duration = skipAnimation ? 0 : StoryChapter.DEFAULT_DURATION
    const { tagline, label, text } = this.getTextLines()

    this.timeline?.cancel()

    this.timeline = createTimeline({
      autoplay: false,
      delay: 100,
      onBegin: () => {
        if (this.isActive.get()) {
          this.style.opacity = '1'
          this.style.pointerEvents = 'all'
          this.style.touchAction = 'auto'
        }
      }
    })

    if (tagline.length) {
      this.timeline.sync(
        revealText(tagline, {
          delay: stagger(50),
          duration: duration,
          ease: StoryChapter.DEFAULT_EASE
        }),
        0
      )
    }

    if (label.length && text.length) {
      this.timeline.sync(
        revealText([...label, ...text], {
          delay: stagger(50),
          duration: duration
        }),
        0
      )
    }

    if (this.tweenMedias.length) {
      this.timeline.sync(
        revealBlock(this.tweenMedias, {
          delay: stagger(100),
          duration: duration
        }),
        0
      )
    }

    this.timeline.play()
  }

  hide(skipAnimation = false, force = false) {
    if (!this.isActive.get() && !force) return

    this.isActive.set(false)

    const duration = skipAnimation ? 0 : StoryChapter.DEFAULT_DURATION
    const { tagline, label, text } = this.getTextLines()

    this.timeline?.cancel()
    this.timeline = createTimeline({
      autoplay: false,
      onComplete: () => {
        if (!this.isActive.get()) {
          this.style.opacity = '0'
          this.style.pointerEvents = 'none'
          this.style.touchAction = 'none'
        }
      }
    })

    if (tagline.length) {
      this.timeline.sync(
        hideTextTween(tagline, {
          delay: stagger(50),
          duration: duration,
          ease: StoryChapter.DEFAULT_EASE
        }),
        0
      )
    }

    if (label.length && text.length) {
      this.timeline.sync(
        hideTextTween([...label, ...text], {
          delay: stagger(50),
          duration: duration,
          ease: StoryChapter.DEFAULT_EASE
        }),
        0
      )
    }

    if (this.tweenMedias.length) {
      this.timeline.sync(
        hideBlockTween(this.tweenMedias, {
          delay: stagger(100),
          duration: duration
        }),
        0
      )
    }

    this.timeline.play()
  }
}

customElements.define('c-story-chapter', StoryChapter)
