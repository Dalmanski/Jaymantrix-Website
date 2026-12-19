import React, { useEffect, useState, useRef, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'

import '../firebaseConfig.js'

import Main from './pages/Main.jsx'
const Login = lazy(() => import('./pages/Login.jsx'))
const Signup = lazy(() => import('./pages/Signup.jsx'))
import LoadingPage from './pages/LoadingPage.jsx'

import '../input.css'
import './resources/css/base.css'
import './resources/css/component/right-sidebar.css'
import './resources/css/base-design.css'
import './resources/css/games-section.css'
import './resources/css/notes-section.css'
import './resources/css/chat-section.css'
import './resources/css/gm-rec-section.css'
import './resources/css/about-section.css'
import './resources/css/my-web-section.css'
import './resources/css/YT-vid-section.css'
import './resources/css/YT-vid-modal-sect.css'
import './resources/css/user-info-section.css'

import './resources/css/loading-page.css'

import './components/CustomScrollbar.css'

const container = document.getElementById('root');
let root;
if (!container._reactRootContainer) {
  root = createRoot(container);
} else {
  root = container._reactRootContainer._internalRoot.current.child.stateNode;
}

function App() {
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(true)
  const [currentPath, setCurrentPath] = useState(window.location.pathname)

  const resolvedModulesRef = useRef([])
  const finishedCalledRef = useRef(false)

  useEffect(() => {
    const waitForStylesheets = () => {
      return new Promise(resolve => {
        const checkCSS = () => {
          let allLoaded = true
          for (let i = 0; i < document.styleSheets.length; i++) {
            try {
              const rules = document.styleSheets[i].cssRules
              if (rules === null) {
                allLoaded = false
                break
              }
            } catch (e) {
              if (e.name !== 'SecurityError') {
                allLoaded = false
                break
              }
            }
          }
          if (allLoaded && document.styleSheets.length > 0) {
            resolve()
          } else {
            requestAnimationFrame(checkCSS)
          }
        }
        if (document.styleSheets.length === 0) {
          requestAnimationFrame(checkCSS)
        } else {
          checkCSS()
        }
      })
    }

    const imports = []

    const addImport = (impPromise) => {
      const p = impPromise
        .then(mod => {
          resolvedModulesRef.current.push(mod)
          return mod
        })
        .catch(err => {
          console.warn('Import failed:', err)
          return undefined
        })
      imports.push(p)
      return p
    }

    const pScript = new Promise(resolve => {
      requestAnimationFrame(() => {
        import('./resources/js/script.js').then(resolve).catch(() => resolve(undefined))
      })
    }).then(mod => {
      resolvedModulesRef.current.push(mod)
      return mod
    })

    imports.push(pScript)
    addImport(import('./resources/js/games-section.js'))
    addImport(import('./resources/js/notes-section.js'))
    addImport(import('./resources/js/chat-section.js'))
    addImport(import('./resources/js/gm-rec-section.js'))
    addImport(import('./resources/js/about-section.js'))
    addImport(import('./resources/js/YT-vid-section.js'))
    addImport(import('./resources/js/YT-vid-modal-sect.js'))
    addImport(import('./resources/js/function/switch-sections.js'))
    addImport(import('./components/particles.js'))

    let completed = 0
    // Only wait for our JS modules + CSS. Waiting for window 'load' meant the
    // loading screen stayed up until every image/background/ad finished downloading.
    const total = imports.length + 1

    const tick = () => {
      completed += 1
      const pct = Math.min(100, Math.round((completed / total) * 100))
      setProgress(pct)
    }

    imports.forEach(p => p.then(() => tick()).catch(() => tick()))

    waitForStylesheets().then(() => tick())

    const checkFinish = setInterval(() => {
      if (completed >= total) {
        setProgress(100)
        setTimeout(() => {
          setVisible(false)

          if (!finishedCalledRef.current) {
            finishedCalledRef.current = true
            requestAnimationFrame(() => {
              const mods = resolvedModulesRef.current
              mods.forEach(mod => {
                if (!mod) return
                try {
                  if (typeof mod.init === 'function') {
                    mod.init()
                  } else if (typeof mod.default === 'function') {
                    mod.default()
                  } else if (typeof window.appInit === 'function') {
                    window.appInit()
                  } else {
                  }
                } catch (e) {
                  console.error('Error running init for module:', e)
                }
              })
              if (typeof window.showSectionForCurrentPath === 'function') {
                window.showSectionForCurrentPath();
              }
            })
          }
        }, 300)
        clearInterval(checkFinish)
      }
    }, 80)

    return () => {
      clearInterval(checkFinish)
    }
  }, [])

  useEffect(() => {
    const handlePopstate = () => {
      setCurrentPath(window.location.pathname)
    }

    const handleNavigateTo = () => {
      setCurrentPath(window.location.pathname)
    }

    window.addEventListener('popstate', handlePopstate)
    window.addEventListener('navigateTo', handleNavigateTo)

    const originalNavigateTo = window.navigateTo
    if (originalNavigateTo && typeof originalNavigateTo === 'function') {
      window.navigateTo = function(path) {
        setCurrentPath(path)
        return originalNavigateTo(path)
      }
    }

    return () => {
      window.removeEventListener('popstate', handlePopstate)
      window.removeEventListener('navigateTo', handleNavigateTo)
      if (originalNavigateTo && typeof originalNavigateTo === 'function') {
        window.navigateTo = originalNavigateTo
      }
    }
  }, [])

  return (
    <>
      {currentPath === '/login' ? (
        <Suspense fallback={null}><Login /></Suspense>
      ) : currentPath === '/signup' ? (
        <Suspense fallback={null}><Signup /></Suspense>
      ) : (
        <>
          <Main />
          <LoadingPage progress={progress} visible={visible} />
        </>
      )}
    </>
  )
}

root.render(<App />)

export default App
