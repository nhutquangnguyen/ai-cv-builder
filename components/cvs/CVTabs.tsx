'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function CVTabs({ cvId }: { cvId: string }) {
  const pathname = usePathname()

  const tabs = [
    {
      name: 'Overview',
      href: `/dashboard/cvs/${cvId}`,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      description: 'View match score and analysis',
    },
    {
      name: 'Tailored CV',
      href: `/dashboard/cvs/${cvId}/edit`,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      description: 'Edit and customize your CV',
    },
    {
      name: 'Export',
      href: `/dashboard/cvs/${cvId}/export`,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
      ),
      description: 'Download your CV as PDF',
    },
  ]

  function isActive(href: string) {
    if (href === `/dashboard/cvs/${cvId}`) {
      return pathname === href
    }
    return pathname?.startsWith(href)
  }

  return (
    <div className="mb-6">
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex" aria-label="Tabs">
            {tabs.map((tab) => {
              const active = isActive(tab.href)
              return (
                <Link
                  key={tab.name}
                  href={tab.href}
                  className={`
                    flex-1 group inline-flex items-center justify-center px-4 py-4 border-b-2 font-medium text-sm
                    ${
                      active
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className={active ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'}>
                    {tab.icon}
                  </span>
                  <span className="ml-2">{tab.name}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Tab descriptions for mobile */}
        <div className="px-4 py-3 bg-gray-50 sm:hidden">
          {tabs.map((tab) => {
            if (isActive(tab.href)) {
              return (
                <p key={tab.name} className="text-xs text-gray-600">
                  {tab.description}
                </p>
              )
            }
            return null
          })}
        </div>
      </div>
    </div>
  )
}
