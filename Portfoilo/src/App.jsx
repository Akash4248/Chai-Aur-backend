import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <nav className='flex gap-1'>
        <logo>
          <img src="" alt="img" />
        </logo>
        <div className='flex-1 '>
          <ul className='flex list-none gap-3 justify-center items-center'>
            <li>About</li>
            <li>Projects</li>
            <li>contact</li>
          </ul>
        </div>
      </nav>
    </>
  )
}

export default App
