import type { ReactNode } from 'react'
import SideNav from '@/components/layout/SideNav'
import { getProjectNavigationItems } from '@/lib/sanity/queries'

export default async function ProjectsLayout({ children }: { children: ReactNode }) {
  const projectItems = await getProjectNavigationItems()

  return (
    <>
      <SideNav projectItems={projectItems} />
      {children}
    </>
  )
}
