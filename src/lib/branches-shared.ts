/** Branch constants shared by src/proxy.ts and the server (no database imports here). */

/** Cookie remembering the visitor's branch, and the request header src/proxy.ts passes it in. */
export const BRANCH_COOKIE = 'ostoa_branch'
export const BRANCH_HEADER = 'x-ostoa-branch'
export const BRANCH_PARAM = 'branch'
/** Pages of one branch: /locations/<slug>. */
export const LOCATIONS_PATH = '/locations'

export const isBranchSlug = (v: string | null | undefined): v is string => !!v && /^[\p{L}\p{N}-]{1,80}$/u.test(v)
