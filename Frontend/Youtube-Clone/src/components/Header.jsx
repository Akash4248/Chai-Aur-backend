import React from 'react'

function Header() {
  return (
    <div className='w-full'>
      <div className='flex'>
        <button>Toggle Sidebar</button>
        <logo><img src="yt2.svg" alt="Logo" className='h-14 w-20' /></logo>
        <div className='flex'><input type="text" className='p-4 m-4 rounded-4xl bg-amber-300'/><button>search</button></div>
        <div className='rounded-full p-1 m-1 content-center bg-amber-400'>microphone</div>
        <div className=' bg-blue-200 rounded-xl content-center p-2 w-25 '>
          +    Create
        </div>
        <div>bell icon</div>
        <div>profile</div>
      </div>
    </div>
  )
}

export default Header