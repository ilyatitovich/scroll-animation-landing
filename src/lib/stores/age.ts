import { persistentBoolean } from '@nanostores/persistent'

export const $ageIsVerified = persistentBoolean('ageVerified', false)
