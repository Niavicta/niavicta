import React from 'react'
import {createRoot} from 'react-dom/client'
import {View} from './site'

const root=document.getElementById('view')
const id=new URLSearchParams(location.search).get('topic')
createRoot(root).render(<View page={root.dataset.page} id={id}/>)
