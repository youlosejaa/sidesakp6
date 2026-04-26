---
Task ID: 1
Agent: main
Task: Redesign admin page layout - sidebar navigation, fix textarea overflow, responsive design

Work Log:
- Created `AdminSidebar` component (`src/components/sidesa/admin-sidebar.tsx`) with:
  - Desktop: fixed left sidebar (w-64) with all admin navigation items grouped by category
  - Mobile: Sheet/drawer from left side
  - Admin badge, user info, logout button at bottom
  - Public page links section at bottom
- Created `AdminTopBar` component for admin pages with:
  - Mobile hamburger menu to toggle sidebar
  - Mobile logo
  - Desktop admin panel indicator
  - User avatar and name on right
- Updated `page.tsx` to use different layouts:
  - Admin users on admin pages: sidebar + topbar layout (no regular navbar/footer)
  - Public/citizen pages: regular navbar + footer layout
- Updated `Navbar` to only show public links for admin users (admin links now in sidebar)
- Fixed all textarea overflow issues:
  - Announcement management: `max-h-[200px] overflow-y-auto resize-none`
  - Admin profile page (address, vision, history): same treatment with appropriate max heights
  - Admin requests page (rejection reason, notes): same treatment
- Made admin pages responsive:
  - Removed redundant padding (admin layout provides its own)
  - Quick action cards: smaller on mobile (p-3, h-10 icons, text-xs)
  - Stats grid: 3 columns on mobile, 6 on desktop
  - Headers: flex-col on mobile, flex-row on desktop
  - Added `shrink-0` and `min-w-0` to prevent overflow

Stage Summary:
- Admin dashboard now uses professional sidebar layout instead of crowded top navigation
- All textareas have fixed max-height with scroll - no more expanding and pushing buttons off screen
- Admin pages are fully responsive for PC and mobile
- Lint passes with no errors
