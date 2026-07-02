import type { EasingFunction, Spring } from 'animejs'
import { toNumber } from '../utils'

export type AnimatedItemType = 'block' | 'text'

export function getOffsetValue(
  el: HTMLElement,
  type: AnimatedItemType
): string {
  return el.getAttribute(`data-tween${type}-offset`) ?? ''
}

export function getStaggerValue(
  el: HTMLElement,
  type: AnimatedItemType,
  defaultValue: number
): number {
  return toNumber(el.getAttribute(`data-tween${type}-stagger`), defaultValue)
}

export function getEaseValue(
  el: HTMLElement,
  type: AnimatedItemType,
  defaultValue: EasingFunction | Spring
): EasingFunction | string | Spring {
  return el.getAttribute(`data-tween${type}-ease`) ?? defaultValue
}

export function getDurationValue(
  el: HTMLElement,
  type: AnimatedItemType,
  defaultValue: number
): number {
  return toNumber(el.getAttribute(`data-tween${type}-duration`), defaultValue)
}

export function buildEnterString(str: string): string {
  return str ? `bottom bottom${str}` : 'bottom bottom'
}
