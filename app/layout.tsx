import type { Metadata, Viewport } from 'next';
import './style.css';
import './theme.css';
import './frames.css';
import './light.css';
import './cozy.css';
import './lamp.css';
import './skin-shop.css';
import './mobile.css';
import SiteWidgets from '../components/SiteWidgets';
export const metadata: Metadata = {title:'Hypego — Minecraft проект',description:'Официальный портал Minecraft-проекта Hypego'};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0b0807' };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ru" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{if(localStorage.getItem('hg_skin')==='shop'){var d=document.documentElement;d.dataset.skin='shop';d.dataset.theme='dark'}}catch(e){}"}}/></head><body>{children}<SiteWidgets/></body></html>}
