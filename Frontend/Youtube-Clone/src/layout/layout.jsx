import React from 'react'
import {Outlet} from 'react-router'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
function Layout() {
  return (
    <>
    <div>
      <Header/>
    </div>
    <div> 
      <Sidebar/>
   <Outlet/>
        
    </div>
   
    </>
  )
}

export default Layout