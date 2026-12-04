import { Route } from "react-router-dom"
import PublicRoute from "../components/guards/PublicRoute"


import GuestHome from '../pages/guest/GuestHome'
import GuestAbout from '../pages/guest/GuestAbout'
import GuestFeatures from '../pages/guest/GuestFeatures'
import GuestCareerPath from '../pages/guest/GuestCareerPath'
import GuestResources from '../pages/guest/GuestResources'
import GuestContact from '../pages/guest/GuestContact'
import GuestCourseDetail from '../pages/guest/GuestCourseDetail'
import GuestRoadmapDetail from '../pages/guest/GuestRoadmapDetail'
import PathFinder from '../pages/user/PathFinder'

export const guestRoutes = (
  <Route element={<PublicRoute />}>
    <Route path="/" element={<GuestHome />} />
    <Route path="/about" element={<GuestAbout />} />
    <Route path="/features" element={<GuestFeatures />} />
    <Route path="/career-paths" element={<GuestCareerPath />} />
    <Route path="/roadmap/:id" element={<GuestRoadmapDetail />} />
    <Route path="/resources" element={<GuestResources />} />
    <Route path="/contact" element={<GuestContact />} />
    <Route path="/course/:title" element={<GuestCourseDetail />} />
    <Route path="/path-finder" element={<PathFinder />} />
  </Route>
)
