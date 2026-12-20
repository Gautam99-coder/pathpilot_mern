import { createContext, useContext } from 'react'

export const WorkspaceLayoutContext = createContext(false)

export function useInsideWorkspaceLayout() {
  return useContext(WorkspaceLayoutContext)
}
