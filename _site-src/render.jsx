import React from 'react'
import {renderToStaticMarkup as render} from 'react-dom/server'
import {Header, Footer, View, routes} from './site'
import articles from './articles.json'
export {articles,routes}
export const header=page=>render(<Header page={page}/>)
export const footer=render(<Footer/>)
export const view=(page,id)=>render(<View page={page} id={id}/>)
