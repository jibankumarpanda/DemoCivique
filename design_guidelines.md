# E-Voting DApp - Design Guidelines

## Design Approach
**Reference-Based: Blockchain DApp + Civic Platforms**
Drawing inspiration from Uniswap's clean interfaces, Snapshot's voting UI, and civic platforms like Vote.gov. Focus on trust, transparency, and accessibility.

## Core Design Principles
1. **Trust Through Transparency**: Every interaction clearly shows blockchain verification status
2. **Accessibility First**: Democracy requires inclusive design - WCAG 2.1 AA compliance
3. **Progressive Disclosure**: Complex blockchain concepts revealed gradually
4. **Ceremonial Moments**: Voting is significant - celebrate it appropriately

---

## Typography System

**Primary Font**: Inter (Google Fonts)
- Headlines (h1): 600 weight, 3xl-4xl size
- Subheadings (h2-h3): 600 weight, xl-2xl size  
- Body: 400 weight, base-lg size
- Captions/metadata: 500 weight, sm size
- Wallet addresses: 'JetBrains Mono', monospace

**Secondary Font**: Space Grotesk (for numbers/stats)
- Vote counts, percentages, blockchain data

---

## Layout System

**Spacing Scale**: Tailwind units of 3, 4, 6, 8, 12, 16
- Component padding: p-6 to p-8
- Section spacing: py-12 to py-16
- Card gaps: gap-4 to gap-6

**Container Strategy**:
- Max width: max-w-6xl for main content
- Full-width: Election cards grid (container-based)
- Constrained: Voting interface max-w-2xl (focus)

---

## Component Library

### Navigation
**Fixed Header** (sticky top-0):
- Logo left, wallet connection right
- "Your Elections" and "Browse Elections" center links
- Connection status indicator (green dot + truncated address)
- Mobile: Hamburger menu, wallet status bar

### Wallet Connection Module
**Disconnected State**:
- Large "Connect Wallet" card with MetaMask/WalletConnect icons
- Subtitle: "Register your vote on Ethereum Sepolia"
- Security notice below

**Connected State**:
- Compact address display (0x742d...0bEb format)
- Registration status badge
- Disconnect option in dropdown

### Election Cards (Grid Layout)
**Card Structure** (shadow-md, rounded-lg, p-6):
- Election question (font-semibold, text-lg)
- Status badge (Active/Closed with dot indicator)
- Date range (text-sm, subtle)
- Vote count + participation rate
- "View Results" or "Vote Now" button
- Hover: subtle lift (shadow-lg transition)

**Grid**: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6

### Voting Interface (Modal/Page)
**Layout**:
- Election question prominent at top (text-2xl, font-bold)
- Options as radio cards (border-2, rounded-lg, p-4)
- Selected state: border emphasis, checkmark icon
- Bottom: "Cast Vote" button (disabled until selection)
- Transaction progress stepper below button

**Option Cards**:
- Option text (text-lg, font-medium)
- Current vote count if results visible
- Hover: border accent, cursor-pointer

### Results Display
**Real-time Results Section**:
- Horizontal bar chart using div widths
- Each option: label, bar (h-12), percentage, vote count
- Leading option: subtle highlight treatment
- Total votes prominent (text-3xl, font-bold from Space Grotesk)
- "Live" indicator with pulse animation
- Cache timestamp (text-xs, italic)

### Status Indicators
**Blockchain Status Bar** (fixed bottom, dismissible):
- Transaction pending: amber background, spinner
- Transaction confirmed: green background, checkmark
- Error state: red background, retry button
- Etherscan link for transaction hash

---

## Page Layouts

### Landing Page (Unauthenticated)
**Hero Section** (min-h-screen flex items-center):
- No background image - solid treatment with gradient overlay
- Headline: "Decentralized Voting Platform"
- Subheadline: "Transparent, secure, blockchain-verified elections"
- Large "Connect Wallet to Register" CTA button (blurred background if over gradient)
- Trust indicators below: "Ethereum Sepolia • MongoDB Verified • Open Source"

**Features Section** (py-16):
- 3-column grid
- Icons: Shield (security), Link (blockchain), Users (transparency)
- Short descriptions

**How It Works** (py-16):
- 4-step process with numbered cards
- Step 1: Connect Wallet → Step 2: Browse Elections → Step 3: Cast Vote → Step 4: View Results
- Use connecting lines between steps on desktop

### Dashboard (Authenticated)
**Quick Stats Bar** (bg treatment, py-8):
- 3-stat layout: Elections Available, Your Votes Cast, Active Elections
- Large numbers (text-4xl) with labels below

**Elections Grid**:
- Filter tabs: All, Active, Ended
- Sort dropdown: Newest, Most Voted, Ending Soon
- Election cards as defined above

### Election Detail Page
**Two-column layout** (lg:grid-cols-3, gap-8):

**Left Column (col-span-2)**:
- Election metadata card (dates, status, total votes)
- Voting interface OR results (based on status)
- Transaction history (if voted)

**Right Sidebar (col-span-1)**:
- Blockchain verification panel
- Contract address (monospace, copy button)
- Your voting status
- Related elections

---

## Interactive States

### Buttons
**Primary CTA**: 
- Base: px-8, py-3, rounded-lg, font-semibold
- Enabled: full opacity
- Disabled: opacity-50, cursor-not-allowed
- Loading: spinner + "Processing..."

**Secondary**: Ghost button style with border

### Form Inputs (if needed)
- Consistent h-12 height
- Rounded-lg borders
- Focus: ring-2 treatment
- Error: red border with message below

### Loading States
- Skeleton screens for election cards
- Spinner for blockchain calls
- Progress bars for multi-step processes

---

## Accessibility Features

- Focus visible on all interactive elements (ring-2 offset-2)
- ARIA labels for wallet connection status
- Screen reader announcements for transaction states
- Keyboard navigation for election cards (tab, enter)
- High contrast ratios throughout (4.5:1 minimum)
- Clear error messages with recovery actions

---

## Animations (Minimal Use)

**Allowed**:
- Fade-in on page load (duration-300)
- Status indicator pulse
- Button hover lift (translate-y-0.5)
- Modal entry/exit (scale + opacity)

**Forbidden**:
- Autoplay videos
- Parallax effects
- Complex scroll animations
- Decorative spinners

---

## Images Section

**No large hero image required** - The trust factor comes from clean interface and blockchain verification, not visual storytelling. Use:
- MetaMask/WalletConnect logos (32x32px) in connection module
- Ethereum logo (24x24px) in blockchain verification panels  
- Checkmark/shield icons for trust indicators (inline SVG from Heroicons)
- No placeholder images for elections - rely on typography and data visualization

---

## Trust & Security Design Patterns

- Always show contract address in monospace with copy functionality
- Transaction hashes link to Etherscan
- Timestamps show relative time ("2 minutes ago") with full date on hover
- Vote confirmation requires explicit user action (no accidental votes)
- Clear visual distinction between test network (Sepolia) and production