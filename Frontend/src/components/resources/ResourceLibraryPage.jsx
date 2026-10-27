import { Link } from 'react-router-dom'
import GuestNavbar from '../guest/GuestNavbar'
import GuestFooter from '../guest/GuestFooter'
import UserNavbar from '../user/UserNavbar'
import UserFooter from '../user/UserFooter'

const resourceTypes = ['Study notes', 'Tutorials', 'Project work', 'Useful references']

export default function ResourceLibraryPage({ authenticated = false }) {
  const Navbar = authenticated ? UserNavbar : GuestNavbar
  const Footer = authenticated ? UserFooter : GuestFooter

  return (
    <div className="min-h-screen bg-background-light text-neutral-text-strong">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16 lg:px-12">
        <header className="border-b border-neutral-border pb-8">
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Shared learning</p>
          <h1 className="hero-heading mt-3 text-4xl font-medium sm:text-5xl">Resource library</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-text-subtle">A place for useful notes, tutorials, project work, and references contributed by learners.</p>
        </header>

        <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <section aria-labelledby="library-state-heading" className="flex min-h-[22rem] flex-col items-center justify-center border border-neutral-border bg-white px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center border border-neutral-border bg-background-light text-primary"><span className="material-icons-round text-2xl" aria-hidden="true">library_books</span></span>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[.16em] text-clay">Collection status</p>
            <h2 id="library-state-heading" className="mt-2 text-2xl font-medium">No shared resources yet.</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-neutral-text-subtle">This collection brings study material and useful learning links together. There aren’t any resources available to browse yet.</p>
            <Link to={authenticated ? '/user/career-paths' : '/guest/career-paths'} className="mt-6 inline-flex items-center gap-2 border border-primary px-4 py-3 text-sm font-semibold text-primary transition hover:bg-sage/40">Explore career roadmaps <span aria-hidden="true">→</span></Link>
          </section>

          <aside className="h-fit border border-neutral-border bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Resource types</p>
            <ul className="mt-4 divide-y divide-neutral-border border-y border-neutral-border">
              {resourceTypes.map((type, index) => <li key={type} className="flex items-center gap-3 py-3 text-sm"><span className="text-xs font-semibold text-neutral-text-subtle">0{index + 1}</span><span>{type}</span></li>)}
            </ul>
            <p className="mt-4 text-xs leading-5 text-neutral-text-subtle">Browse by resource type when the collection grows.</p>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  )
}
