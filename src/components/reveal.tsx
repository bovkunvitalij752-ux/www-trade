'use client';
import {motion, useReducedMotion} from 'framer-motion';
import type {ReactNode} from 'react';
export function Reveal({children,className=''}: {children:ReactNode;className?:string}) {
 const reduce=useReducedMotion();
 return <motion.div className={className} initial={false} whileInView={{y:0}} style={{y:reduce?0:12}} viewport={{once:true,amount:0.12}} transition={{duration:reduce?0:0.6,ease:'easeOut'}}>{children}</motion.div>;
}
