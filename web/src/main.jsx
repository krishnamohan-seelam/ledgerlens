import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import 'normalize.css'
import '@blueprintjs/core/lib/css/blueprint.css'
import '@blueprintjs/icons/lib/css/blueprint-icons.css'
import { BlueprintProvider } from '@blueprintjs/core'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router/dom'
import { store } from './app/store.js'
import { router } from './app/router.jsx'

const root = document.getElementById('root')
if (!root) throw new Error("Failed to find the root element")
createRoot(root).render(
  <StrictMode>
    <Provider store={store}>
      <BlueprintProvider>
        <RouterProvider router={router} />
      </BlueprintProvider>
    </Provider>
  </StrictMode>,
)