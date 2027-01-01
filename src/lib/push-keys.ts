// Server only. The web push keys, cleaned of stray characters from copying them into the settings
// (a leading "=", quotes or spaces), and checked to be a real pair.
import "server-only";
import { createECDH } from "crypto";

const clean = (v?: string) => (v || '').trim().replace(/^[=\s"']+|[=\s"']+$/g, '').replace(/\+/g, '-').replace(/\//g, '_')

export function pushKeys(): { publicKey: string; privateKey: string; subject: string } | null {
  const publicKey = clean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY), privateKey = clean(process.env.VAPID_PRIVATE_KEY)
  const contact = clean(process.env.VAPID_SUBJECT)
  const subject = /^(https:\/\/|mailto:)/.test(contact) ? contact : 'https://learning.dglobalgrowthfield.com'
  try {
    const pair = createECDH('prime256v1')
    pair.setPrivateKey(Buffer.from(privateKey, 'base64url'))
    return pair.getPublicKey('base64url') === publicKey ? { publicKey, privateKey, subject } : null
  } catch {
    return null
  }
}
