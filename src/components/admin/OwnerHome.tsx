import type { I18nClient } from '@payloadcms/translations'
import type { Payload, TypedUser } from 'payload'
import { hasRole } from '@/access'
import { activePack } from '@/packs'

type Props = { payload: Payload; i18n: I18nClient; user?: TypedUser | null }

const words = {
  en: {
    hello: 'What would you like to do?',
    addHint: 'Photo, name and details',
    manageHint: 'Details, photos, sold out, take off the site',
    inbox: 'Messages from visitors',
    inboxNew: (n: number) => (n ? `${n} new` : 'Nothing new'),
    spotlight: 'Change the headline picks',
    spotlightHint: 'The big row at the top of the home page',
    hours: 'Hours, address and contact',
    hoursHint: 'Opening hours, phone, WhatsApp, WeChat…',
    pages: 'Home page text',
    pagesHint: 'Headings, text and pictures of the home page',
    wording: 'Buttons and form text',
    wordingHint: 'Send button, thank-you message, "sold out"…',
    team: 'Team',
    teamHint: 'Photos and bios of your people',
    view: 'Open my website',
    transfer: 'Export or import the whole site',
    transferHint: 'One file to move to another server, or to keep as a copy',
    editSite: 'Change text on the website',
    editSiteHint: 'Open the site, press "Edit text", click what you want to change',
    more: 'Everything else is in the menu (☰) at the top left.',
  },
  zh: {
    hello: '今天要做什么？',
    addHint: '拍照、填名称和信息',
    manageHint: '改信息、换图、标售罄、下架',
    inbox: '客人留言',
    inboxNew: (n: number) => (n ? `${n} 条新留言` : '暂无新留言'),
    spotlight: '换头条推荐',
    spotlightHint: '首页最显眼的那一排',
    hours: '营业时间、地址和联系方式',
    hoursHint: '营业时间、电话、WhatsApp、微信等',
    pages: '首页文字',
    pagesHint: '首页各区块的标题、文字和图片',
    wording: '按钮和提示文字',
    wordingHint: '发送按钮、感谢语、「售罄」字样等',
    team: '团队风采',
    teamHint: '店长和员工的照片与介绍',
    view: '打开我的网站',
    transfer: '整站导出 / 导入',
    transferHint: '一个文件搬到另一台服务器，或者留作备份',
    editSite: '在网站上直接改文字',
    editSiteHint: '打开网站，点「修改文字」，再点想改的那句话',
    more: '其他功能都在左上角的菜单（☰）里。',
  },
}

/**
 * Top of the admin home page: big buttons for the handful of things a shop owner does every
 * week. For shop owners it also hides Payload's grid of every collection, which is the site's
 * structure rather than their daily work (the full menu stays in the ☰ menu).
 */
export async function OwnerHome({ payload, i18n, user }: Props) {
  const zh = i18n.language.startsWith('zh')
  const s = zh ? words.zh : words.en
  const label = activePack.listingLabels ?? {
    singular: { en: 'Item', zh: '商品/服务' },
    plural: { en: 'Products & services', zh: '商品与服务' },
  }
  const addTitle = zh ? `新增${label.singular.zh}` : `Add a ${label.singular.en.toLowerCase()}`
  const manageTitle = zh ? `管理${label.plural.zh}` : `Edit ${label.plural.en.toLowerCase()}`
  const admin = payload.config.routes.admin
  const isAdmin = hasRole(user as { roles?: ('admin' | 'editor')[] }, 'admin')
  const [newInquiries, branches] = await Promise.all([
    payload.count({ collection: 'inquiries', where: { status: { equals: 'new' } } }).then((r) => r.totalDocs),
    payload.count({ collection: 'branches' }).then((r) => r.totalDocs),
  ])
  const tiles = [
    { href: `${admin}/collections/listings/create`, title: addTitle, hint: s.addHint, icon: '＋', primary: true },
    { href: `${admin}/collections/listings`, title: manageTitle, hint: s.manageHint, icon: '✎' },
    {
      href: `${admin}/collections/inquiries?where[status][equals]=new`,
      title: s.inbox,
      hint: s.inboxNew(newInquiries),
      icon: '✉',
      badge: newInquiries,
    },
    { href: `${admin}/collections/spotlights`, title: s.spotlight, hint: s.spotlightHint, icon: '★' },
    {
      href: branches ? `${admin}/collections/branches` : `${admin}/globals/site`,
      title: s.hours,
      hint: s.hoursHint,
      icon: '⌚',
    },
    { href: `${admin}/collections/team-members`, title: s.team, hint: s.teamHint, icon: '☺' },
    { href: '/?edit=1', title: s.editSite, hint: s.editSiteHint, icon: '✐' },
    { href: `${admin}/collections/pages`, title: s.pages, hint: s.pagesHint, icon: '▤' },
    { href: `${admin}/globals/wording`, title: s.wording, hint: s.wordingHint, icon: 'Aa' },
    ...(isAdmin ? [{ href: `${admin}/transfer`, title: s.transfer, hint: s.transferHint, icon: '⇅' }] : []),
  ]

  return (
    <section className="owner-home">
      {/* Owners get the shortcuts only; the admin keeps Payload's full dashboard below. */}
      {!isAdmin && <style>{`.modular-dashboard, .dashboard-breadcrumb-dropdown { display: none !important; }`}</style>}
      <style>{css}</style>
      <h2 className="owner-home__hello">{s.hello}</h2>
      <div className="owner-home__grid">
        {tiles.map((tile) => (
          <a key={tile.href} href={tile.href} className={`owner-home__tile${tile.primary ? ' is-primary' : ''}`}>
            <span className="owner-home__icon" aria-hidden>
              {tile.icon}
            </span>
            <span className="owner-home__text">
              <strong>{tile.title}</strong>
              <span>{tile.hint}</span>
            </span>
            {tile.badge ? <span className="owner-home__badge">{tile.badge}</span> : null}
          </a>
        ))}
      </div>
      <p className="owner-home__foot">
        <a href="/" target="_blank" rel="noopener noreferrer">
          {s.view} ↗
        </a>
        <span>{s.more}</span>
      </p>
    </section>
  )
}

const css = `
.owner-home { margin: 8px 0 32px; }
.owner-home__hello { margin: 0 0 16px; font-size: 22px; }
.owner-home__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
.owner-home__tile {
  display: flex; align-items: center; gap: 14px; min-height: 76px; padding: 14px 16px;
  border: 1px solid var(--theme-elevation-150); border-radius: 12px; background: var(--theme-elevation-50);
  color: var(--theme-text); text-decoration: none; position: relative;
}
.owner-home__tile:hover { border-color: var(--theme-elevation-400); }
.owner-home__tile.is-primary { background: var(--theme-text); color: var(--theme-bg); border-color: var(--theme-text); }
.owner-home__icon { font-size: 24px; width: 32px; text-align: center; flex: none; }
.owner-home__text { display: grid; gap: 2px; }
.owner-home__text strong { font-size: 17px; }
.owner-home__text span { font-size: 13px; opacity: .75; }
.owner-home__badge {
  position: absolute; top: 10px; right: 12px; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px;
  background: #c62828; color: #fff; font-size: 12px; font-weight: 700; display: grid; place-items: center;
}
.owner-home__foot { display: flex; flex-wrap: wrap; gap: 8px 20px; margin: 16px 0 0; font-size: 14px; opacity: .85; }
`
