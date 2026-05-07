import { Link } from 'react-router'

interface FooterLink {
  label: string
  href: string
}

interface FooterLinkColumn {
  title: string
  links: FooterLink[]
}

interface FooterTextColumn {
  title: string
  items: { label: string }[]
}

const linkColumns: FooterLinkColumn[] = [
  {
    title: '产品',
    links: [
      { label: '功能', href: '/#features' },
      { label: '定价', href: '/#pricing' },
      { label: '集成', href: '/#integration' },
      { label: '更新日志', href: '/' },
    ],
  },
  {
    title: '解决方案',
    links: [
      { label: '单店沙龙', href: '/client' },
      { label: '连锁沙龙', href: '/admin' },
      { label: '美容学校', href: '/beautician' },
      { label: '水疗中心', href: '/client' },
    ],
  },
  {
    title: '资源',
    links: [
      { label: '帮助中心', href: '/' },
      { label: 'API 文档', href: '/' },
      { label: '社区', href: '/' },
      { label: '博客', href: '/' },
    ],
  },
]

const textColumn: FooterTextColumn = {
  title: '联系我们',
  items: [
    { label: 'hello@beautyai.com' },
    { label: '+86 400-888-8888' },
  ],
}

export default function Footer() {
  return (
    <footer className="w-full bg-[#111111]" style={{ paddingTop: 80, paddingBottom: 40 }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 md:gap-6">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-block mb-3">
              <span className="font-display text-xl font-light text-white tracking-tight">
                BeautyAI
              </span>
            </Link>
            <p className="text-sm text-[#999999]">智能美容院管理</p>
          </div>

          {/* Link Columns */}
          {linkColumns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-medium text-white mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-[#999999] hover:text-[#e04496] transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Text Column */}
          <div>
            <h4 className="text-sm font-medium text-white mb-4">{textColumn.title}</h4>
            <ul className="space-y-2.5">
              {textColumn.items.map((item) => (
                <li key={item.label}>
                  <span className="text-sm text-[#999999]">{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="mt-16 pt-6 flex flex-col md:flex-row items-center justify-between gap-4"
          style={{ borderTop: '1px solid #333333' }}
        >
          <p className="text-sm text-[#666666]">
            &copy; 2024 BeautyAI. 保留所有权利。
          </p>
          <div className="flex items-center gap-6">
            <a href="/" className="text-sm text-[#666666] hover:text-[#e04496] transition-colors duration-300">
              隐私政策
            </a>
            <a href="/" className="text-sm text-[#666666] hover:text-[#e04496] transition-colors duration-300">
              服务条款
            </a>
            <a href="/" className="text-sm text-[#666666] hover:text-[#e04496] transition-colors duration-300">
              Cookie 设置
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
