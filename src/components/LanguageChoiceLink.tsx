'use client';
import Link from 'next/link';
import {rememberLanguage} from '@/lib/language-redirect';
import type {Lang} from '@/lib/site';
/** A language card on the chooser. Choosing it is remembered so "/" opens this language next time. */
export function LanguageChoiceLink({lang,className,children}:{lang:Lang;className?:string;children:React.ReactNode}){return <Link href={`/${lang}/`} lang={lang} hrefLang={lang} className={className} onClick={()=>rememberLanguage(lang)}>{children}</Link>;}
