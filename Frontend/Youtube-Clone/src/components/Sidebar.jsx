import React from 'react'

function Sidebar({opened}) {
//  if(opened) return (
//    <>
//    <div className='w-50'>
//     <div>home</div>
//     <div>shorts</div>
//     <div>subscriptions</div>
//    </div>
//    </>
//   )
  return (
   <>
   <div className='w-100 '>
    <div>home</div>
    <div>shorts</div>
    <div>subscriptions</div>
    <div>You 
      <div>Library</div>
    <div>History</div>
    <div>Watch Later</div>
    <div>Liked Videos</div>
    </div>
    <div>
      Explore 
      <div>Trends</div>
      <div>Gaming</div>
      <div>News</div>
      <div>Sports</div>
    </div>
    <div>Settings

    </div>
    <div>Help</div>
    <div>Send Feddback</div>
    
   </div>
   </>
  )
}

export default Sidebar