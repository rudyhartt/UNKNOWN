import Academy from './academy';
import curriculum from '../data/curriculum.json';
import type { Module } from '../lib/types';
export const dynamic = 'force-dynamic';
export default function Home() { return <Academy modules={curriculum as Module[]} />; }
