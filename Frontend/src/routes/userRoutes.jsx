import { Route } from "react-router-dom"
import ProtectedRoute from "../components/guards/ProtectedRoute"
import UserLayoutRoute from "../components/user/UserLayoutRoute"

import UserHome from '../pages/user/UserHome'
import UserProfile from '../pages/user/UserProfile'
import UserCareerPath from '../pages/user/UserCareerPath'
import UserFeatures from '../pages/user/UserFeatures'
import UserResources from '../pages/user/UserResources'
import UserAbout from '../pages/user/UserAbout'
import UserContact from '../pages/user/UserContact'
import UserCourseDetail from '../pages/user/UserCourseDetail'
import UserEnroll from '../pages/user/UserEnroll'
import UserCertificates from '../pages/user/UserCertificates'
import UserProgress from '../pages/user/UserProgress'
import UserSettings from '../pages/user/UserSettings'
import UserRoadmaps from '../pages/user/UserRoadmaps'

import UserEditPath from '../pages/user/UserEditPath'
import UserCourse from "../pages/user/UserCourse"
import UserModule from "../pages/user/UserModule"
import UserQuiz from "../pages/user/UserQuize"
import CertificatePage from "../pages/user/CertificatePage"
import PathFinder from "../pages/user/PathFinder"
import UserOnboarding from "../pages/user/UserOnboarding"
import UserCareerDiscovery from "../pages/user/UserCareerDiscovery"
import UserMyPlan from "../pages/user/UserMyPlan"
import UserAiAssistant from "../pages/user/UserAiAssistant"
import UserPlans from "../pages/user/UserPlans"
import UserNotes from '../pages/user/UserNotes'

export const userRoutes = (
  <Route element={<ProtectedRoute requiredRole="user" />}>
    {/* All user pages share the sidebar layout */}
    <Route element={<UserLayoutRoute />}>
      <Route path="/workspace/home" element={<UserHome />} />
      <Route path="/workspace/profile" element={<UserProfile />} />
      <Route path="/workspace/career-paths" element={<UserCareerPath />} />
      <Route path="/workspace/features" element={<UserFeatures />} />
      <Route path="/workspace/resources" element={<UserResources />} />
      <Route path="/workspace/about" element={<UserAbout />} />
      <Route path="/workspace/contact" element={<UserContact />} />
      <Route path="/workspace/course/:id" element={<UserCourseDetail />} />
      <Route path="/workspace/enroll/:id" element={<UserEnroll />} />
      <Route path="/workspace/enrolluser" element={<UserEnroll />} />
      <Route path="/workspace/certificates" element={<UserCertificates />} />
      <Route path="/workspace/progress/:id" element={<UserProgress />} />
      <Route path="/workspace/settings" element={<UserSettings />} />
      <Route path="/workspace/career-mgmt" element={<UserRoadmaps />} />
      <Route path="/workspace/edit-path/:id" element={<UserEditPath />} />
      <Route path="/workspace/course/:title/learn" element={<UserCourse />} />
      <Route path="/workspace/module" element={<UserModule />} />
      <Route path="/workspace/quiz" element={<UserQuiz />} />
      <Route path="/certificate" element={<CertificatePage />} />
      <Route path="/workspace/path-finder" element={<PathFinder />} />
      <Route path="/workspace/onboarding" element={<UserOnboarding />} />
      <Route path="/workspace/discover" element={<UserCareerDiscovery />} />
      <Route path="/workspace/my-plan" element={<UserMyPlan />} />
      <Route path="/workspace/assistant" element={<UserAiAssistant />} />
      <Route path="/workspace/plans" element={<UserPlans />} />
      <Route path="/workspace/notes" element={<UserNotes />} />
    </Route>
  </Route>
)
