import React from 'react'
import {Outlet} from 'react-router'
function layout() {
  return (
    <>
    <div>Header</div>
    <div> 
        <div>Side Bar</div>
   <Outlet/>
        
    </div>
   
    </>
  )
}

export default layout